// パッケージ間の原則のうち、ソースと生成物を読めば確かめられるものを守る
// チェック。原則そのものはルートの CLAUDE.md にある。
//
// 1. 関心のパッケージ（state・i18n・form・color-scheme・ui・effects）は、土台の router と
//    framework を import しない。Next.js や素の Vite でも単体で動くことが、
//    パッケージを分ける理由だから。
// 2. どのパッケージも、optional peer にしか置いていない @k8ordo/* を import
//    しない。協調するだけの相手は無くても動く約束で、協調は
//    @k8ordo/contracts を通す。型だけの import（import type）は許す。実行時には
//    何も読まず、アプリがその peer に登録した型（i18n の Register）に結びつく
//    には、その peer の名前で型を引くしかないから。
// 3. Symbol.for に渡す @k8ordo/ の名前は @k8ordo/contracts の中にだけある。
//    2 か所で綴ると、片方だけ直したときに型もテストも通ったまま協調が壊れる。
// 4. @k8ordo/field は @k8ordo/* を import しない。関心のパッケージも土台も
//    宣言をこれで書くので、これが何かに依ると循環か、使わないものへの依存になる。
//    @k8ordo/lint も import しない。ルールが読むのはアプリが書いたソースで、
//    パッケージを読み込むと、lint を走らせるだけでそのパッケージが要る。
//    @k8ordo/css-modules も同じ理由で import しない。@k8ordo/ui のトークンは、
//    アプリが入れているときだけ、アプリから解決したファイルとして読む。
// 5. framework が生成するコードは、framework 自身とその peer しか import
//    しない。peer に無いものを import すると、合わない版を入れても
//    パッケージマネージャーが警告しない。生成コードは、ビルド済みの
//    framework のアプリ（apps/*, examples/*）の .k8ordo/ から読むので、
//    アプリが使っていない生成の機能は見えない。
// 6. 公開するパッケージの dist/ は、private なパッケージ（contracts、
//    framework-engine）を import しない。npm に無いので、利用者の install が
//    解決できない。同梱するかは各パッケージの vite.config.ts の alwaysBundle
//    次第で、書き忘れてもテストも publint も attw も通る。
// 7. 公開するパッケージは、ルートと同じ LICENSE を持つ。tarball に入るのは
//    パッケージのディレクトリだけで、ルートの LICENSE は npm に届かない。
// 8. パッケージのテストで Playwright を使うものは *.page.test.ts と名付け、page の
//    プロジェクトで走らせる。CI の Firefox と WebKit のジョブは、unit などの
//    プロジェクトと、ブラウザを開かないパッケージ（ci.yml の --filter '!…'）を
//    飛ばすので、そこに混ざると Chromium でしか走らないのに誰も気づかない。
//
// import は正規表現で拾う。コメントの中のコード例も拾うので、出荷する
// ソースのコメントに @k8ordo/router などの import を書くと誤検知になる。

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path, { join, relative } from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const CONCERNS = new Set([
  'state',
  'i18n',
  'form',
  'color-scheme',
  'ui',
  'effects',
]);
const FOUNDATION = ['@k8ordo/router', '@k8ordo/framework'];
const INDEPENDENT = new Map([
  ['field', '宣言の語彙はどのパッケージにも依らない'],
  ['lint', 'ルールはアプリのソースを読むだけで、どのパッケージにも依らない'],
  [
    'css-modules',
    '検査はアプリのソースを読むだけで、どのパッケージにも依らない',
  ],
]);
const CONTRACTS_SRC = join(ROOT, 'packages/contracts/src');

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  'dist-static',
  'storybook-static',
]);

const walk = (dir: string): string[] => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      return SKIP_DIRS.has(entry.name) ||
        (entry.name.startsWith('.') && entry.name !== '.storybook')
        ? []
        : walk(entryPath);
    }
    return /\.(?:[cm]?[jt]sx?)$/u.test(entry.name) ? [entryPath] : [];
  });
};

const isShipped = (file: string): boolean =>
  !/\.(?:test|browser\.test|stories)\.[cm]?[jt]sx?$/u.test(file) &&
  !file.endsWith('.d.ts');

const IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]((?:@[^/'"]+\/)?[^/'"]+)(?:\/[^'"]*)?['"]/gu;

const TYPE_ONLY =
  /\b(?:import|export)\s+type\s+(?:\{[^}]*\}|[\w$]+|\*\s+as\s+[\w$]+)\s*from\s*['"][^'"]+['"]/gu;

const specifiersIn = (source: string): string[] =>
  [...source.matchAll(IMPORT)].flatMap((match) =>
    match[1] === undefined ? [] : [match[1]],
  );

const importsOf = (file: string): string[] =>
  specifiersIn(readFileSync(file, 'utf8'));

/** What a file imports for its values, its type-only imports and exports left out. */
const valueImportsOf = (file: string): string[] =>
  specifiersIn(readFileSync(file, 'utf8').replaceAll(TYPE_ONLY, ''));

type Manifest = {
  name: string;
  private?: boolean;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
};

const readPackage = (dir: string): Manifest =>
  JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as Manifest;

const packages = readdirSync(join(ROOT, 'packages'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const dir = join(ROOT, 'packages', entry.name);
    return { dir, name: entry.name, manifest: readPackage(dir) };
  });

const findings: string[] = [];

for (const { dir, name, manifest } of packages) {
  const optional = Object.keys(manifest.peerDependencies ?? {}).filter(
    (peer) =>
      peer.startsWith('@k8ordo/') &&
      manifest.peerDependenciesMeta?.[peer]?.optional === true,
  );
  const refused = new Map(optional.map((peer) => [peer, 'optional peer']));
  if (CONCERNS.has(name)) {
    for (const foundation of FOUNDATION) refused.set(foundation, '土台');
  }
  for (const file of walk(join(dir, 'src')).filter(isShipped)) {
    const values = new Set(valueImportsOf(file));
    for (const specifier of new Set(importsOf(file))) {
      const independent = INDEPENDENT.get(name);
      if (independent !== undefined && specifier.startsWith('@k8ordo/')) {
        findings.push(
          `${relative(ROOT, file)}: ${manifest.name} が ${specifier} を import している（${independent}）`,
        );
        continue;
      }
      const why = refused.get(specifier);
      if (why === undefined) continue;
      if (why === 'optional peer' && !values.has(specifier)) continue;
      findings.push(
        why === '土台'
          ? `${relative(ROOT, file)}: 関心のパッケージ ${manifest.name} が土台の ${specifier} を import している`
          : `${relative(ROOT, file)}: ${manifest.name} が optional peer の ${specifier} を import している（協調は @k8ordo/contracts を通す）`,
      );
    }
  }
}

const unpublished = new Set(
  packages
    .filter(({ manifest }) => manifest.private === true)
    .map(({ manifest }) => manifest.name),
);
const license = readFileSync(join(ROOT, 'LICENSE'), 'utf8');
let built = 0;
for (const { dir, manifest } of packages) {
  if (manifest.private === true) continue;
  const own = join(dir, 'LICENSE');
  if (!existsSync(own) || readFileSync(own, 'utf8') !== license) {
    findings.push(
      `${relative(ROOT, dir)}: ルートと同じ LICENSE が無い（cp LICENSE ${relative(ROOT, own)}）`,
    );
  }
  const dist = join(dir, 'dist');
  if (!existsSync(dist)) {
    findings.push(
      `${relative(ROOT, dir)}: dist/ が無い。先にビルドする（pnpm --filter ${manifest.name} build）`,
    );
    continue;
  }
  for (const file of walk(dist)) {
    built += 1;
    for (const specifier of new Set(importsOf(file))) {
      if (!unpublished.has(specifier)) continue;
      findings.push(
        `${relative(ROOT, file)}: 公開する ${manifest.name} が npm に無い ${specifier} を import している（vite.config.ts の deps.alwaysBundle に入れる）`,
      );
    }
  }
}

// ci.yml が Firefox と WebKit のジョブから外すパッケージ
const oneEngine = new Set(
  [
    ...readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8').matchAll(
      /--filter '!(@k8ordo\/[^']+)'/gu,
    ),
  ].map((match) => match[1]),
);
const PAGE_TESTS = 'src/**/*.page.test.ts';
for (const { dir, manifest } of packages) {
  const tests = walk(join(dir, 'src')).filter((file) =>
    /\.test\.tsx?$/u.test(file),
  );
  for (const file of tests) {
    if (file.endsWith('.page.test.ts')) continue;
    // browserTypes は、Playwright のエンジンを束ねたフィクスチャの名前
    if (
      !importsOf(file).includes('playwright') &&
      !/\bbrowserTypes\b/u.test(readFileSync(file, 'utf8'))
    ) {
      continue;
    }
    findings.push(
      `${relative(ROOT, file)}: Playwright を使うテストの名前が *.page.test.ts でない（CI の Firefox と WebKit で走らない）`,
    );
  }
  const opensPages = tests.some((file) => file.endsWith('.page.test.ts'));
  if (opensPages) {
    const config = readFileSync(join(dir, 'vite.config.ts'), 'utf8');
    for (const key of ['include', 'exclude']) {
      if (config.includes(`${key}: ['${PAGE_TESTS}']`)) continue;
      findings.push(
        `${relative(ROOT, dir)}: *.page.test.ts があるのに、vite.config.ts に ${key}: ['${PAGE_TESTS}'] が無い（unit から外し、page のプロジェクトで走らせる）`,
      );
    }
  }
  const uses = { ...manifest.dependencies, ...manifest.devDependencies };
  if (
    oneEngine.has(manifest.name) &&
    (opensPages || 'playwright' in uses || '@vitest/browser-playwright' in uses)
  ) {
    findings.push(
      `${relative(ROOT, dir)}: ブラウザを開くパッケージを、ci.yml が Firefox と WebKit のジョブから外している（--filter '!${manifest.name}' を消す）`,
    );
  }
}

