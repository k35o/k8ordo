import {
  glob,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { newlyAvailableTargets } from '@k8ordo/contracts';
import { createFilter, parseSync, resolveConfig } from 'vite';
import type {
  ConfigEnv,
  FilterPattern,
  Plugin,
  PluginOption,
  ResolvedConfig,
  UserConfig,
} from 'vite';
import { describe, expect, it } from 'vite-plus/test';

import type { EngineOptions } from '../host';
import { engine } from './core';
import type { EngineApi } from './core';

const enginePlugin = (): Plugin | undefined =>
  engine({}, { mode: 'static', runtimeDir: '/runtime' })
    .flat()
    .find(
      (each): each is Plugin =>
        typeof each === 'object' &&
        each !== null &&
        'name' in each &&
        each.name === 'k8ordo:engine',
    );

// Vite が解いた設定のうち、エンジンが base と root のほかに読むもの
const RESOLVED = {
  command: 'build',
  mode: 'production',
  envDir: false,
} as const;

// Vite が解いた設定を、エンジンのプラグインにそのまま渡す
const resolveWith = (base: string): void => {
  const hook = enginePlugin()?.configResolved as
    | ((config: ResolvedConfig) => void)
    | undefined;
  hook?.({ ...RESOLVED, base, root: '/app' } as ResolvedConfig);
};

type Resolved = {
  readonly plugin: Plugin | undefined;
  /** What the plugin has warned so far. */
  readonly warnings: readonly string[];
};

// Vite が root を解いたあとのエンジンのプラグイン。警告は出さずに数えておく
const resolvedAt = (root: string): Resolved => {
  const plugin = enginePlugin();
  const warnings: string[] = [];
  const configResolved = plugin?.configResolved as
    | ((config: ResolvedConfig) => void)
    | undefined;
  configResolved?.({
    ...RESOLVED,
    base: '/',
    root,
    logger: {
      error: () => undefined,
      warnOnce: (message: string) => {
        warnings.push(message);
      },
    },
  } as unknown as ResolvedConfig);
  return { plugin, warnings };
};

type Watching = {
  /** Tells the plugin that `file` changed, as vite dev does. */
  readonly changed: (file: string) => Promise<void>;
  /** What the plugin has warned so far. */
  readonly warnings: readonly string[];
};

// vite dev と同じく、root を解いたプラグインにファイルの変更を知らせる
const watching = (root: string): Watching => {
  const { plugin, warnings } = resolvedAt(root);
  const watchChange = plugin?.watchChange as
    | ((file: string) => Promise<void>)
    | undefined;
  return {
    changed: async (file) => {
      await watchChange?.(file);
    },
    warnings,
  };
};

// src/routes/ に files だけを置いたアプリ
const appWithRoutes = async (files: readonly string[]): Promise<string> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-api-'));
  for (const file of files) {
    const at = path.join(root, 'src/routes', file);
    await mkdir(path.dirname(at), { recursive: true });
    await writeFile(at, 'export default function Route() { return null; }\n');
  }
  return root;
};

// routes/ にページが 1 枚あり、@k8ordo/i18n に依存していて root から解決できるアプリ
const appWithI18n = async (): Promise<string> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-watch-'));
  await mkdir(path.join(root, 'src/routes'), { recursive: true });
  await writeFile(
    path.join(root, 'package.json'),
    JSON.stringify({ dependencies: { '@k8ordo/i18n': '*' } }),
  );
  await writeFile(
    path.join(root, 'src/routes/page.tsx'),
    'export default function Page() { return null; }\n',
  );
  const i18n = path.join(root, 'node_modules/@k8ordo/i18n');
  await mkdir(i18n, { recursive: true });
  await writeFile(
    path.join(i18n, 'package.json'),
    JSON.stringify({ name: '@k8ordo/i18n' }),
  );
  return root;
};

// vite dev のときに、エンジンが client 環境の事前バンドルへ渡す設定
const clientOptimizeDeps = async (): Promise<{
  include: string[];
  exclude: string[];
}> => {
  const hook = enginePlugin()?.config as
    | ((config: UserConfig, env: ConfigEnv) => Promise<UserConfig>)
    | undefined;
  const optimizeDeps = (
    await hook?.({}, { command: 'serve', mode: 'development' })
  )?.environments?.client?.optimizeDeps;
  return {
    include: optimizeDeps?.include ?? [],
    exclude: optimizeDeps?.exclude ?? [],
  };
};

