import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vite-plus/test';

import { typeDiagnostics } from '../fixtures/diagnostics';

const routeFiles = JSON.stringify(
  fileURLToPath(
    new URL(
      '../../framework-engine/src/runtime/route-files.ts',
      import.meta.url,
    ),
  ),
);

const registered = `
import type { RouteComponent, Routes } from '@k8ordo/router';
import type { RedirectFrom, RedirectTarget } from ${routeFiles};

declare const routes: Routes<{
  '/products': RouteComponent;
  '/:locale/new': RouteComponent;
  '/files/:path+': RouteComponent;
}>;

declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}
`;

describe('RedirectTarget', () => {
  it('takes a path of the registered table, a param named or given a value, and a URL on another origin', async () => {
    const diagnostics = await typeDiagnostics(`${registered}
export const page = '/products' satisfies RedirectTarget;
export const named = '/:locale/new' satisfies RedirectTarget;
export const valued = '/en/new' satisfies RedirectTarget;
export const rest = { to: '/files/:path+', permanent: true } satisfies RedirectTarget;
export const restValued = '/files/a/b' satisfies RedirectTarget;
export const elsewhere = 'https://example.com/products' satisfies RedirectTarget;
export const missing = '/prodcts' satisfies RedirectTarget;
`);

    expect(diagnostics.split('\n')).toHaveLength(1);
    expect(diagnostics).toContain(`Type '"/prodcts"' does not satisfy`);
  }, 60_000);

  it('names the cause when no route table is registered', async () => {
    const diagnostics = await typeDiagnostics(`
import type { RedirectTarget } from ${routeFiles};

export const page = '/products' satisfies RedirectTarget;
`);

    expect(diagnostics).toContain('no route table is registered');
  }, 60_000);
});

describe('RedirectFrom', () => {
  it('takes a target whose params are the ones of the pattern it answers, and names one that has no value there', async () => {
    const diagnostics = await typeDiagnostics(`${registered}
const named = '/:locale/new' satisfies RedirectTarget;
const rest = { to: '/files/:path+' } satisfies RedirectTarget;

export const fromLocale = named satisfies RedirectFrom<'/:locale/legacy', typeof named>;
export const fromRest = rest satisfies RedirectFrom<'/old/:path+', typeof rest>;
export const valued = '/en/new' satisfies RedirectFrom<'/old', '/en/new'>;
export const noLocale = named satisfies RedirectFrom<'/old', typeof named>;
export const restAsSegment = rest satisfies RedirectFrom<'/old/:path', typeof rest>;
`);

    expect(diagnostics.split('\n')).toHaveLength(2);
    expect(diagnostics).toContain(
      `'"redirect.ts: :locale has no value under /old"'`,
    );
    expect(diagnostics).toContain(
      `'"redirect.ts: :path+ has no value under /old/:path"'`,
    );
  }, 60_000);
});
