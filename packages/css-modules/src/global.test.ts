import path from 'node:path';

import postcss from 'postcss';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { checkGlobalCss } from './check.ts';
import { globalCssFrom, loadGlobalCss } from './global.ts';
import type { GlobalCss } from './global.ts';
import { SetupError } from './setup-error.ts';
import {
  createFiles,
  GLOBAL,
  globalCssOf,
  NO_BASELINE,
  removeCreated,
} from './testing.ts';

afterEach(removeCreated);

/** The value of each token. */
function values(globalCss: GlobalCss): Record<string, string> {
  return Object.fromEntries(
    [...globalCss.tokens.values()].map(({ name, value }) => [name, value]),
  );
}

describe('globalCssFrom: what declares a token', () => {
  it('takes custom properties at :root, also inside @layer, and @property', () => {
    const globalCss = globalCssOf(`
      :root { --color-fg-base: #000; --gray-900: #111; }
      @layer tokens { :root { --spacing: 0.25rem; } }
      @layer a { @layer b { :ROOT { --radius-md: 0.5rem; } } }
      @property --duration-fast { syntax: "<time>"; inherits: true; initial-value: 150ms; }
    `);
    expect(
      [...globalCss.tokens.values()].map(({ name, category }) => [
        name,
        category,
      ]),
    ).toStrictEqual([
      ['--color-fg-base', 'color'],
      ['--gray-900', null],
      ['--spacing', 'spacing'],
      ['--radius-md', 'radius'],
      ['--duration-fast', 'duration'],
    ]);
  });

  it('takes a rule for :root and :host like one for :root, as Tailwind compiles a theme', () => {
    const globalCss = globalCssOf(`
      :root, :host { --color-a: #000; }
      @layer theme { :HOST, :Root { --color-b: #000; } }
      :root, :root, :host { --color-c: #000; }
    `);
    expect([...globalCss.tokens.keys()]).toStrictEqual([
      '--color-a',
      '--color-b',
      '--color-c',
    ]);
  });

  it('does not take declarations in modes', () => {
    const globalCss = globalCssOf(`
      .dark { --color-a: #000; }
      [data-theme="dark"] { --color-b: #000; }
      :root:where(:not(.dark)) { --color-c: #000; }
      html { --color-d: #000; }
      :root, .theme { --color-e: #000; }
      :host { --color-j: #000; }
      :where(:root), :host { --color-k: #000; }
      @media (prefers-contrast: more) { :root { --color-f: #000; } }
      @supports (color: oklch(0 0 0)) { :root { --color-g: #000; } }
      :root { .dark & { --color-h: #000; } }
      @media print { @property --color-i { syntax: "*"; inherits: true; } }
    `);
    expect(globalCss.tokens.size).toBe(0);
  });

  it('takes nothing from at-rules css-tree does not know', () => {
    const globalCss = globalCssOf(`
      @theme { --color-a: #000; }
      @layer theme { @theme default { --color-b: #000; } }
      @utility card { --color-c: #000; }
      @theme { @property --color-d { syntax: "*"; inherits: true; } }
    `);
    expect(globalCss.tokens.size).toBe(0);
  });

  it('takes nothing from a file imported under a condition', () => {
    expect(
      globalCssOf(':root { --color-fg-base: #000; }', { conditional: true })
        .tokens.size,
    ).toBe(0);
  });

  it('names the declaration a value comes from', () => {
    const globalCss = globalCssOf(':root {\n  --color-fg-base: #000;\n}');
    const token = globalCss.tokens.get('--color-fg-base');
    expect(token?.file).toBe(GLOBAL);
    expect(token?.node.source?.start).toMatchObject({ line: 2, column: 3 });
  });
});