// root のアプリの rsc と ssr で外部に残さないパッケージの指定
const serverNoExternal = async (
  name: 'rsc' | 'ssr',
  root?: string,
): Promise<FilterPattern> => {
  const hook = enginePlugin()?.config as
    | ((config: UserConfig, env: ConfigEnv) => Promise<UserConfig>)
    | undefined;
  return (await hook?.({ root }, { command: 'serve', mode: 'development' }))
    ?.environments?.[name]?.resolve?.noExternal as FilterPattern;
};

// 依存ごとの package.json だけを node_modules に置き、どれも dependencies に挙げたアプリ
const appWithDependencies = async (
  manifests: Readonly<Record<string, object>>,
): Promise<string> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-deps-'));
  await writeFile(
    path.join(root, 'package.json'),
    JSON.stringify({
      dependencies: Object.fromEntries(
        Object.keys(manifests).map((name) => [name, '*']),
      ),
    }),
  );
  for (const [name, manifest] of Object.entries(manifests)) {
    const at = path.join(root, 'node_modules', name);
    await mkdir(at, { recursive: true });
    await writeFile(
      path.join(at, 'package.json'),
      JSON.stringify({ name, ...manifest }),
    );
  }
  return root;
};

const packagesDir = path.resolve(import.meta.dirname, '../../..');

// 公開している @k8ordo/* の名前
const publishedPackages = async (): Promise<string[]> => {
  const names: string[] = [];
  for await (const manifest of glob('*/package.json', { cwd: packagesDir })) {
    const { name, private: unpublished } = JSON.parse(
      await readFile(path.join(packagesDir, manifest), 'utf8'),
    ) as { name: string; private?: boolean };
    if (unpublished !== true) names.push(name);
  }
  return names;
};

// RSC プラグインと同じく、先頭の指令で見る。文字列やコメントの中は数えない。
// 型でない再 export の先も拾う。'use client' のモジュールを再 export する入口は、
// 事前バンドルに入るとそのモジュールのコピーをもう 1 つ作る
const readModule = (
  file: string,
  source: string,
): { client: boolean; reexported: string[] } => {
  const { program, module } = parseSync(file, source, {
    sourceType: 'module',
  });
  return {
    client: program.body.some(
      (statement) =>
        statement.type === 'ExpressionStatement' &&
        statement.directive === 'use client',
    ),
    reexported: module.staticExports.flatMap((statement) =>
      statement.entries.flatMap((entry) =>
        entry.isType || entry.moduleRequest === null
          ? []
          : [entry.moduleRequest.value],
      ),
    ),
  };
};

// 公開している @k8ordo/* のうち、'use client' のモジュールを出荷するものと、
// それを再 export するもの
const packagesShippingClientModules = async (): Promise<string[]> => {
  const shipping = new Set<string>();
  const reexportedFrom = new Map<string, ReadonlySet<string>>();
  for await (const manifest of glob('*/package.json', { cwd: packagesDir })) {
    const { name, private: unpublished } = JSON.parse(
      await readFile(path.join(packagesDir, manifest), 'utf8'),
    ) as { name: string; private?: boolean };
    if (unpublished === true) continue;
    const dir = path.join(packagesDir, path.dirname(manifest));
    const from = new Set<string>();
    for await (const file of glob('src/**/*.{ts,tsx}', { cwd: dir })) {
      if (/\.(?:test|stories)\.tsx?$/u.test(file)) continue;
      const { client, reexported } = readModule(
        file,
        await readFile(path.join(dir, file), 'utf8'),
      );
      if (client) shipping.add(name);
      for (const specifier of reexported) from.add(specifier);
    }
    reexportedFrom.set(name, from);
  }
  // 再 export の再 export も同じなので、増えなくなるまで辿る
  for (let grew = true; grew;) {
    grew = false;
    for (const [name, from] of reexportedFrom) {
      if (shipping.has(name)) continue;
      if ([...shipping].some((each) => from.has(each))) {
        shipping.add(name);
        grew = true;
      }
    }
  }
  return [...shipping];
};

