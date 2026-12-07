import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import type { Problem } from '../grammar/tree';
import {
  exportsOf,
  generate,
  localeSetOf,
  pagesReadingSearch,
  readExports,
  REEXPORTS_ALL,
  scanRoutes,
  silentRoutes,
} from './write';

describe('exportsOf on a page', () => {
  const exportsParams = (source: string): boolean =>
    exportsOf(source, 'page.tsx').has('params');

  it('sees the spellings a person writes', () => {
    expect(exportsParams('export const params = z.object({});')).toBe(true);
    expect(exportsParams('export let params = z.object({});')).toBe(true);
    expect(exportsParams('const params = 1;\nexport { params };')).toBe(true);
    expect(
      exportsParams(
        'const declaration = 1;\nexport { declaration as params };',
      ),
    ).toBe(true);
  });

  it('sees a destructured export, which a lint autofix writes', () => {
    expect(exportsParams('export const { params } = locales;')).toBe(true);
    expect(exportsParams('export const { params, other } = locales;')).toBe(
      true,
    );
  });

  it('reads TSX with types, since that is what a route file is', () => {
    expect(
      exportsParams(
        [
          "import type { FC } from 'react';",
          'export const params: Schema<{ id: number }> = z.object({});',
          'const Page: FC<{ params: { id: number } }> = ({ params }) => <h1>{params.id}</h1>;',
          'export default Page;',
        ].join('\n'),
      ),
    ).toBe(true);
  });

  it('is not fooled by the word elsewhere', () => {
    expect(exportsParams('export default function Page({ params }) {}')).toBe(
      false,
    );
    expect(
      exportsParams('const params = 1; export const other = params;'),
    ).toBe(false);
    expect(exportsParams('export const paramsSchema = 1;')).toBe(false);
    // The words inside a string — a code sample on a docs page — are not
    // an export.
    expect(
      exportsParams(
        'export const EXAMPLE = `export const { params } = locales;`;',
      ),
    ).toBe(false);
    expect(exportsParams('// export const params = 1;')).toBe(false);
    expect(exportsParams('export type params = string;')).toBe(false);
  });

  it('declares nothing for a file that does not parse', () => {
    expect(exportsParams('export const params = ;')).toBe(false);
  });
});

describe('exportsOf', () => {
  it('lists the names a route.ts answers by, and nothing it only mentions', () => {
    expect([
      ...exportsOf(
        [
          'export async function GET() { return new Response(); }',
          'export const POST = () => new Response();',
          'const handler = () => new Response();',
          'export { handler as DELETE };',
          'export type PUT = string;',
          '// export function PATCH() {}',
        ].join('\n'),
        'route.ts',
      ),
    ]).toStrictEqual(['GET', 'POST', 'DELETE']);
  });

  it('names a default export default', () => {
    expect(
      exportsOf('export default function Page() {}', 'page.tsx').has('default'),
    ).toBe(true);
  });

  it('says that export * brings names it cannot list, rather than a default', () => {
    expect([
      ...exportsOf(
        [
          'export function GET() { return new Response(); }',
          "export * from './more';",
          "export * as helpers from './helpers';",
        ].join('\n'),
        'route.ts',
      ),
    ]).toStrictEqual(['GET', REEXPORTS_ALL, 'helpers']);
  });

  it('reads a .ts module as TypeScript, where an angle-bracket assertion is no JSX', () => {
    const source = 'const set = 1;\nexport const locales = <number>set;';
    expect([...exportsOf(source, 'i18n.ts')]).toStrictEqual(['locales']);
    expect([...exportsOf(source, 'page.tsx')]).toStrictEqual([]);
  });
});

