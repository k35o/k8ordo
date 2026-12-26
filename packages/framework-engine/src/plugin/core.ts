import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { newlyAvailableTargets } from '@k8ordo/contracts';
import react from '@vitejs/plugin-react';
import rsc, { getPluginApi } from '@vitejs/plugin-rsc';
import { resolveEnvPrefix } from 'vite';
import type {
  Logger,
  Plugin,
  PluginOption,
  ResolvedConfig,
  ViteDevServer,
} from 'vite';
import { crawlFrameworkPkgs } from 'vitefu';

import { LOCALES_MODULE, ROUTES_DIR } from '../generate/emit';
import { envModuleOf, generate } from '../generate/write';
import { FRAMEWORK } from '../host';
import type { EngineOptions, Mode } from '../host';
import { ENV_MODULE } from '../runtime/env-schema';
import {
  COLOR_SCHEME_MODULE,
  documentConcernsOf,
  documentModuleSource,
} from './document';
import {
  ENV_ENTRY,
  envImportRefusal,
  envModuleSource,
  publicEnv,
  publishEnvSource,
} from './env';
import { fonts } from './fonts';
import { images } from './images';
import { mdxCss } from './mdx-css';
import { ON_ERROR_MODULES, onErrorModuleSource } from './on-error';
import {
  allowingRegistration,
  SERVICE_WORKER_MODULE,
  serviceWorker,
} from './service-worker';
import { sharedDir } from './shared-dir';

/** What the framework tells the engine about the application it is building. */
export type EngineHost = {
  readonly mode: Mode;
  /** Absolute path of the directory holding `entry.{rsc,ssr,browser}.mjs`. */
  readonly runtimeDir: string;
  /** The bytes a Server Action's body may take. A mebibyte unless told. */
  readonly actionBodyLimit?: number | undefined;
};

/**
 * The engine plugin's `api`, read once Vite has resolved the application's
 * config: the routes directory and the mode are in its `framework()` call
 * and nowhere else, so `k8ordo generate` asks the plugin it configured.
 */
export type EngineApi = {
  /**
   * Writes `.k8ordo/` as a build does when it begins, and nothing else.
   * Rejects naming every problem `routes/` has, having written nothing.
   */
  readonly generate: () => Promise<void>;
};

const VIRTUAL_ROUTES = 'virtual:k8ordo/routes';
const VIRTUAL_LOCALES = 'virtual:k8ordo/locales';
const NO_LOCALES = `\0${VIRTUAL_LOCALES}`;
const VIRTUAL_ENV = 'virtual:k8ordo/env';
const RESOLVED_ENV = `\0${VIRTUAL_ENV}`;
const VIRTUAL_DOCUMENT = 'virtual:k8ordo/document';
const RESOLVED_DOCUMENT = `\0${VIRTUAL_DOCUMENT}`;
const VIRTUAL_ON_ERROR = 'virtual:k8ordo/on-error';
const RESOLVED_ON_ERROR = `\0${VIRTUAL_ON_ERROR}`;

/**
 * The warning a module gets when the RSC plugin's list of Server Actions is
 * the only thing importing it dynamically. Another dynamic importer beside
 * it keeps the warning, since that one is the application's.
 */
const SERVER_REFERENCES_ONLY =
  /dynamically imported by \S*virtual:vite-rsc\/server-references but /u;
const OUT_DIR = '.k8ordo';

// Vite は package.json の type が module でないアプリで入口を .mjs にするが、
// RSC プラグインは ../ssr/index.js を、静的化・serve・vercel() は
// rsc/index.js を名指しする。.js に固定し、ESM であることは
// dist/package.json が言う
const ESM_ENTRY = '[name].js';

/** Vite's own answer, so nothing downstream can disagree with it. */
const isProduction = (mode: string): boolean =>
  (process.env.NODE_ENV ?? process.env.VITE_USER_NODE_ENV ?? mode) ===
  'production';