describe('globalCssFrom: values', () => {
  it("replaces each var() of another token with that token's value", () => {
    const globalCss = globalCssOf(`
      :root {
        --breakpoint-md: var(--width);
        --width: var(--rem);
        --rem: 48rem;
        --color-fg-base: light-dark(var(--gray-900), var(--white));
        --gray-900: #111;
        --white: oklch(1 0 0);
      }
    `);
    expect(values(globalCss)).toMatchObject({
      '--breakpoint-md': '48rem',
      '--color-fg-base': 'light-dark(#111, oklch(1 0 0))',
    });
  });

  it('leaves a var() it cannot replace as written', () => {
    const globalCss = globalCssOf(`
      :root {
        --color-a: var(--elsewhere, red);
        --color-b: var(--color-c);
        --color-c: var(--color-b);
        --color-d: var(--color-b);
      }
    `);
    expect(values(globalCss)).toStrictEqual({
      '--color-a': 'var(--elsewhere, red)',
      '--color-b': 'var(--color-c)',
      '--color-c': 'var(--color-b)',
      '--color-d': 'var(--color-b)',
    });
  });

  it('replaces tokens in the fallback of a var() it cannot replace', () => {
    const globalCss = globalCssOf(
      ':root { --color-a: var(--theme, var(--gray-900)); --gray-900: #111; }',
    );
    expect(values(globalCss)).toMatchObject({
      '--color-a': 'var(--theme, #111)',
    });
  });

  it("takes the last declaration at :root, and @property's initial value only without one", () => {
    const globalCss = globalCssOf(`
      @property --spacing { syntax: "<length>"; inherits: true; initial-value: 4px; }
      @property --radius-md { syntax: "<length>"; inherits: true; initial-value: 8px; }
      :root { --spacing: 0.25rem; }
      :root { --spacing: 0.5rem; }
      .dark { --spacing: 1rem; }
    `);
    expect(values(globalCss)).toStrictEqual({
      '--spacing': '0.5rem',
      '--radius-md': '8px',
    });
  });
});

describe('checkGlobalCss', () => {
  const tokens =
    ':root { --color-fg-base: #000; --gray-900: #111; --font-size-lg: 1.125rem; }';

  it('reports a mode that declares a name :root does not', () => {
    const globalCss = globalCssOf(`${tokens}
.dark {
  --color-fg-base: #fff;
  --color-fg-loud: red;
}
@media (prefers-contrast: more) { @property --gray-950 { syntax: "*"; inherits: true; } }`);
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toStrictEqual([
      {
        file: GLOBAL,
        line: 4,
        column: 3,
        endLine: 4,
        endColumn: 18,
        rule: 'tokens/declaration',
        message:
          '--color-fg-loud is not declared at :root; a mode can only override a token, so declare the token in a :root rule',
      },
      expect.objectContaining({
        line: 6,
        column: 45,
        rule: 'tokens/declaration',
      }),
    ]);
  });

  it('reports every declaration of a file imported under a condition', () => {
    const root = postcss.parse(
      ':root { --color-fg-base: #fff; --color-new: red; }',
      {
        from: '/project/src/contrast.css',
      },
    );
    const globalCss = globalCssFrom([
      {
        file: GLOBAL,
        root: postcss.parse(tokens, { from: GLOBAL }),
        checked: true,
        conditional: false,
      },
      {
        file: '/project/src/contrast.css',
        root,
        checked: true,
        conditional: true,
      },
    ]);
    expect(
      checkGlobalCss(globalCss, NO_BASELINE).map(({ message }) => message),
    ).toStrictEqual([
      '--color-new is not declared at :root; a mode can only override a token, so declare the token in a :root rule',
    ]);
  });

  // The global CSS builds the tokens out of its internal names; it uses them freely.
  it('holds the base styles to the tokens and lets them use internal names anywhere', () => {
    const globalCss = globalCssOf(
      `${tokens}\nbody { color: #000; font-size: var(--font-size-lg); background-color: var(--gray-900); border: 1px solid var(--gray-900); width: var(--gray-900); }`,
    );
    expect(
      checkGlobalCss(globalCss, NO_BASELINE).map(
        ({ rule, message }) => `${rule}: ${message}`,
      ),
    ).toStrictEqual([
      'tokens/color: #000 is a raw value for color; use a --color-* token',
    ]);
  });

  it('leaves the values of custom properties free and reports misspelt tokens in them', () => {
    const globalCss = globalCssOf(
      ':root { --color-fg-base: #000; --color-bg: var(--color-fg-bsae); }',
    );
    expect(
      checkGlobalCss(globalCss, NO_BASELINE).map(({ message }) => message),
    ).toStrictEqual([
      '--color-fg-bsae is not defined in the global CSS; did you mean --color-fg-base?',
    ]);
  });

  it('honours disable comments', () => {
    const globalCss = globalCssOf(
      `${tokens}\n.dark {\n  /* css-modules-disable-next-line tokens/declaration -- set by the theme script */\n  --color-fg-flash: red;\n}`,
    );
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toStrictEqual([]);
  });

  it('honours file-wide disable comments', () => {
    const globalCss = globalCssOf(
      `/* css-modules-disable tokens/declaration -- the theme script sets these */\n${tokens}\n.dark { --color-fg-flash: red; }\n.contrast { --color-fg-loud: red; }`,
    );
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toStrictEqual([]);
  });

  it('reports a disable comment that silences nothing', () => {
    const globalCss = globalCssOf(
      `${tokens}\n.dark {\n  /* css-modules-disable-next-line tokens/declaration -- set by the theme script */\n  --color-fg-base: #fff;\n}`,
    );
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toMatchObject([
      {
        line: 3,
        rule: 'invalid-disable',
        message:
          'tokens/declaration is disabled, but nothing on the next line reports it',
      },
    ]);
  });

  it('skips at-rules css-tree does not know, and what is in them', () => {
    const globalCss = globalCssOf(`${tokens}
@theme { --color-brand: #f00; }
@utility card { color: #000; }
@custom-variant dark (&:where(.dark, .dark *));
@source "../lib";
@plugin "./plugin.js";
@config "./tailwind.config.js";
@reference "./theme.css";
@tailwind utilities;
.card { @variant dark { color: #000; } }
body { color: #000; }`);
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toMatchObject([
      {
        line: 11,
        message: '#000 is a raw value for color; use a --color-* token',
      },
    ]);
  });

  it("leaves a package's stylesheets alone", () => {
    const globalCss = globalCssOf(
      `${tokens}\n.dark { --color-new: red; }\nbody { color: #000; }`,
      {
        checked: false,
      },
    );
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toStrictEqual([]);
  });
});

