import { rm, symlink } from 'node:fs/promises';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { check } from './check.ts';
import type { CheckedProject } from './check.ts';
import {
  createFiles,
  createProject,
  removeCreated,
  tsconfig,
} from './testing.ts';

afterEach(removeCreated);

const used = {
  'src/card.module.css': '.used {}\n',
  'src/card.ts':
    'import styles from "./card.module.css";\nexport const card = styles.used;\n',
};

const under = (directory: string, files: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(files).map(([name, content]) => [
      `${directory}/${name}`,
      content,
    ]),
  );

const checkIn = (root: string, ...paths: string[]): Promise<CheckedProject[]> =>
  check(paths.map((given) => path.join(root, given)));

const problemsIn = async (root: string, ...paths: string[]) =>
  (await checkIn(root, ...paths)).flatMap(({ diagnostics }) =>
    diagnostics.map(
      ({ file, line, column, rule }) =>
        `${path.relative(root, file)}:${line}:${column} ${rule}`,
    ),
  );

const rootsIn = async (root: string, ...paths: string[]) =>
  (await checkIn(root, ...paths)).map(
    (project) => path.relative(root, project.root) || '.',
  );

describe('which projects are checked', () => {
  const app = { 'tsconfig.json': tsconfig(), ...used };

  it('takes every directory below whose tsconfig.json lists the package', async () => {
    const root = await createFiles({
      'tsconfig.json': '{"files":[]}',
      ...under('packages/ui', app),
      ...under('apps/web', app),
      ...under('packages/tools', { ...app, 'tsconfig.json': '{}' }),
    });
    expect(await rootsIn(root, '.')).toStrictEqual(['apps/web', 'packages/ui']);
  });

  it('takes the nearest one above a directory inside a project', async () => {
    const root = await createFiles({
      'tsconfig.json': tsconfig(),
      ...under('apps/web', app),
    });
    expect(await rootsIn(root, 'apps/web/src')).toStrictEqual(['apps/web']);
  });

  it('leaves out node_modules and dot directories', async () => {
    const root = await createFiles({
      ...app,
      ...under('node_modules/dep', app),
      ...under('.cache/app', app),
    });
    expect(await rootsIn(root, '.')).toStrictEqual(['.']);
  });

  it('finds the package in a tsconfig that the one in the directory references', async () => {
    const root = await createFiles({
      ...used,
      'src/card.module.css': '.used {}\n.ghost {}\n',
      'tsconfig.json': JSON.stringify({
        files: [],
        references: [{ path: './tsconfig.app.json' }],
      }),
      'tsconfig.app.json': tsconfig({ include: ['src'] }),
    });
    expect(await problemsIn(root, '.')).toStrictEqual([
      'src/card.module.css:2:1 usage/unused-class',
    ]);
  });

  it('leaves a referenced project in another directory to that directory', async () => {
    const root = await createFiles({
      'tsconfig.json': JSON.stringify({
        files: [],
        references: [{ path: './apps/web' }],
      }),
      ...under('apps/web', app),
    });
    expect(await rootsIn(root, '.')).toStrictEqual(['apps/web']);
  });

  it('finds the package in a tsconfig that is extended', async () => {
    const root = await createFiles({
      ...used,
      'tsconfig.json': '{"extends":"./tsconfig.base.json"}',
      'tsconfig.base.json': tsconfig(),
    });
    expect(await rootsIn(root, '.')).toStrictEqual(['.']);
  });

  it('reads the rest of a tsconfig whose extends does not resolve', async () => {
    const root = await createFiles({
      ...used,
      'tsconfig.json': tsconfig({ extends: '@repo/tsconfig/next.json' }),
    });
    expect(await problemsIn(root, '.')).toStrictEqual([]);
  });

  it('refuses to run when no project lists the package', async () => {
    const root = await createFiles({ ...app, 'tsconfig.json': '{}' });
    await expect(check([root])).rejects.toThrow(
      `no tsconfig.json in or around ${root} lists @k8ordo/css-modules; add { "package": "@k8ordo/css-modules" } to its contentMappers`,
    );
  });

  it('refuses a tsconfig.json that lists the package where it is not installed', async () => {
    const root = await createFiles(app);
    await rm(path.join(root, 'node_modules'), { recursive: true });
    await expect(check([root])).rejects.toThrow(
      /tsconfig\.json: .*@k8ordo\/css-modules/,
    );
  });

  it('refuses a tsconfig.json that does not parse', async () => {
    const root = await createFiles({ ...app, 'tsconfig.json': '{ oops' });
    await expect(check([root])).rejects.toThrow(/tsconfig\.json: /);
  });
});