describe('the engine plugin', () => {
  it('takes a base that is a path from the root', () => {
    expect(() => {
      resolveWith('/docs/');
    }).not.toThrow();
  });

  it.each(['./', 'https://cdn.example.com/app/', '//cdn.example.com/app/'])(
    'refuses base %s, under which no URL says which page it is',
    (base) => {
      expect(() => {
        resolveWith(base);
      }).toThrow(/base has to be a path from the root/u);
    },
  );

  it('keeps every published package that ships or re-exports a client module out of the browser prebundle', async () => {
    const shipping = await packagesShippingClientModules();
    const { include, exclude } = await clientOptimizeDeps();
    expect(exclude.toSorted()).toStrictEqual(shipping.toSorted());
    expect(include.filter((name) => shipping.includes(name))).toStrictEqual([]);
  });

  // router はフレームワークの peer としてだけアプリに入ることがある
  it.each(['rsc', 'ssr'] as const)(
    'bundles every published package into %s, even one the application does not list',
    async (name) => {
      // Vite と同じく、noExternal に当たる名前は外部に残らない
      const external = createFilter(undefined, await serverNoExternal(name), {
        resolve: false,
      });
      const kept = (await publishedPackages()).filter((pkg) => external(pkg));
      expect(kept).toStrictEqual([]);
    },
  );

  it.each(['dependencies', 'peerDependencies'] as const)(
    'bundles into rsc and ssr the dependencies whose %s name @k8ordo/framework, and only those',
    async (field) => {
      const root = await appWithDependencies({
        'reads-request': { [field]: { '@k8ordo/framework': '*' } },
        'reads-nothing': { [field]: { react: '*' } },
      });
      try {
        for (const name of ['rsc', 'ssr'] as const) {
          const external = createFilter(
            undefined,
            await serverNoExternal(name, root),
            { resolve: false },
          );
          expect(
            ['reads-request', 'reads-nothing'].filter((pkg) => external(pkg)),
          ).toStrictEqual(['reads-nothing']);
        }
      } finally {
        await rm(root, { recursive: true, force: true });
      }
    },
  );
});

describe("the engine's React plugin", () => {
  // engine() が返すプラグインの名前。React のプラグインは配列で入る
  const pluginNames = (options: EngineOptions): string[] =>
    engine(options, { mode: 'static', runtimeDir: '/runtime' })
      .flat()
      .flatMap((each) =>
        typeof each === 'object' && each !== null && 'name' in each
          ? [each.name]
          : [],
      );

  it('compiles client components with React Compiler only when reactCompiler is true', () => {
    expect(pluginNames({ reactCompiler: true })).toContain(
      'vite:react-compiler',
    );
    expect(pluginNames({})).not.toContain('vite:react-compiler');
    expect(pluginNames({ reactCompiler: false })).not.toContain(
      'vite:react-compiler',
    );
  });
});