/**
 * Client components reach the browser as RSC references, discovered while
 * rendering rather than by crawling the client entry — so React itself is
 * invisible to the dependency optimizer until it is too late, and the page
 * ends up holding two copies. Declaring them is the framework's job, not
 * the application's.
 */
const CLIENT_DEPS = [
  'react',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-dom',
  'react-dom/client',
];

/**
 * 'use client' のモジュールを持つ、またはそれを再 export する @k8ordo/* は、
 * client の事前バンドルに入れない。どれも入口が 'use client' のモジュールを
 * 束ねる形（@k8ordo/framework は router のそれを再 export する形）で、RSC
 * プラグインは入口から辿ったそれを事前バンドルを通さずファイルのままブラウザに
 * 読ませる。事前バンドルにも入ると、ページにコピーが 2 つ載り、サーバーで描いた
 * Provider の context を client コンポーネントのフックが読めない。アプリが
 * 入れていない名前を挙げても何も起きないので、family のものは全部挙げる
 */
const CLIENT_UNBUNDLED = [
  '@k8ordo/color-scheme',
  '@k8ordo/effects',
  '@k8ordo/form',
  '@k8ordo/i18n',
  FRAMEWORK,
  '@k8ordo/router',
  '@k8ordo/state',
  '@k8ordo/ui',
];

/**
 * RSC プラグインは、rsc と ssr で外部に残さないパッケージをアプリの
 * dependencies と devDependencies から辿って決め、peerDependencies は辿らない。
 * router はフレームワークの peer としてだけアプリに入ることがあり、外部に残ると
 * Node がそのまま読んで import.meta.env が無く落ちる。family は名前で必ず通す
 */
const FAMILY = /^@k8ordo\//u;

/**
 * @k8ordo/framework/server を読む依存は、外部に残ると Node がそのまま読み、
 * ハンドラとは別の写しを持つ。その cookies() は答えている途中のリクエストに
 * 届かず、redirect() はハンドラの instanceof に掛からない。RSC プラグインが
 * react を挙げるパッケージを拾うのと同じく、アプリの依存から辿って拾う
 */
const namesFramework = (manifest: {
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly peerDependencies?: Readonly<Record<string, string>>;
}): boolean =>
  FRAMEWORK in (manifest.dependencies ?? {}) ||
  FRAMEWORK in (manifest.peerDependencies ?? {});

/**
 * The client-reference groups of the RSC entry's own chunk: the client
 * components of every layout, error and loading file, which the table
 * imports with the entry, and the framework's own boundaries. Every page
 * renders some of them, so every page loads their chunk. Read off the RSC
 * plugin's manager — experimental, as `server-actions.ts` says — once the
 * client build has loaded the reference groups: the RSC build ran first and
 * grouped its references by the RSC chunk they are in.
 */
const frameGroupsOf = (config: Pick<ResolvedConfig, 'plugins'>): string[] => {
  const manager = getPluginApi(config)?.manager;
  const entry = Object.values(manager?.bundles.rsc ?? {}).find(
    (output) => output.type === 'chunk' && output.isEntry,
  );
  if (manager === undefined || entry?.type !== 'chunk') return [];
  const inEntry = new Set(entry.moduleIds);
  return [
    ...new Set(
      Object.entries(manager.clientReferenceMetaMap).flatMap(([id, meta]) =>
        inEntry.has(id) && meta.groupChunkId !== undefined
          ? [meta.groupChunkId]
          : [],
      ),
    ),
  ];
};

/**
 * The machinery both modes stand on: the route grammar compiled into a
 * table, the RSC pipeline configured, and the execution boundary enforced.
 * The framework's static and server modes add only what makes them
 * different.
 */