describe('which files are reported', () => {
  const files = {
    'src/a/a.module.css': '.used {}\n.ghost {}\n',
    'src/b/b.module.css': '.used {}\n.ghost {}\n',
    'src/b/index.ts':
      'import a from "../a/a.module.css";\nimport b from "./b.module.css";\nexport const all = [a.used, b.used];\n',
  };

  it('reports only the files under the given paths', async () => {
    const root = await createProject(files);
    expect(await problemsIn(root, 'src/a')).toStrictEqual([
      'src/a/a.module.css:2:1 usage/unused-class',
    ]);
  });

  it('takes a file as a path', async () => {
    const root = await createProject(files);
    expect(await problemsIn(root, 'src/b/b.module.css')).toStrictEqual([
      'src/b/b.module.css:2:1 usage/unused-class',
    ]);
  });

  it('counts a class as used when a file outside the given paths uses it', async () => {
    const root = await createProject({
      ...files,
      'src/a/a.module.css': '.used {}\n',
    });
    expect(await problemsIn(root, 'src/a')).toStrictEqual([]);
  });

  it('checks each project once when the paths overlap', async () => {
    const root = await createProject(files);
    expect(await problemsIn(root, '.', 'src', 'src/a')).toStrictEqual([
      'src/a/a.module.css:2:1 usage/unused-class',
      'src/b/b.module.css:2:1 usage/unused-class',
    ]);
  });

  it('reads the CSS Modules of src only', async () => {
    const root = await createProject({
      ...used,
      'e2e/page.module.css': '.ghost {}\n',
      'src/.cache/page.module.css': '.ghost {}\n',
      'src/node_modules/dep/page.module.css': '.ghost {}\n',
    });
    expect(await problemsIn(root, '.')).toStrictEqual([]);
  });

  it('checks a module reached through a symlink as well as directly once', async () => {
    const root = await createProject({
      'src/real/card.module.css': '.used {}\n.ghost {}\n',
      'src/card.ts':
        'import styles from "./alias/card.module.css";\nexport const card = styles.used;\n',
    });
    await symlink(path.join(root, 'src/real'), path.join(root, 'src/alias'));
    expect(await checkIn(root, '.')).toMatchObject([{ modules: 1 }]);
    expect(await problemsIn(root, '.')).toStrictEqual([
      'src/real/card.module.css:2:1 usage/unused-class',
    ]);
  });

  it('refuses a path that does not exist', async () => {
    const root = await createProject(files);
    await expect(checkIn(root, 'src/c')).rejects.toThrow(
      `${root}/src/c does not exist`,
    );
  });

  it('reports the problems of a source file given as a path', async () => {
    const root = await createProject({
      ...files,
      'src/c.ts': 'import a from "./a/a.module.css";\nexport const more = a;\n',
    });
    expect(await problemsIn(root, 'src/c.ts')).toStrictEqual([
      'src/c.ts:2:21 usage/unanalyzable',
    ]);
    expect(await problemsIn(root, 'src/b/index.ts')).toStrictEqual([]);
  });

  it('refuses paths with nothing to check under them', async () => {
    const root = await createProject({ ...files, 'docs/a.md': '' });
    await expect(checkIn(root, 'docs')).rejects.toThrow(
      `nothing to check in ${root}/docs`,
    );
  });
});

