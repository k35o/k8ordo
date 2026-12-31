import { spawnSync } from 'node:child_process';
import { chmod } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import {
  createFiles,
  createProject,
  removeCreated,
  tsconfig,
} from './testing.ts';

// 利用者が叩くのは組み上がった bin なので、dist のものを走らせる
const CLI = fileURLToPath(new URL('../dist/cli.mjs', import.meta.url));

afterEach(removeCreated);

const run = (
  cwd: string,
  args: string[],
  { nodeOptions = [], env = {} }: { nodeOptions?: string[]; env?: object } = {},
) => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [...nodeOptions, CLI, ...args],
    { cwd, encoding: 'utf8', env: { ...process.env, ...env } },
  );
  return { status, stdout, stderr };
};

// 使われていない class を生の値の間に置き、2 つの検査の結果が混ざるようにする
const card = {
  'src/main.ts': 'import "./global.css";\n',
  'src/global.css': ':root {\n  --color-fg-base: #000;\n}\n',
  'src/card.module.css':
    '.used {\n  color: #fff;\n}\n\n.ghost {\n  color: red;\n}\n',
  'src/card.ts':
    'import styles from "./card.module.css";\n\nexport const card = styles.used;\n',
};
const clean = {
  ...card,
  'src/card.module.css': '.used {\n  color: var(--color-fg-base);\n}\n',
};

describe('css-modules check', () => {
  it('prints the problems in file order and exits with 1', async () => {
    const root = await createProject(card);
    expect(run(root, ['check'])).toStrictEqual({
      status: 1,
      stdout: [
        'src/card.module.css:2:10 error tokens/color: #fff is a raw value for color; use a --color-* token',
        'src/card.module.css:5:1 error usage/unused-class: .ghost is never used',
        'src/card.module.css:6:10 error tokens/color: red is a raw value for color; use a --color-* token',
        'css-modules: 3 problem(s) in . (modules: 1, stylesheets: 1, tokens: color)',
        '',
      ].join('\n'),
      stderr: '',
    });
  });

  it('exits with 0 when nothing is wrong', async () => {
    const root = await createProject(clean);
    expect(run(root, ['check'])).toStrictEqual({
      status: 0,
      stdout:
        'css-modules: no problems found in . (modules: 1, stylesheets: 1, tokens: color)\n',
      stderr: '',
    });
  });

  it('names files relative to the cwd, and says when no token is restricted', async () => {
    const root = await createProject({
      'src/a.module.css': '.a {}\n',
      'src/b.module.css': '.b {}\n',
      'src/x.ts': 'import s from "./a.module.css";\nexport const x = s;\n',
    });
    expect(
      run(path.dirname(root), ['check', path.basename(root)]),
    ).toStrictEqual({
      status: 1,
      stdout: [
        'src/b.module.css:1:1 error usage/unused-module: src/b.module.css is never imported',
        'src/x.ts:2:18 error usage/unanalyzable: s escapes as a value here, so usage of src/a.module.css cannot be determined',
        `css-modules: 2 problem(s) in ${path.basename(root)} (modules: 2, stylesheets: 0, tokens: none)`,
        '',
      ]
        .join('\n')
        .replaceAll('src/', `${path.basename(root)}/src/`),
      stderr: '',
    });
  });

  // pnpm の bin は、ワークスペース中の依存を NODE_PATH で渡す
  it('takes no tokens from a package that only NODE_PATH reaches', async () => {
    const elsewhere = await createFiles({
      'hoisted/@k8ordo/ui/package.json': '{"name":"@k8ordo/ui"}',
      'hoisted/@k8ordo/ui/styles.css': ':root { --color-fg-base: #000; }\n',
    });
    const root = await createProject({ ...card, 'src/main.ts': '' });
    const env = { NODE_PATH: path.join(elsewhere, 'hoisted') };
    expect(run(root, ['check'], { env }).stdout).toMatch(/tokens: none\)\n$/);
  });

  it('prints the problems of each project with a summary of its own', async () => {
    const root = await createFiles({
      'web/tsconfig.json': tsconfig(),
      'web/src/a.module.css': '.a {}\n',
      'docs/tsconfig.json': tsconfig(),
      'docs/src/global.css': 'body {}\n',
      'docs/src/main.ts': 'import "./global.css";\n',
    });
    expect(run(root, ['check'])).toStrictEqual({
      status: 1,
      stdout: [
        'css-modules: no problems found in docs (modules: 0, stylesheets: 1, tokens: none)',
        'web/src/a.module.css:1:1 error usage/unused-module: web/src/a.module.css is never imported',
        'css-modules: 1 problem(s) in web (modules: 1, stylesheets: 0, tokens: none)',
        '',
      ].join('\n'),
      stderr: '',
    });
  });

  it.each([['--format', 'github'], ['--format=github']])(
    'prints the problems as GitHub Actions annotations with absolute paths with %s',
    async (...format) => {
      const root = await createProject(card);
      expect(run(root, ['check', ...format])).toStrictEqual({
        status: 1,
        stdout: [
          `::error file=${root}/src/card.module.css,line=2,col=10,endLine=2,endColumn=14,title=tokens/color::#fff is a raw value for color; use a --color-* token`,
          `::error file=${root}/src/card.module.css,line=5,col=1,endLine=5,endColumn=7,title=usage/unused-class::.ghost is never used`,
          `::error file=${root}/src/card.module.css,line=6,col=10,endLine=6,endColumn=13,title=tokens/color::red is a raw value for color; use a --color-* token`,
          'css-modules: 3 problem(s) in . (modules: 1, stylesheets: 1, tokens: color)',
          '',
        ].join('\n'),
        stderr: '',
      });
    },
  );
});