const SYMBOL_FOR =
  /Symbol\.for\(\s*['"`]((?:@k8ordo\/|k8ordo[./])[^'"`]*)['"`]/gu;
const everywhere = ['packages', 'apps', 'examples', 'scripts'].flatMap((top) =>
  walk(join(ROOT, top)),
);
for (const file of everywhere) {
  if (file.startsWith(`${CONTRACTS_SRC}/`)) continue;
  for (const match of readFileSync(file, 'utf8').matchAll(SYMBOL_FOR)) {
    findings.push(
      `${relative(ROOT, file)}: Symbol.for('${match[1] ?? ''}') を綴っている（名前は @k8ordo/contracts に 1 回だけ書く）`,
    );
  }
}

const framework = readPackage(join(ROOT, 'packages/framework'));
const allowed = new Set([
  framework.name,
  ...Object.keys(framework.peerDependencies ?? {}),
]);
const applications = ['apps', 'examples'].flatMap((top) =>
  readdirSync(join(ROOT, top), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(ROOT, top, entry.name)),
);
let generated = 0;
for (const app of applications) {
  if (!existsSync(join(app, 'package.json'))) continue;
  const manifest = readPackage(app);
  const uses = { ...manifest.dependencies, ...manifest.devDependencies };
  if (!(framework.name in uses)) continue;
  const dir = join(app, '.k8ordo');
  if (!existsSync(dir)) {
    findings.push(
      `${relative(ROOT, app)}: .k8ordo/ が無い。先に生成する（pnpm --filter ${manifest.name} exec k8ordo generate）`,
    );
    continue;
  }
  for (const file of readdirSync(dir).map((entry) => join(dir, entry))) {
    if (!/\.[cm]?tsx?$/u.test(file)) continue;
    generated += 1;
    for (const specifier of new Set(importsOf(file))) {
      if (specifier.startsWith('.') || specifier.startsWith('virtual:')) {
        continue;
      }
      if (allowed.has(specifier)) continue;
      findings.push(
        `${relative(ROOT, file)}: 生成コードが framework の peer に無い ${specifier} を import している`,
      );
    }
  }
}

if (findings.length === 0) {
  console.warn(
    `原則の違反なし（${String(packages.length)} パッケージのソース、${String(built)} 個の公開する dist のファイル、${String(everywhere.length)} ファイルの Symbol.for、${String(generated)} 個の生成ファイルを確認）`,
  );
  process.exit(0);
}

console.error('原則に反する箇所が見つかりました:\n');
for (const finding of findings) console.error(`  ${finding}`);
console.error(
  '\n原則はルートの CLAUDE.md と packages/contracts/CLAUDE.md にある。',
);
process.exit(1);
