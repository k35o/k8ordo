import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vite-plus/test';

const tsc = path.join(
  path.dirname(
    createRequire(import.meta.url).resolve('typescript/package.json'),
  ),
  'bin/tsc',
);
const routerIndex = fileURLToPath(new URL('index.ts', import.meta.url));

// 型の検査が何と言うかは、型の等しさでは確かめられない。表に無いパターンを
// 渡したアプリを tsc にかけ、エラー文に何が並ぶかを見る
/** What `tsc` reports about the application's own file. */
const diagnosticsOf = async (source: string): Promise<string> => {
  const dir = await mkdtemp(path.join(tmpdir(), 'router-register-'));
  try {
    await writeFile(path.join(dir, 'app.ts'), source);
    await writeFile(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'esnext',
          module: 'esnext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: [],
          paths: { '@k8ordo/router': [routerIndex] },
        },
        files: ['app.ts'],
      }),
    );
    // 型エラーがあると tsc は 0 以外で終わる。見たいのはその出力
    const stdout = await new Promise<string>((resolve) => {
      execFile(
        process.execPath,
        [tsc, '-p', dir, '--pretty', 'false'],
        (_error, output) => {
          resolve(output);
        },
      );
    });
    // ルーターのソースが読む import.meta.env の型はここに無い。アプリの行だけ見る
    return stdout
      .split('\n')
      .filter((line) => line.includes('app.ts('))
      .map((line) => line.slice(line.indexOf('app.ts(')))
      .join('\n');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

describe('a pattern the registered table does not have', () => {
  it('is reported against the patterns the table has', async () => {
    const output = await diagnosticsOf(`
import { defineRoutes, href, matchPath } from '@k8ordo/router';

const Page = () => null;
const routes = defineRoutes({
  '/': { layout: Page, children: { '/': Page, '/members': Page, '/posts/:id': Page } },
});

declare module '@k8ordo/router' {
  interface Register { routes: typeof routes }
}

href('/membrs');
matchPath('/membrs/*', '/');
`);
    const union = `'"/" | "/members" | "/posts/:id"'`;
    expect(output).toContain(
      `Argument of type '"/membrs"' is not assignable to parameter of type ${union}`,
    );
    expect(output).toContain(
      `Argument of type '"/membrs/*"' is not assignable to parameter of type 'MatchablePattern'`,
    );
  }, 60_000);
});

describe('a rest param in the registered table', () => {
  it('reaches matchPath as an array, and a link takes one', async () => {
    const output = await diagnosticsOf(`
import { defineRoutes, href, matchPath } from '@k8ordo/router';

const Page = () => null;
const routes = defineRoutes({ '/files': Page, '/files/:path+': Page });

declare module '@k8ordo/router' {
  interface Register { routes: typeof routes }
}

const segments: readonly string[] = ['a', 'b'];
href('/files/:path+', { path: segments });
href('/files/:path+', { path: ['a', 1] });
export const matched: readonly string[] | undefined = matchPath('/files/:path+', '/files/a')?.path;

href('/files/:path+', { path: 'a/b' });
`);
    expect(output).toBe(
      `app.ts(16,25): error TS2322: Type 'string' is not assignable to type 'readonly ParamValue[]'.`,
    );
  }, 60_000);
});

const UNREGISTERED =
  '"@k8ordo/router: no route table is registered; declare Register.routes, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig"';
const NOT_LITERAL =
  '"@k8ordo/router: Register.routes is not a literal table; register typeof the table defineRoutes returned"';

describe('an application that registers no table', () => {
  it('is told why wherever it names a pattern', async () => {
    const output = await diagnosticsOf(`
import { href, matchPath, useMatch, useParams } from '@k8ordo/router';

href('/about');
matchPath('/about', '/about');
useMatch('/docs/*');
useParams('/about');
`);
    expect(output.split('\n')).toStrictEqual([
      `app.ts(4,6): error TS2345: Argument of type '"/about"' is not assignable to parameter of type '${UNREGISTERED}'.`,
      `app.ts(5,11): error TS2345: Argument of type '"/about"' is not assignable to parameter of type '${UNREGISTERED}'.`,
      `app.ts(6,10): error TS2345: Argument of type '"/docs/*"' is not assignable to parameter of type '${UNREGISTERED}'.`,
      `app.ts(7,11): error TS2345: Argument of type '"/about"' is not assignable to parameter of type '${UNREGISTERED}'.`,
    ]);
  }, 60_000);
});

describe('a registered table that is not literal', () => {
  it('is refused, the widest table included', async () => {
    const output = await diagnosticsOf(`
import { href } from '@k8ordo/router';
import type { Routes } from '@k8ordo/router';

declare module '@k8ordo/router' {
  interface Register { routes: Routes }
}

href('/about');
`);
    expect(output).toBe(
      `app.ts(9,6): error TS2345: Argument of type '"/about"' is not assignable to parameter of type '${NOT_LITERAL}'.`,
    );
  }, 60_000);

  it('is refused when one branch of it is not literal', async () => {
    const output = await diagnosticsOf(`
import { defineRoutes, href } from '@k8ordo/router';
import type { RouteNode } from '@k8ordo/router';

const Page = () => null;
const docs: Record<\`/\${string}\`, RouteNode> = {};
const routes = defineRoutes({ '/': Page, '/docs': { children: docs } });

declare module '@k8ordo/router' {
  interface Register { routes: typeof routes }
}

href('/');
`);
    expect(output).toBe(
      `app.ts(13,6): error TS2345: Argument of type '"/"' is not assignable to parameter of type '${NOT_LITERAL}'.`,
    );
  }, 60_000);
});