describe('where the tokens come from', () => {
  const raw = {
    'src/card.module.css': '.used {\n  color: #fff;\n}\n',
    'src/card.ts': used['src/card.ts'],
  };
  const family = {
    'node_modules/@k8ordo/ui/package.json':
      '{"name":"@k8ordo/ui","exports":{"./styles.css":"./dist/styles.css"}}',
    'node_modules/@k8ordo/ui/dist/styles.css':
      ':root { --color-fg-base: #000; }\nbody { color: red; }\n',
  };
  const rawColor = ['src/card.module.css:2:10 tokens/color'];

  it('takes the stylesheets a source file imports for their side effects', async () => {
    const root = await createProject({
      ...raw,
      'src/main.ts': 'import "./global.css";\nimport "./card.ts";\n',
      'src/global.css': ':root { --color-fg-base: #000; }\n',
    });
    expect(await problemsIn(root, '.')).toStrictEqual(rawColor);
  });

  it('resolves an import through the paths of the tsconfig', async () => {
    const root = await createProject({
      ...raw,
      'tsconfig.json': tsconfig({
        compilerOptions: {
          module: 'preserve',
          paths: { '@/*': ['./src/*'] },
        },
      }),
      'src/main.ts': 'import "@/global.css";\n',
      'src/global.css': ':root { --color-fg-base: #000; }\n',
    });
    expect(await problemsIn(root, '.')).toStrictEqual(rawColor);
  });

  it.each([
    'import "./global.css?raw";',
    'import css from "./global.css";\nexport { css };',
    'import "virtual:global.css";',
    'export const load = () => import("./global.css");',
  ])('does not take %s', async (statement) => {
    const root = await createProject({
      ...raw,
      'src/main.ts': `${statement}\n`,
      'src/global.css': ':root { --color-fg-base: #000; }\n',
    });
    expect(await checkIn(root, '.')).toMatchObject([
      { diagnostics: [], tokens: [] },
    ]);
  });

  it('falls back to the tokens of @k8ordo/ui when nothing imports a stylesheet', async () => {
    const root = await createProject({ ...raw, ...family });
    expect(await problemsIn(root, '.')).toStrictEqual(rawColor);
  });

  it('leaves @k8ordo/ui out when a source file imports another stylesheet', async () => {
    const root = await createProject({
      ...raw,
      ...family,
      'src/main.ts': 'import "./global.css";\n',
      'src/global.css': ':root { --spacing: 0.25rem; }\n',
    });
    expect(await checkIn(root, '.')).toMatchObject([
      { diagnostics: [], tokens: ['spacing'] },
    ]);
  });

  it('checks no value against tokens when there is neither', async () => {
    const root = await createProject(raw);
    expect(await checkIn(root, '.')).toMatchObject([
      { diagnostics: [], tokens: [] },
    ]);
  });

  it('checks a stylesheet of the project and leaves one outside it alone', async () => {
    const root = await createFiles({
      ...under('apps/web', {
        ...used,
        'tsconfig.json': tsconfig(),
        'src/main.ts':
          'import "../../../shared/base.css";\nimport "./app.css";\n',
        'src/app.css':
          ':root { --color-fg-base: #000; }\nbody { color: red; }\n',
      }),
      'shared/base.css': 'body { color: red; }\n',
    });
    expect(await problemsIn(root, '.')).toStrictEqual([
      'apps/web/src/app.css:2:15 tokens/color',
    ]);
  });

  it('names the import that does not resolve', async () => {
    const root = await createProject({
      ...raw,
      'src/main.ts': 'import "./card.ts";\nimport "./missing.css";\n',
    });
    await expect(checkIn(root, '.')).rejects.toThrow(
      /src\/main\.ts:2:8: cannot resolve "\.\/missing\.css"$/,
    );
  });
});