export const engine = (
  options: EngineOptions,
  host: EngineHost,
): PluginOption[] => {
  let root = '';
  let routesDir = '';
  let localesModule = '';
  let envModule = '';
  let placedModules: readonly string[] = [];
  let envPrefix: readonly string[] = [];
  // 設定を読んだときに client スキーマが拒んだこと。投げずに持っておき、ビルドは
  // 始まるときに、vite dev はどのリクエストにも答える。型を書くだけの
  // k8ordo generate は何も動かさないので、言わない
  let clientProblem: string | null = null;
  // vite dev と静的ビルドの handler は、このプロセスで渡した環境を読む
  let published = false;
  const envImporters = new Set<string>();
  let outDir = '';
  let logger: Logger;
  let devServer: ViteDevServer | undefined;
  let generating: Promise<void> = Promise.resolve();
  // The frame's reference groups, which the client build's chunking reads.
  // Filled at the client build's buildEnd, before it splits anything.
  const frame = new Set<string>();
  const targets = newlyAvailableTargets();
  const runtime = (name: string): string =>
    path.join(host.runtimeDir, `${name}.mjs`);
  const routesModule = (): string => path.join(outDir, 'routes.gen.ts');
  const generateOptions = () => ({ root, routesDir, outDir, mode: host.mode });

  const api: EngineApi = {
    async generate() {
      const { problems, warnings } = await generate(generateOptions());
      const { warning: placesNothing } = await documentConcernsOf(root);
      // ビルドでは環境ごとに呼ばれるので、同じ警告を 1 度だけ出す
      for (const warning of [
        ...warnings,
        ...(placesNothing === null ? [] : [placesNothing]),
      ]) {
        logger.warnOnce(`k8ordo: ${warning}`);
      }
      // 文法は全部集めて返してくるのだから、最初の 1 件で止めずに全部見せる
      if (problems.length > 0) {
        throw new Error(
          `framework: routes/ is not a valid pathname space:\n${problems
            .map((problem) => `  routes/${problem.path}: ${problem.message}`)
            .join('\n')}`,
        );
      }
    },
  };

  const plugin: Plugin = {
    name: 'k8ordo:engine',
    // Ahead of the RSC plugin's own resolver: the virtual routes module has
    // to resolve to the generated file before anything else claims it.
    enforce: 'pre',

    async config(config, env) {
      const appRoot =
        config.root === undefined ? process.cwd() : path.resolve(config.root);
      const publicVariables = await publicEnv(appRoot, config, env.mode);
      clientProblem = publicVariables.problem;
      const dependents = await crawlFrameworkPkgs({
        root: appRoot,
        isBuild: env.command === 'build',
        isSemiFrameworkPkgByJson: namesFramework,
      });
      const noExternal = [FAMILY, ...dependents.ssr.noExternal];
      return {
        // Vite は config フックが返した値でアプリの値を上書きするので、アプリが
        // 決めていないものだけを返す。CSS の target を最上位に置くのは、RSC
        // プラグインが sharedConfigBuild を立て、どの環境の CSS も最上位の
        // build.cssTarget（無ければ build.target）で圧縮されるから
        ...(config.build?.target === undefined &&
        config.build?.cssTarget === undefined
          ? { build: { cssTarget: targets.build } }
          : {}),
        ...(config.css?.lightningcss?.targets === undefined
          ? { css: { lightningcss: { targets: targets.lightningcss } } }
          : {}),
        // React's entry picks its build from `process.env.NODE_ENV` at
        // require time. Left unresolved, both builds end up in the bundle
        // and the copy that renders is not always the copy the renderer set
        // its dispatcher on — hooks then fail inside a perfectly ordinary
        // client component.
        //
        // 決め打ちではなく Vite と同じ規則で解く。JSX の変換は Vite の
        // isProduction に従うので、こちらが別の答えを出すと、production の
        // React に jsxDEV を呼ぶ木が渡って描画ごと落ちる(NODE_ENV=test の
        // ビルドで実際に踏んだ)
        define: {
          'process.env.NODE_ENV': JSON.stringify(
            isProduction(env.mode) ? 'production' : 'development',
          ),
          // The handler is the same function in both modes; this is how it
          // knows whether there is a request to hand a page.
          'import.meta.env.K8ORDO_MODE': JSON.stringify(host.mode),
          'import.meta.env.K8ORDO_HEADERS': JSON.stringify(
            options.headers ?? {},
          ),
          'import.meta.env.K8ORDO_ACTION_BODY_LIMIT': String(
            host.actionBodyLimit ?? 1024 * 1024,
          ),
          'import.meta.env.K8ORDO_CSP': JSON.stringify(
            allowingRegistration(appRoot, options.csp ?? {}),
          ),
          ...publicVariables.define,
        },
        // The engine's runtime lives in node_modules while the application's
        // pages live in its own tree; without this they resolve React
        // through different chains and the bundle ends up with two copies —
        // one the renderer sets its dispatcher on, one the components read.
        resolve: { dedupe: ['react', 'react-dom'] },
        environments: {
          rsc: {
            resolve: { noExternal },
            build: {
              rolldownOptions: {
                input: { index: runtime('entry.rsc') },
                output: { entryFileNames: ESM_ENTRY },
                onLog(level, log, handle) {
                  // The RSC plugin imports every 'use server' module
                  // dynamically, so a Server Component importing an action
                  // — the ordinary way to hand one to a form — would warn on
                  // every build that the dynamic import moves nothing.
                  if (
                    log.code === 'INEFFECTIVE_DYNAMIC_IMPORT' &&
                    SERVER_REFERENCES_ONLY.test(log.message)
                  ) {
                    return;
                  }
                  handle(level, log);
                },
              },
            },
          },
          ssr: {
            resolve: { noExternal },
            build: {
              rolldownOptions: {
                input: { index: runtime('entry.ssr') },
                output: { entryFileNames: ESM_ENTRY },
              },
            },
          },
          client: {
            optimizeDeps: { include: CLIENT_DEPS, exclude: CLIENT_UNBUNDLED },
            build: {
              rolldownOptions: {
                input: { index: runtime('entry.browser') },
                output: {
                  // Rolldown は、読み込む入口の組が違うモジュールを別のチャンクに
                  // 切り出す。どのページも読む入口と枠が、ページと分け合うモジュール
                  // をそのたびに小さなファイルに切り出し、どのページもそれを全部
                  // 読んでいた。どのページも読むものは、その 2 つのチャンクに入れる。
                  // 枠は自分の仮想モジュールだけを捕まえ、依存は Rolldown が木を
                  // 揺すったあとのつながりで足す
                  codeSplitting: {
                    groups: [
                      { name: 'index', tags: ['$initial'], priority: 2 },
                      {
                        name: 'frame',
                        test: (id: string) => frame.has(id),
                        priority: 1,
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      };
    },

    configEnvironment(name, config) {
      // The RSC plugin is the framework's dependency, not the application's,
      // so the entries it asks the optimizer to prebundle cannot be resolved
      // from the project root. Pointing them through the framework is how it
      // documents framework use.
      const include = config.optimizeDeps?.include;
      if (include !== undefined) {
        config.optimizeDeps = {
          ...config.optimizeDeps,
          include: include.map((entry) =>
            entry.startsWith('@vitejs/plugin-rsc')
              ? `${FRAMEWORK} > ${entry}`
              : entry,
          ),
        };
      }
      // rsc と ssr のコードはサーバーが読むので、ブラウザの版には向けない。
      // サーバーの JavaScript が読めない構文が、そのまま残ってしまう
      const consumer =
        config.consumer ?? (name === 'client' ? 'client' : 'server');
      if (consumer === 'client' && config.build?.target === undefined) {
        config.build = { ...config.build, target: targets.build };
      }
    },

    configResolved(config) {
      // ページは base の下に置かれ、リンクもペイロードもそこから数える。
      // 相対（'./'）や別オリジンの base では、どの URL がページかが決まらない
      if (!config.base.startsWith('/') || config.base.startsWith('//')) {
        throw new TypeError(
          `framework: the pages are served under Vite's base, so base has to be a path from the root, like '/docs/' — got '${config.base}'`,
        );
      }
      ({ root, logger } = config);
      routesDir = path.resolve(root, ROUTES_DIR);
      localesModule = path.resolve(root, LOCALES_MODULE);
      envModule = path.resolve(root, ENV_MODULE);
      placedModules = [
        COLOR_SCHEME_MODULE,
        SERVICE_WORKER_MODULE,
        ...ON_ERROR_MODULES,
      ].map((module) => path.resolve(root, module));
      envPrefix = resolveEnvPrefix({ envPrefix: config.envPrefix });
      published = config.command === 'serve' || host.mode === 'static';
      if (published) publishEnvSource(root, config.mode, config.envDir);
      outDir = path.resolve(root, OUT_DIR);
    },

    // The `.js` entries are ES modules whatever the application's own
    // package.json says, and a `dist/` copied out of the application has no
    // package.json above it at all. This plugin is `enforce: 'pre'`, so the
    // file is there before the modes' own `post` hooks — static mode imports
    // the handler in one.
    buildApp: {
      // After the RSC plugin's own buildApp, which builds every environment.
      order: 'post',
      async handler(builder) {
        if (envImporters.size > 0) {
          throw new Error(envImportRefusal([...envImporters].toSorted()));
        }
        const dirOf = (name: string): string => {
          const out = builder.environments[name]?.config.build.outDir;
          if (out === undefined) {
            throw new Error(
              `framework: the build ran without the ${name} environment`,
            );
          }
          return path.resolve(root, out);
        };
        // The RSC entry imports the SSR one by a relative path, so the file
        // goes where both are below it. Where that is the application's own
        // directory, or above it, the file there is the application's.
        const shared = sharedDir(dirOf('rsc'), dirOf('ssr'));
        const toRoot = path.relative(shared, root);
        if (!toRoot.startsWith('..') && !path.isAbsolute(toRoot)) {
          throw new Error(
            `framework: the rsc and ssr builds share ${path.relative(root, shared) || '.'}, which holds the application, and the build writes a package.json saying type: module where they meet — put both in a directory of their own, as dist/rsc and dist/ssr`,
          );
        }
        await writeFile(
          path.join(shared, 'package.json'),
          `${JSON.stringify({ type: 'module' }, null, 2)}\n`,
        );
      },
    },

    api,

    async buildStart() {
      if (this.environment.mode === 'build' && clientProblem !== null) {
        throw new Error(clientProblem);
      }
      await api.generate();
    },

    buildEnd() {
      if (this.environment.name !== 'client') return;
      frame.clear();
      for (const group of frameGroupsOf(this.environment.config)) {
        frame.add(group);
      }
    },

    configureServer(server) {
      server.watcher.add(routesDir);
      devServer = server;
      if (clientProblem !== null) logger.error(`k8ordo: ${clientProblem}`);
      // 公開変数の値は define として設定と一緒に決まるので、src/env.ts が
      // 変わったら、.env が変わったときの Vite と同じく設定から読み直す
      // src/color-scheme.ts が現れたり消えたりすると、置く Provider と
      // スクリプトが変わる。中身の変更は、それを import する仮想モジュールが受ける
      server.watcher.on('all', (event, file) => {
        const changed = path.resolve(file);
        if (
          changed === envModule ||
          (placedModules.includes(changed) &&
            (event === 'add' || event === 'unlink'))
        ) {
          void server.restart();
        }
      });
    },

    // Vite waits for this hook before it moves a change through the module
    // graph. A route file deleted while the old table still imports it would
    // otherwise be re-imported from that table, and fail, before the table
    // caught up. A file gaining or losing its `params` export changes
    // the table too; writeIfChanged keeps an edit that changed nothing from
    // restarting HMR. The locale set's module is read for `@k8ordo/i18n`'s
    // `Register`, so its gaining or losing `locales` regenerates as well —
    // Vite watches it with the rest of the root.
    async watchChange(file) {
      const changed = path.resolve(file);
      // `routes` と `routes-x` を取り違えないよう、区切りまで含めて見る
      if (
        !changed.startsWith(`${routesDir}${path.sep}`) &&
        changed !== localesModule &&
        changed !== envModule
      ) {
        return;
      }
      // One at a time: Vite does not wait for one change before the next, and
      // a run that read the directory before a deletion would otherwise write
      // its table after the deletion's own.
      const run = generating.then(() => generate(generateOptions()));
      generating = run.then(
        () => undefined,
        () => undefined,
      );
      const { problems, warnings } = await run;
      for (const problem of problems) {
        logger.error(`routes/${problem.path}: ${problem.message}`);
      }
      for (const warning of warnings) logger.warnOnce(`k8ordo: ${warning}`);
      // src/i18n.ts と src/env.ts で変わりうるのは型だけの register.gen.ts で、
      // 表は変わらない
      if (changed === localesModule || changed === envModule) return;
      // The update that follows only soft-invalidates the table, as an
      // importer of the file that changed: it keeps the code it compiled
      // from the old table, imports of a deleted file included.
      for (const environment of Object.values(devServer?.environments ?? {})) {
        const { moduleGraph } = environment;
        for (const module of moduleGraph.getModulesByFile(routesModule()) ??
          []) {
          moduleGraph.invalidateModule(module);
        }
      }
    },

    resolveId(source, importer) {
      if (source === VIRTUAL_ENV) return RESOLVED_ENV;
      if (source === VIRTUAL_DOCUMENT) return RESOLVED_DOCUMENT;
      if (source === VIRTUAL_ON_ERROR) return RESOLVED_ON_ERROR;
      if (
        source === ENV_ENTRY &&
        importer !== undefined &&
        this.environment.name !== 'rsc'
      ) {
        const [module = importer] = importer.split('?');
        // The RSC plugin resolves a specifier that lands in node_modules a
        // second time, from the root's index.html, to see whether the root
        // sees the same package — an importer no application has.
        if (module !== path.join(root, 'index.html')) {
          const file = path.relative(root, module);
          // vite dev は使われた時点で、ビルドは全部集めてから名指しする
          if (this.environment.mode === 'dev') {
            throw new Error(envImportRefusal([file]));
          }
          envImporters.add(file);
        }
      }
      if (source === VIRTUAL_ROUTES) {
        // Resolves to the real generated file rather than an in-memory
        // module, so the table is something a person can open, TypeScript can
        // check, and HMR can invalidate like any other source.
        return routesModule();
      }
      if (source === VIRTUAL_LOCALES) {
        return existsSync(localesModule) ? localesModule : NO_LOCALES;
      }
      return null;
    },

    async load(id) {
      if (id === NO_LOCALES) return 'export {};';
      if (id === RESOLVED_DOCUMENT) {
        return documentModuleSource(
          await documentConcernsOf(root),
          this.environment.name,
        );
      }
      if (id === RESOLVED_ON_ERROR) {
        return onErrorModuleSource(root, this.environment.name, host.mode);
      }
      if (id !== RESOLVED_ENV) return null;
      const declared = await envModuleOf(root);
      return envModuleSource({
        root,
        store: runtime('env-store'),
        serverModule: declared?.server === true ? declared.module : null,
        envPrefix,
        clientProblem,
        published,
        lenient: this.environment.mode === 'dev',
      });
    },
  };

  // React 自身のプラグインはフレームワークが持つ。無くてもビルドは通るが、
  // クライアントコンポーネントの編集が Fast Refresh ではなくページ再読み込みに
  // なる。アプリごとに書き忘れても気づけない類の配線なので、ここに置く。
  return [
    react({ compiler: options.reactCompiler === true }),
    mdxCss(),
    fonts(),
    images(),
    serviceWorker(),
    rsc(),
    plugin,
  ];
};