/** A file of the fixture, named relative to the cwd. */
type Rel = (name: string) => string;

describe('loadGlobalCss', () => {
  async function fixture(files: Record<string, string>, entries: string[]) {
    const cwd = await createFiles(files);
    const load = () =>
      loadGlobalCss(
        entries.map((entry) => path.join(cwd, entry)),
        cwd,
      );
    return { cwd, load };
  }

  const designSystem = {
    'node_modules/ds/package.json': JSON.stringify({
      name: 'ds',
      exports: {
        './design-system.css': {
          style: './css/index.css',
          default: './css/index.js',
        },
      },
    }),
    'node_modules/ds/css/index.css':
      '@import "./tokens.css" layer(tokens);\n.ds { color: red; }',
    'node_modules/ds/css/index.js': '',
    'node_modules/ds/css/tokens.css': ':root { --color-fg-base: #000; }',
  };

  it('reads the listed stylesheets after their imports, packages by their exports', async () => {
    const { cwd, load } = await fixture(
      {
        ...designSystem,
        'src/app.css': '@import "./theme.css";\n:root { --color-brand: #f00; }',
        'src/theme.css': '.dark { --color-fg-base: #fff; }',
      },
      ['node_modules/ds/css/index.css', 'src/app.css'],
    );
    const globalCss = await load();
    expect(
      globalCss.files.map(({ file, checked }) => [
        path.relative(cwd, file),
        checked,
      ]),
    ).toStrictEqual([
      ['node_modules/ds/css/tokens.css', false],
      ['node_modules/ds/css/index.css', false],
      ['src/theme.css', true],
      ['src/app.css', true],
    ]);
    expect([...globalCss.tokens.keys()]).toStrictEqual([
      '--color-fg-base',
      '--color-brand',
    ]);
  });

  it('treats a file imported under media or supports conditions as a mode', async () => {
    const { load } = await fixture(
      {
        'global.css':
          '@import "./contrast.css" (prefers-contrast: more);\n@import "./grid.css" supports(display: grid);\n@import "./tokens.css" layer(tokens);',
        'contrast.css': ':root { --color-a: #000; }',
        'grid.css': ':root { --color-b: #000; }',
        'tokens.css': ':root { --color-c: #000; }',
      },
      ['./global.css'],
    );
    const globalCss = await load();
    expect(globalCss.files.map(({ conditional }) => conditional)).toStrictEqual(
      [true, true, false, false],
    );
    expect([...globalCss.tokens.keys()]).toStrictEqual(['--color-c']);
  });

  it('reads a stylesheet imported twice once', async () => {
    const { load } = await fixture(
      {
        'a.css': '@import "./shared.css";',
        'b.css': '@import "./shared.css";',
        'shared.css': ':root { --color-a: #000; }',
      },
      ['./a.css', './b.css'],
    );
    expect((await load()).files).toHaveLength(3);
  });

  it.each([
    ['first', ['./contrast.css', './tokens-entry.css']],
    ['last', ['./tokens-entry.css', './contrast.css']],
  ])(
    'counts a stylesheet imported both under a condition and without one as unconditional, listed %s',
    async (_order, globalCss) => {
      const { load } = await fixture(
        {
          'contrast.css': '@import "./tokens.css" (prefers-contrast: more);',
          'tokens-entry.css': '@import "./tokens.css";',
          'tokens.css': '@import "./palette.css";\n:root { --color-a: #000; }',
          'palette.css': ':root { --gray-900: #111; }',
        },
        globalCss,
      );
      expect([...(await load()).tokens.keys()].toSorted()).toStrictEqual([
        '--color-a',
        '--gray-900',
      ]);
    },
  );

  it('resolves an import without ./ next to the stylesheet first, as CSS does', async () => {
    const { load } = await fixture(
      {
        'global.css': '@import "base.css";',
        'base.css': ':root { --color-a: #000; }',
      },
      ['./global.css'],
    );
    expect([...(await load()).tokens.keys()]).toStrictEqual(['--color-a']);
  });

  it.each([
    [
      'an import it cannot resolve',
      { 'a.css': '@import "./missing.css";' },
      ['./a.css'],
      (rel: Rel) => `${rel('a.css')}:1:1: cannot resolve "./missing.css"`,
    ],
    [
      'stylesheets that import each other',
      { 'a.css': '@import "./b.css";', 'b.css': '@import "./a.css";' },
      ['./a.css'],
      (rel: Rel) =>
        `${rel('a.css')} → ${rel('b.css')} → ${rel('a.css')} import each other`,
    ],
    [
      'a stylesheet it cannot parse',
      { 'a.css': ':root { --color-a: #000;' },
      ['./a.css'],
      (rel: Rel) => `${rel('a.css')}:1:1: Unclosed block`,
    ],
    [
      'an import it cannot read',
      { 'a.css': '@import ./b.css;' },
      ['./a.css'],
      (rel: Rel) => `${rel('a.css')}:1:1: cannot read @import ./b.css`,
    ],
  ])(
    'refuses %s, naming files relative to the cwd',
    async (_name, files, globalCss, message) => {
      const { cwd, load } = await fixture(files, globalCss);
      const rel = (name: string) =>
        path.relative(process.cwd(), path.join(cwd, name));
      await expect(load()).rejects.toThrow(new SetupError(message(rel)));
    },
  );

  it('reads an @import whose prelude carries functions it does not know', async () => {
    const { load } = await fixture(
      {
        'global.css':
          '@import "./base.css" layer(base) source(none);\n@import "./theme.css" theme(static) prefix(tw);',
        'base.css': ':root { --color-a: #000; }',
        'theme.css': ':root { --color-b: #000; }',
      },
      ['./global.css'],
    );
    const globalCss = await load();
    expect([...globalCss.tokens.keys()]).toStrictEqual([
      '--color-a',
      '--color-b',
    ]);
  });

  it.each([
    ['important', false],
    ['layer(base) important', false],
    ['screen', true],
    ['print', true],
    ['not print', true],
    ['(width >= 40rem)', true],
    ['screen and (width >= 40rem)', true],
    ['important, print', true],
    ['supports(display: grid)', true],
    ['layer(base) supports(display: grid) print', true],
  ])(
    'reads an @import followed by %s as conditional: %s',
    async (prelude, conditional) => {
      const { load } = await fixture(
        {
          'global.css': `@import "./base.css" ${prelude};`,
          'base.css': ':root { --color-a: #000; }',
        },
        ['./global.css'],
      );
      const globalCss = await load();
      expect(globalCss.files[0]?.conditional).toBe(conditional);
      expect(globalCss.tokens.has('--color-a')).toBe(!conditional);
    },
  );

  it('reads Tailwind\'s entry through @import "tailwindcss", skipping its at-rules', async () => {
    const { load } = await fixture(
      {
        // The shape of tailwindcss 4's index.css.
        'node_modules/tailwindcss/package.json': JSON.stringify({
          name: 'tailwindcss',
          exports: { '.': { style: './index.css', import: './dist/lib.mjs' } },
        }),
        'node_modules/tailwindcss/index.css':
          '@layer theme, base, components, utilities;\n@layer theme {\n  @theme default { --color-red-500: red; }\n}\n@layer base { html { color: red; } }\n@layer utilities {\n  @tailwind utilities;\n}',
        'src/globals.css':
          '@import "tailwindcss" source("../src");\n@theme { --color-x: red; }\n@utility card { padding: 13px; }\n@custom-variant dark (&:where(.dark, .dark *));\n:root { --spacing: 0.25rem; }',
      },
      ['./src/globals.css'],
    );
    const globalCss = await load();
    expect([...globalCss.tokens.keys()]).toStrictEqual(['--spacing']);
    expect(checkGlobalCss(globalCss, NO_BASELINE)).toStrictEqual([]);
  });
});