// search は @k8ordo/state の urlReader で読むので、アプリの依存が要る
const generateWith = async (
  dependencies: Record<string, string>,
): Promise<{ problems: readonly Problem[]; register: string | null }> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-search-'));
  try {
    const routesDir = path.join(root, 'src/routes');
    await mkdir(path.join(routesDir, 'products'), { recursive: true });
    await writeFile(
      path.join(root, 'package.json'),
      JSON.stringify({ dependencies }),
    );
    await writeFile(
      path.join(routesDir, 'products/page.tsx'),
      'export const search = listState.url;\nexport default function Page() { return null; }\n',
    );
    const outDir = path.join(root, '.k8ordo');
    const { problems } = await generate({
      root,
      routesDir,
      outDir,
      mode: 'server',
    });
    return {
      problems,
      register:
        problems.length > 0
          ? null
          : await readFile(path.join(outDir, 'register.gen.ts'), 'utf8'),
    };
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

describe('generate, for a page that exports search', () => {
  it('refuses it by name in an application that does not depend on @k8ordo/state', async () => {
    const { problems } = await generateWith({ '@k8ordo/framework': '*' });
    expect(problems).toStrictEqual([
      {
        path: 'products/page.tsx',
        message:
          'exports search, which is read through @k8ordo/state — add it to the application’s dependencies',
      },
    ]);
  });

  it('accepts it once the application depends on @k8ordo/state', async () => {
    const { problems } = await generateWith({
      '@k8ordo/framework': '*',
      '@k8ordo/state': '*',
    });
    expect(problems).toStrictEqual([]);
  });
});

describe('generate, for an application that depends on @k8ordo/state', () => {
  it('registers nothing with it, since its links take the URL the router built', async () => {
    const { register } = await generateWith({
      '@k8ordo/framework': '*',
      '@k8ordo/state': '*',
    });
    expect(register).toContain(
      "declare module '@k8ordo/framework/generated' {",
    );
    expect(register).not.toContain('@k8ordo/state');
  });
});

describe('silentRoutes', () => {
  it('names a route.ts that exports no method, which would answer only 405', () => {
    expect(
      silentRoutes(
        new Map([
          ['feed.xml/route.ts', new Set(['GET'])],
          ['api/route.ts', new Set(['params', 'handler'])],
          ['page.tsx', new Set(['default'])],
        ]),
      ),
    ).toStrictEqual([
      {
        path: 'api/route.ts',
        message:
          'exports none of GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS — a route.ts answers the methods it exports',
      },
    ]);
  });
});

describe('pagesReadingSearch', () => {
  it('names the pages that export search, and nothing else that does', () => {
    expect([
      ...pagesReadingSearch(
        new Map([
          ['products/page.tsx', new Set(['default', 'search'])],
          ['page.tsx', new Set(['default'])],
          ['products/layout.tsx', new Set(['default', 'search'])],
        ]),
      ),
    ]).toStrictEqual(['products/page.tsx']);
  });
});

// fallback.tsx は static でだけ表に載る。server のビルドには何も入らない
const generatedTableIn = async (mode: 'static' | 'server'): Promise<string> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-fallback-'));
  try {
    const routesDir = path.join(root, 'src/routes');
    await mkdir(path.join(routesDir, 'posts/[id]'), { recursive: true });
    await writeFile(path.join(root, 'package.json'), '{}');
    await writeFile(
      path.join(routesDir, 'page.tsx'),
      'export default function Page() { return null; }\n',
    );
    await writeFile(
      path.join(routesDir, 'posts/[id]/page.tsx'),
      'export default function Page() { return null; }\n',
    );
    await writeFile(
      path.join(routesDir, 'posts/[id]/fallback.tsx'),
      'export default function Shell() { return null; }\n',
    );
    const outDir = path.join(root, '.k8ordo');
    const { problems } = await generate({ root, routesDir, outDir, mode });
    expect(problems).toStrictEqual([]);
    return await readFile(path.join(outDir, 'routes.gen.ts'), 'utf8');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

describe('generate, for a page with a fallback.tsx', () => {
  it('writes its shell into the table under a build into files', async () => {
    const source = await generatedTableIn('static');
    expect(source).toContain(
      "const posts_id_fallback = () => import('../src/routes/posts/[id]/fallback');",
    );
    expect(source).toContain("  '/posts/:id': {");
  });

  it('writes no shell, and imports nothing of it, under a running server', async () => {
    const source = await generatedTableIn('server');
    expect(source).toContain('export const fallbacks = {} as const;');
    expect(source).not.toContain('posts/[id]/fallback');
  });
});

type App = {
  /** The text of src/i18n.ts, or no such file. */
  readonly i18n?: string;
  /** Whether package.json lists @k8ordo/i18n. */
  readonly depends?: boolean;
  /** Whether @k8ordo/i18n resolves from the root. */
  readonly installed?: boolean;
  /** The text of src/env.ts, or no such file. */
  readonly env?: string;
};

// アプリを一時ディレクトリに作る。routes/ にはページを 1 枚だけ置く
const inApp = async <T>(
  { i18n, depends = true, installed = true, env }: App,
  run: (root: string) => Promise<T>,
): Promise<T> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-locales-'));
  try {
    await mkdir(path.join(root, 'src/routes'), { recursive: true });
    await writeFile(
      path.join(root, 'package.json'),
      JSON.stringify(depends ? { dependencies: { '@k8ordo/i18n': '*' } } : {}),
    );
    await writeFile(
      path.join(root, 'src/routes/page.tsx'),
      'export default function Page() { return null; }\n',
    );
    if (installed) {
      const dir = path.join(root, 'node_modules/@k8ordo/i18n');
      await mkdir(dir, { recursive: true });
      await writeFile(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: '@k8ordo/i18n' }),
      );
    }
    if (i18n !== undefined) {
      await writeFile(path.join(root, 'src/i18n.ts'), i18n);
    }
    if (env !== undefined) {
      await writeFile(path.join(root, 'src/env.ts'), env);
    }
    return await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

// 見つけた src/i18n.ts は root からの相対で返す
const localeSetIn = (
  app: App,
): Promise<{ module: string; exportsLocales: boolean } | null> =>
  inApp(app, async (root) => {
    const found = await localeSetOf(root);
    return found === null
      ? null
      : { ...found, module: path.relative(root, found.module) };
  });

const exporting = (exportsLocales: boolean) => ({
  module: 'src/i18n.ts',
  exportsLocales,
});

const DEFINED = [
  "import { defineLocales } from '@k8ordo/i18n';",
  "export const locales = defineLocales({ locales: { en: { timeZone: 'UTC', dir: 'ltr' } } });",
].join('\n');

describe('localeSetOf', () => {
  it('finds the locale set src/i18n.ts exports', async () => {
    expect(await localeSetIn({ i18n: DEFINED })).toStrictEqual(exporting(true));
  });

  it('finds a locale set the module re-exports by name', async () => {
    expect(
      await localeSetIn({ i18n: "export { locales } from './locales';" }),
    ).toStrictEqual(exporting(true));
    expect(
      await localeSetIn({
        i18n: "import { set } from './locales';\nexport { set as locales };",
      }),
    ).toStrictEqual(exporting(true));
  });

  it('finds nothing without src/i18n.ts', async () => {
    expect(await localeSetIn({})).toBeNull();
  });

  it('sees src/i18n.ts without a locales export', async () => {
    expect(
      await localeSetIn({
        i18n: [
          "import { defineLocales } from '@k8ordo/i18n';",
          "const locales = defineLocales({ locales: { en: { timeZone: 'UTC', dir: 'ltr' } } });",
          'export const { getLocale } = locales;',
        ].join('\n'),
      }),
    ).toStrictEqual(exporting(false));
    // `export *` brings another module's names, which this one cannot list.
    expect(
      await localeSetIn({ i18n: "export * from './locales';" }),
    ).toStrictEqual(exporting(false));
  });

  it('does not count a type-only export, which has no value to take the type of', async () => {
    expect(
      await localeSetIn({ i18n: "export type { locales } from './locales';" }),
    ).toStrictEqual(exporting(false));
    expect(
      await localeSetIn({ i18n: "export type locales = 'en' | 'ja';" }),
    ).toStrictEqual(exporting(false));
  });

  it('finds nothing when @k8ordo/i18n does not resolve from the root', async () => {
    expect(await localeSetIn({ i18n: DEFINED, installed: false })).toBeNull();
  });

  // @k8ordo/ui の peer として hoist されると、依存に挙げていなくても解決できる
  it('finds nothing when the application resolves @k8ordo/i18n without depending on it', async () => {
    expect(await localeSetIn({ i18n: DEFINED, depends: false })).toBeNull();
  });
});

const generatedIn = (
  app: App,
): Promise<{ register: string; warnings: readonly string[] }> =>
  inApp(app, async (root) => {
    const outDir = path.join(root, '.k8ordo');
    const { problems, warnings } = await generate({
      root,
      routesDir: path.join(root, 'src/routes'),
      outDir,
      mode: 'static',
    });
    expect(problems).toStrictEqual([]);
    return {
      register: await readFile(path.join(outDir, 'register.gen.ts'), 'utf8'),
      warnings,
    };
  });

describe('generate, for an application with a locale set', () => {
  it('registers it with @k8ordo/i18n, imported without an extension as the table imports routes', async () => {
    const { register, warnings } = await generatedIn({ i18n: DEFINED });
    expect(register).toContain("import type { locales } from '../src/i18n';");
    expect(register).toContain("declare module '@k8ordo/i18n' {");
    expect(register).toContain('locale: LocaleOf<typeof locales>;');
    expect(warnings).toStrictEqual([]);
  });

  it('registers nothing with @k8ordo/i18n when there is no set to read', async () => {
    const generated = await Promise.all(
      [
        {},
        { i18n: DEFINED, installed: false },
        { i18n: DEFINED, depends: false },
      ].map((app) => generatedIn(app)),
    );
    for (const { register, warnings } of generated) {
      expect(register).not.toContain('@k8ordo/i18n');
      expect(warnings).toStrictEqual([]);
    }
  });

  it('warns when src/i18n.ts is there without a locales export, naming the export every message fails for', async () => {
    const { register, warnings } = await generatedIn({
      i18n: "export * from './locales';",
    });
    expect(register).not.toContain('@k8ordo/i18n');
    expect(warnings).toStrictEqual([
      "src/i18n.ts does not export `locales` by name (`export *` and a type-only export do not count), so @k8ordo/i18n's Register is not generated and no text() call compiles — export the locale set from it as `locales`",
    ]);
  });
});

describe('generate, for an application declaring its environment', () => {
  const DECLARATIONS = [
    "import { field } from '@k8ordo/field';",
    'export const server = field.object({ DATABASE_URL: field.url() });',
    'export const client = field.object({ VITE_PAGE_SIZE: field.integer() });',
  ].join('\n');

  it('types env by the server declaration and import.meta.env by the client declaration, imported without an extension', async () => {
    const { register, warnings } = await generatedIn({ env: DECLARATIONS });
    expect(register.split('\n')[0]).toBe(
      '// Generated by @k8ordo/framework from routes/ and src/env.ts. Do not edit.',
    );
    expect(register).toContain(
      "import type { client, server } from '../src/env';",
    );
    expect(register).toContain('env: Produced<typeof server>;');
    expect(register).toContain(
      'interface ImportMetaEnv extends Readonly<Produced<typeof client>> {}',
    );
    expect(register).toContain('strictImportMetaEnv: unknown;');
    expect(warnings).toStrictEqual([]);
  });

  it('holds import.meta.env to what src/env.ts declares even when it declares only the server', async () => {
    const { register } = await generatedIn({
      env: 'export { server } from "./declarations";',
    });
    expect(register).toContain("import type { server } from '../src/env';");
    expect(register).toContain('env: Produced<typeof server>;');
    expect(register).not.toContain('interface ImportMetaEnv');
    expect(register).toContain('strictImportMetaEnv: unknown;');
  });

  it('registers nothing with @k8ordo/framework/env when src/env.ts declares only the public variables', async () => {
    const { register } = await generatedIn({
      env: 'export const client = declaration;',
    });
    expect(register).toContain("import type { client } from '../src/env';");
    expect(register).not.toContain("declare module '@k8ordo/framework/env'");
  });

  it('says nothing of the environment without src/env.ts', async () => {
    const { register, warnings } = await generatedIn({});
    expect(register).not.toContain('src/env');
    expect(register).not.toContain('strictImportMetaEnv');
    expect(warnings).toStrictEqual([]);
  });

  it('warns when src/env.ts exports neither declaration by name, rather than reading nothing of it', async () => {
    const { register, warnings } = await generatedIn({
      env: "export * from './declarations';\nexport type server = never;",
    });
    expect(register).not.toContain('src/env');
    expect(warnings).toStrictEqual([
      'src/env.ts exports neither server nor client by name (`export *` and a type-only export do not count), so nothing in it is read — export the declarations as server and client',
    ]);
  });
});

describe('reading the application', () => {
  it('refuses a missing routes directory by name, rather than building an empty site', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-no-routes-'));
    try {
      const routesDir = path.join(root, 'src/routes');
      await expect(scanRoutes(routesDir)).rejects.toThrow(
        `framework: the route files live in src/routes/, and ${routesDir} does not exist`,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('throws on a route file it cannot read, rather than taking it for one that exports nothing', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-unread-'));
    try {
      await expect(readExports(root, ['page.tsx'])).rejects.toThrow(/ENOENT/u);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('refuses a package.json that is not JSON, rather than taking it for one that lists nothing', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-broken-manifest-'));
    try {
      await mkdir(path.join(root, 'src/routes'), { recursive: true });
      await writeFile(path.join(root, 'package.json'), '{ "dependencies": ');
      await writeFile(
        path.join(root, 'src/routes/page.tsx'),
        'export default function Page() { return null; }\n',
      );
      await expect(
        generate({
          root,
          routesDir: path.join(root, 'src/routes'),
          outDir: path.join(root, '.k8ordo'),
          mode: 'server',
        }),
      ).rejects.toThrow(
        `framework: ${path.join(root, 'package.json')} is not JSON, so which packages the application depends on cannot be read`,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
