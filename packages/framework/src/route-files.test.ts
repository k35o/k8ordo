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

const UNREGISTERED =
  '"@k8ordo/router: no route table is registered; declare Register.routes, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig"';

describe('PageProps', () => {
  it('is reported against the patterns the registered table has', async () => {
    const diagnostics = await typeDiagnostics(`
import { defineRoutes } from '@k8ordo/router';
import type { PageProps } from ${routeFiles};

const Page = () => null;
const routes = defineRoutes({
  '/': { layout: Page, children: { '/': Page, '/members': Page, '/posts/:id': Page } },
});

declare module '@k8ordo/router' {
  interface Register { routes: typeof routes }
}

export type Props = PageProps<'/membrs'>;
`);

    expect(diagnostics.split('\n')).toHaveLength(1);
    expect(diagnostics).toContain(
      `Type '"/membrs"' does not satisfy the constraint '"/" | "/members" | "/posts/:id"'`,
    );
  }, 60_000);

  it('types params by the router’s registered params and search by the framework’s Register, and gives a page that exports no search none', async () => {
    const diagnostics = await typeDiagnostics(`
import { defineRoutes } from '@k8ordo/router';
import type { PageProps } from ${routeFiles};

const Page = () => null;
const routes = defineRoutes({ '/products/:id': Page, '/about': Page });

declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
    params: { '/products/:id': { readonly id: number } };
  }
}

declare module ${routeFiles} {
  interface Register {
    search: { '/products/:id': { readonly sort: 'price' | 'name' } };
  }
}

export const id: number = ({} as PageProps<'/products/:id'>).params.id;
export const sort: 'price' | 'name' = ({} as PageProps<'/products/:id'>).search.sort;
export const none = ({} as PageProps<'/about'>).search;
`);

    expect(diagnostics.split('\n')).toHaveLength(1);
    expect(diagnostics).toContain("Property 'search' does not exist on type");
  }, 60_000);
});

describe('a rest param', () => {
  it('reaches a page and a route.ts as its segments', async () => {
    const diagnostics = await typeDiagnostics(`
import { defineRoutes } from '@k8ordo/router';
import type { PageProps, RouteContext } from ${routeFiles};

const Page = () => null;
const routes = defineRoutes({ '/files': Page, '/files/:path+': Page });

declare module '@k8ordo/router' {
  interface Register { routes: typeof routes }
}

export const page: readonly string[] = ({} as PageProps<'/files/:path+'>).params.path;
export const route: readonly string[] = ({} as RouteContext<'/files/:path+'>).params.path;
export const one: string = ({} as PageProps<'/files/:path+'>).params.path;
`);

    expect(diagnostics.split('\n')).toHaveLength(1);
    expect(diagnostics).toContain(
      `Type 'readonly string[]' is not assignable to type 'string'.`,
    );
  }, 60_000);
});

describe('LayoutProps', () => {
  it('takes the pattern of a layout with no page of its own, where PageProps does not', async () => {
    const diagnostics = await typeDiagnostics(`
import { defineRoutes } from '@k8ordo/router';
import type { LayoutProps, PageProps } from ${routeFiles};

const Page = () => null;
const routes = defineRoutes({ '/blog/:slug/comments': Page });

declare module '@k8ordo/router' {
  interface Register { routes: typeof routes }
}

export const slug: string = ({} as LayoutProps<'/blog/:slug'>).params.slug;
export type Props = PageProps<'/blog/:slug'>;
`);

    expect(diagnostics.split('\n')).toHaveLength(1);
    expect(diagnostics).toContain(
      `Type '"/blog/:slug"' does not satisfy the constraint '"/blog/:slug/comments"'`,
    );
  }, 60_000);
});

describe('an application that registers no table', () => {
  it('is told why where a page or a route.ts names its pattern', async () => {
    const diagnostics = await typeDiagnostics(`
import type { PageProps, RouteContext } from ${routeFiles};

export type Props = PageProps<'/about'>;
export type Context = RouteContext<'/about'>;
`);

    expect(diagnostics.split('\n')).toHaveLength(2);
    expect(diagnostics).toContain(
      `app.ts(4,31): error TS2344: Type '"/about"' does not satisfy the constraint '${UNREGISTERED}'.`,
    );
    expect(diagnostics).toContain(
      `app.ts(5,36): error TS2344: Type '"/about"' does not satisfy the constraint '${UNREGISTERED}'.`,
    );
  }, 60_000);
});

describe('the generated register', () => {
  it('reaches the types the root exports through both of the Registers @k8ordo/framework/generated names', async () => {
    const root = JSON.stringify(
      fileURLToPath(new URL('index', import.meta.url)),
    );
    const generated = JSON.stringify(
      fileURLToPath(new URL('generated', import.meta.url)),
    );
    const diagnostics = await typeDiagnostics(`
import { defineRoutes } from '@k8ordo/router';
import type { ParsedParamsMap } from ${generated};
import { href } from ${root};
import type { PageProps, Paths } from ${root};

// field の宣言が型に持つ値の型だけを書く
type Declared<Value> = { readonly '~types'?: { readonly value: Value } };
declare const year_params: Declared<{ readonly year: number }>;

const Page = () => null;
const routes = defineRoutes({ '/:locale/:year': Page });

declare module ${generated} {
  interface RouterRegister {
    routes: typeof routes;
    params: ParsedParamsMap<{ '/:locale/:year': [typeof year_params] }>;
  }

  interface Register {
    search: { '/:locale/:year': { readonly page: number } };
    boundParams: { locale: 'ja' | 'en' };
  }
}

export const year: number = ({} as PageProps<'/:locale/:year'>).params.year;
export const page: number = ({} as PageProps<'/:locale/:year'>).search.page;
export const link: string = href('/:locale/:year', { year: 2024 });
export const years: Paths<'/:locale/:year'> = () => [2024];
export const misread: Paths<'/:locale/:year'> = () => ['2024'];
`);

    expect(diagnostics.split('\n')).toHaveLength(1);
    expect(diagnostics).toContain(
      `Type 'string' is not assignable to type 'number'.`,
    );
  }, 60_000);
});