describe('a check that cannot run', () => {
  const missing = { ...card, 'src/global.css': '@import "tailwindcss";\n' };

  it('prints why on one line and exits with 2', async () => {
    expect(run(await createProject(missing), ['check'])).toStrictEqual({
      status: 2,
      stdout: '',
      stderr: 'css-modules: src/global.css:1:1: cannot resolve "tailwindcss"\n',
    });
  });

  it('prints why as a GitHub Actions annotation with --format github', async () => {
    expect(
      run(await createProject(missing), ['check', '--format', 'github']),
    ).toStrictEqual({
      status: 2,
      stdout: '',
      stderr:
        '::error title=css-modules::src/global.css:1:1: cannot resolve "tailwindcss"\n',
    });
  });

  // ワークスペースには入っているので、フックで無いことにする
  it.each([
    [
      'web-features',
      'css-modules: the baseline rule reads web-features, which is not installed; add web-features to the devDependencies of the project\n',
    ],
    [
      'typescript/sync',
      'css-modules: check reads the sources with TypeScript 7.1.2 or later; install it next to @k8ordo/css-modules\n',
    ],
  ])('says to install %s when it is missing', async (specifier, stderr) => {
    const hook = `data:text/javascript,${encodeURIComponent(
      `import { registerHooks } from "node:module";
registerHooks({ resolve: (specifier, context, next) =>
  next(specifier === ${JSON.stringify(specifier)} ? "not-installed" : specifier, context) });`,
    )}`;
    expect(
      run(await createProject(clean), ['check'], {
        nodeOptions: ['--import', hook],
      }),
    ).toStrictEqual({ status: 2, stdout: '', stderr });
  });

  it('prints an unexpected error as it is and exits with 2', async () => {
    const root = await createProject({
      ...card,
      'src/locked.module.css': '.a {}\n',
    });
    await chmod(path.join(root, 'src/locked.module.css'), 0o000);
    const { status, stdout, stderr } = run(root, ['check']);
    expect({ status, stdout }).toStrictEqual({ status: 2, stdout: '' });
    expect(stderr).toMatch(
      /^\[?Error: EACCES: permission denied, open '[^']+locked\.module\.css'/,
    );
  });
});

describe('the arguments', () => {
  it.each([[[]], [['chekc']]])(
    'prints the usage to stderr and exits with 2 for %j',
    async (args) => {
      const { status, stdout, stderr } = run(await createFiles({}), args);
      expect({ status, stdout }).toStrictEqual({ status: 2, stdout: '' });
      expect(stderr).toMatch(/^usage: css-modules check /);
    },
  );

  it.each([
    [
      ['check', '--fromat', 'github'],
      /^css-modules: Unknown option '--fromat'/,
    ],
    [
      ['check', '--format', 'xml'],
      /^css-modules: unknown format "xml"; use text or github\n$/,
    ],
  ])('refuses %j and exits with 2', async (args, message) => {
    const { status, stdout, stderr } = run(await createProject(card), args);
    expect({ status, stdout }).toStrictEqual({ status: 2, stdout: '' });
    expect(stderr).toMatch(message);
  });

  it('prints the usage to stdout and exits with 0 for --help', async () => {
    const { status, stdout, stderr } = run(await createFiles({}), ['--help']);
    expect({ status, stderr }).toStrictEqual({ status: 0, stderr: '' });
    expect(stdout).toMatch(/^usage: css-modules check /);
  });
});