const resolvedForBuild = async (
  config: UserConfig,
  plugins: PluginOption[],
): Promise<ResolvedConfig> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-targets-'));
  try {
    return await resolveConfig(
      { ...config, root, configFile: false, logLevel: 'silent', plugins },
      'build',
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

const withEngine = (config: UserConfig = {}): Promise<ResolvedConfig> =>
  resolvedForBuild(
    config,
    engine({}, { mode: 'static', runtimeDir: '/runtime' }),
  );

describe("the engine plugin's targets", () => {
  it('aims the CSS at the browsers that ship everything Baseline has newly available', async () => {
    const config = await withEngine({ css: { transformer: 'lightningcss' } });

    expect(config.build.cssTarget).toStrictEqual(newlyAvailableTargets().build);
    expect(config.css.lightningcss?.targets).toStrictEqual(
      newlyAvailableTargets().lightningcss,
    );
  });

  it('aims the code the browser runs at the same browsers', async () => {
    const config = await withEngine();

    expect(config.environments.client?.build.target).toStrictEqual(
      newlyAvailableTargets().build,
    );
  });

  it.each(['rsc', 'ssr'])(
    'leaves the code %s runs at the target Vite gives server code',
    async (name) => {
      const [config, withoutEngine] = await Promise.all([
        withEngine(),
        resolvedForBuild({ environments: { ssr: {} } }, []),
      ]);

      expect(config.environments[name]?.build.target).toStrictEqual(
        withoutEngine.environments.ssr?.build.target,
      );
    },
  );

  it('keeps the target an application sets, for its code and its CSS', async () => {
    const config = await withEngine({ build: { target: ['chrome120'] } });

    expect(config.environments.client?.build.target).toStrictEqual([
      'chrome120',
    ]);
    expect(config.build.cssTarget).toStrictEqual(['chrome120']);
  });

  it('keeps the CSS target an application sets', async () => {
    const config = await withEngine({ build: { cssTarget: ['chrome120'] } });

    expect(config.build.cssTarget).toStrictEqual(['chrome120']);
  });

  it('keeps the targets an application gives Lightning CSS', async () => {
    const config = await withEngine({
      css: {
        transformer: 'lightningcss',
        lightningcss: { targets: { chrome: 120 << 16 } },
      },
    });

    expect(config.css.lightningcss?.targets).toStrictEqual({
      chrome: 7_864_320,
    });
  });

  it('keeps the target an application sets for the browser alone', async () => {
    const config = await withEngine({
      environments: { client: { build: { target: ['chrome120'] } } },
    });

    expect(config.environments.client?.build.target).toStrictEqual([
      'chrome120',
    ]);
  });
});

describe("the engine plugin's api", () => {
  // k8ordo generate は、Vite が解いた設定の中のこのプラグインの api を呼ぶ
  const apiAt = (root: string): EngineApi =>
    resolvedAt(root).plugin?.api as EngineApi;

  it('writes .k8ordo/ as a build does when it begins, and nothing else', async () => {
    const root = await appWithRoutes(['layout.tsx', 'page.tsx']);
    try {
      await apiAt(root).generate();
      expect((await readdir(root)).toSorted()).toStrictEqual([
        '.k8ordo',
        'src',
      ]);
      expect(
        (await readdir(path.join(root, '.k8ordo'))).toSorted(),
      ).toStrictEqual([
        '.gitignore',
        'images.gen.d.ts',
        'register.gen.ts',
        'routes.gen.ts',
      ]);
      expect(
        await readFile(path.join(root, '.k8ordo/routes.gen.ts'), 'utf8'),
      ).toContain("'../src/routes/page'");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('refuses a routes/ that is not a valid pathname space, naming every problem and writing nothing', async () => {
    const root = await appWithRoutes([
      'page.tsx',
      'button.tsx',
      'about/helpers.ts',
    ]);
    try {
      const refused = apiAt(root).generate();
      await expect(refused).rejects.toThrow(
        /^framework: routes\/ is not a valid pathname space:\n/u,
      );
      await expect(refused).rejects.toThrow(
        /\n {2}routes\/button\.tsx: routes\/ holds only /u,
      );
      await expect(refused).rejects.toThrow(
        /\n {2}routes\/about\/helpers\.ts: routes\/ holds only /u,
      );
      await expect(stat(path.join(root, '.k8ordo'))).rejects.toThrow(/ENOENT/u);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});

describe('the engine plugin under vite dev', () => {
  it('regenerates the register as src/i18n.ts gains and loses its locale set', async () => {
    const root = await appWithI18n();
    try {
      const { changed } = watching(root);
      const i18n = path.join(root, 'src/i18n.ts');
      const register = (): Promise<string> =>
        readFile(path.join(root, '.k8ordo/register.gen.ts'), 'utf8');

      await writeFile(
        i18n,
        "export const locales = defineLocales({ locales: { en: { timeZone: 'UTC' } } });\n",
      );
      await changed(i18n);
      expect(await register()).toContain("declare module '@k8ordo/i18n' {");

      await writeFile(i18n, 'export const other = 1;\n');
      await changed(i18n);
      expect(await register()).not.toContain('@k8ordo/i18n');

      await writeFile(i18n, "export { locales } from './locales';\n");
      await changed(i18n);
      expect(await register()).toContain("declare module '@k8ordo/i18n' {");

      await rm(i18n);
      await changed(i18n);
      expect(await register()).not.toContain('@k8ordo/i18n');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('warns when src/i18n.ts exports no locale set by name', async () => {
    const root = await appWithI18n();
    try {
      const { changed, warnings } = watching(root);
      const i18n = path.join(root, 'src/i18n.ts');
      await writeFile(i18n, "export * from './locales';\n");
      await changed(i18n);
      expect(warnings).toStrictEqual([
        expect.stringMatching(
          /^k8ordo: src\/i18n\.ts does not export `locales` by name/u,
        ),
      ]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('generates nothing for a change outside routes/ and src/i18n.ts', async () => {
    const root = await appWithI18n();
    try {
      await watching(root).changed(path.join(root, 'src/lib/i18n.ts'));
      await expect(stat(path.join(root, '.k8ordo'))).rejects.toThrow(/ENOENT/u);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