describe('what is reported together', () => {
  it('reports the problems of the modules, their usage and the stylesheets in file order', async () => {
    const root = await createProject({
      'src/broken.module.css': '.a {\n',
      'src/card.module.css':
        '.used {\n  color: #fff;\n}\n.ghost {}\n.a .b {\n  composes: used;\n}\n',
      'src/card.ts': used['src/card.ts'],
      'src/main.ts': 'import "./global.css";\n',
      'src/global.css':
        ':root {\n  --color-fg-base: #000;\n}\n.dark {\n  --color-fg-loud: red;\n}\n',
    });
    expect(await problemsIn(root, '.')).toStrictEqual([
      'src/broken.module.css:1:1 syntax',
      'src/card.module.css:2:10 tokens/color',
      'src/card.module.css:4:1 usage/unused-class',
      'src/card.module.css:5:1 usage/unused-class',
      'src/card.module.css:5:4 usage/unused-class',
      'src/card.module.css:6:3 invalid-composes',
      'src/global.css:5:3 tokens/declaration',
    ]);
  });

  it('holds the CSS to Baseline newly available', async () => {
    const root = await createProject({
      ...used,
      'src/card.module.css': '.used {\n  forced-color-adjust: none;\n}\n',
    });
    expect(await problemsIn(root, '.')).toStrictEqual([
      'src/card.module.css:2:3 baseline',
    ]);
  });

  it('counts the modules and the stylesheets, and names the restricted categories', async () => {
    const root = await createProject({
      ...used,
      'src/main.ts': 'import "./global.css";\n',
      'src/global.css':
        ':root {\n  --spacing: 0.25rem;\n  --color-fg-base: #000;\n  --gray: #111;\n}\n',
    });
    expect(await checkIn(root, '.')).toStrictEqual([
      {
        root,
        diagnostics: [],
        modules: 1,
        stylesheets: 1,
        tokens: ['color', 'spacing'],
      },
    ]);
  });
});

describe('disable comments for the usage rules', () => {
  const next = '/* css-modules-disable-next-line';
  const file = '/* css-modules-disable';

  it("silences usage/unused-class above the rule of the class's first occurrence", async () => {
    const root = await createProject({
      ...used,
      'src/card.module.css': [
        '.used {}',
        `${next} usage/unused-class -- the CMS adds these classes */`,
        '.cms,',
        '.cms-wide {}',
        '.used .ghost {}',
        `${next} usage/unused-class -- a later occurrence */`,
        '.ghost {}',
      ].join('\n'),
    });
    expect(await problemsIn(root, '.')).toStrictEqual([
      'src/card.module.css:5:7 usage/unused-class',
      'src/card.module.css:6:1 invalid-disable',
    ]);
  });

  it('silences usage/unused-class and usage/unused-module file-wide', async () => {
    const root = await createProject({
      ...used,
      'src/card.module.css': `${file} usage/unused-class -- the CMS adds these classes */\n.used {}\n.cms {}\n`,
      'src/print.module.css': `${file} usage/unused-module -- loaded by the print preview */\n.page {}\n`,
    });
    expect(await problemsIn(root, '.')).toStrictEqual([]);
  });

  it('leaves usage/unused-module to the file-wide form', async () => {
    const root = await createProject({
      ...used,
      'src/print.module.css': `${next} usage/unused-module -- loaded by the print preview */\n.page {}\n`,
    });
    expect(await checkIn(root, '.')).toMatchObject([
      {
        diagnostics: [
          { line: 1, column: 1, rule: 'usage/unused-module' },
          {
            line: 1,
            column: 1,
            rule: 'invalid-disable',
            message:
              'usage/unused-module can only be disabled file-wide: write css-modules-disable at the top of the file',
          },
        ],
      },
    ]);
  });

  it('silences usage/unanalyzable in the source from the module, counting every class used', async () => {
    const root = await createProject({
      'src/card.ts':
        'import styles from "./card.module.css";\nexport const card = (tone: string) => styles[tone];\n',
      'src/card.module.css': `${file} usage/unanalyzable -- the tone comes from the API */\n.loud {}\n.quiet {}\n`,
    });
    expect(await problemsIn(root, '.')).toStrictEqual([]);
  });

  it('counts a module an @value imports from as imported even when pure/value is disabled', async () => {
    const root = await createProject({
      ...used,
      'src/card.module.css': [
        `${next} pure/value -- shared with the legacy widget */`,
        "@value brand from './colors.module.css';",
        '.used {}',
      ].join('\n'),
      'src/colors.module.css': `${file} pure/value -- shared with the legacy widget */\n@value brand: red;\n`,
    });
    expect(await problemsIn(root, '.')).toStrictEqual([]);
  });
});
