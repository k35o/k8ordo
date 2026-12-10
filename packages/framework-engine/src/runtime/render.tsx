import type { Match, RouteNode, Routes } from '@k8ordo/router';
import { Fragment, createElement, isValidElement } from 'react';
import type { ComponentType, ReactElement, ReactNode } from 'react';

import { isClientReference } from './client-reference';
import { FallbackBoundary } from './fallback-boundary';
import { PageBoundary } from './page-boundary';

export type PageProps = {
  /**
   * The pattern's params: for the page, after the declarations the route files
   * declared have run — a number where a declaration said number, a string where
   * none spoke — and for a layout, the strings the pathname carried.
   */
  readonly params: Readonly<Record<string, unknown>>;
  /**
   * The pathname this render is for. Not "the request" — a route's own
   * identity, which the components above the parameter that names something
   * would otherwise have no way to see. A root layout deciding `<html lang>`
   * from the locale segment is the case that asked for it.
   */
  readonly pathname: string;
  /** What of the search a page that exports `search` reads — that page only. */
  readonly search?: unknown;
  readonly children?: ReactNode;
};

/** How a matched stack is rendered, beyond the match itself. */
export type Rendering = {
  readonly pathname: string;
  /** The page's params; the strings the pathname carried when not given. */
  readonly params?: Readonly<Record<string, unknown>>;
  /** Renders in the leaf's place — the page, watched. */
  readonly page?: ComponentType<never>;
  /** The page's search, when it declared what it reads. */
  readonly search?: unknown;
  /**
   * The leaf is a fallback.tsx standing in for its page: rendered with no
   * props, inside the boundary that answers its client-side `notFound()` in
   * place and leaves its URL reads to the browser.
   */
  readonly shell?: boolean;
  /**
   * A script the framework puts in `<head>` changes `<html>` before
   * hydration — a colour scheme's class — so the `<html>` the outermost
   * file returns is hydrated with `suppressHydrationWarning`.
   */
  readonly rewritesHtml?: boolean;
};

type HtmlProps = { readonly suppressHydrationWarning?: boolean };

type Rewritten = (props: object) => Promise<ReactNode>;

const rewritten = new WeakMap<object, Rewritten>();

/**
 * The `<html>` is looked for through fragments and components, not only in
 * what the root layout returns: the RSC plugin wraps an export of a module
 * that imports CSS in a component returning a fragment of the stylesheets
 * and the export, so a root layout that imports CSS returns no `<html>`.
 */
const withSuppressedHtml = (node: ReactNode): ReactNode => {
  if (!isValidElement<{ readonly children?: ReactNode }>(node)) return node;
  if (node.type === 'html') {
    return createElement('html', {
      ...(node as ReactElement<HtmlProps>).props,
      suppressHydrationWarning: true,
    });
  }
  if (node.type === Fragment) {
    return createElement(
      Fragment,
      node.key === null ? null : { key: node.key },
      ...[node.props.children].flat().map(withSuppressedHtml),
    );
  }
  if (typeof node.type !== 'function') return node;
  return createElement(
    withRewrittenHtml(node.type),
    node.key === null ? node.props : { ...node.props, key: node.key },
  );
};

/**
 * `Component`, with `suppressHydrationWarning` on the `<html>` it renders.
 * Called as React would call it, so what it awaits and the hooks it calls
 * behave the same; a client reference cannot be called, and renders as it
 * is.
 */
const withRewrittenHtml = <Props extends object>(
  Component: ComponentType<Props>,
): ComponentType<Props> => {
  if (isClientReference(Component)) return Component;
  const known = rewritten.get(Component);
  if (known !== undefined) return known;
  const render = Component as (props: object) => ReactNode | Promise<ReactNode>;
  const Rewritten = async (props: object): Promise<ReactNode> =>
    withSuppressedHtml(await render(props));
  rewritten.set(Component, Rewritten);
  return Rewritten;
};

/**
 * Nests the matched stack the way Server Components require: a layout
 * receives what it wraps as `children`, because context cannot cross the
 * server boundary. The client router's `<Outlet />` is the same idea for an
 * application that renders entirely in the browser.
 *
 * `params` are the page's — what the declarations along its stack produced. Only
 * the leaf gets them: a layout does not know which page is below it, and a
 * `not-found.tsx` renders under it whether or not its declarations accepted, so a
 * layout receives the strings the pathname carried, which is what its type
 * says.
 *
 * `page`, when given, renders in the leaf's place — the page, watched — inside
 * the boundary that sends a client navigation's `notFound()` back to the
 * server. `search` goes to the leaf alone, and only when given: a page that
 * did not declare it never sees the search.
 *
 * Under `shell`, `page` is a fallback.tsx: it stands in for every value its
 * page could be asked for, so it is handed nothing, and the layouts above get
 * the params the shell knows (`match.params`) and its own pathname.
 */
export const renderMatch = (
  match: Match,
  {
    pathname,
    params = match.params,
    page,
    search,
    shell = false,
    rewritesHtml = false,
  }: Rendering,
): ReactNode => {
  let node: ReactNode = null;
  for (let index = match.stack.length - 1; index >= 0; index -= 1) {
    const leaf = index === match.stack.length - 1;
    if (leaf && shell && page !== undefined) {
      const Shell = page as ComponentType;
      node = (
        <FallbackBoundary>
          <Shell />
        </FallbackBoundary>
      );
      continue;
    }
    // The table stores components of every shape; this renderer is the one
    // that states what it passes.
    const listed = (
      leaf && page !== undefined ? page : match.stack[index]
    ) as ComponentType<PageProps>;
    const Component =
      rewritesHtml && index === 0 ? withRewrittenHtml(listed) : listed;
    node = (
      <Component
        params={leaf ? params : match.params}
        pathname={pathname}
        {...(leaf && search !== undefined ? { search } : {})}
      >
        {node}
      </Component>
    );
    if (leaf && page !== undefined) node = <PageBoundary>{node}</PageBoundary>;
  }
  return node;
};

const NotFoundBody = (): ReactNode => (
  <>
    <title>Not found</title>
    <h1>404</h1>
    <p>This page is not in the route table.</p>
  </>
);

/** The root layout, when the table has one: it sits on the transparent `/`. */
const rootLayoutOf = (routes: Routes): ComponentType<PageProps> | null => {
  const root: RouteNode | undefined = routes.record['/'];
  if (typeof root !== 'object' || !('children' in root)) return null;
  return (root.layout ?? null) as ComponentType<PageProps> | null;
};

/**
 * What answers when an application declares no `not-found.tsx` at all: a
 * heading and a line, inside the root layout — which is the document, so the
 * visitor keeps the site's frame, its `<html lang>`, its stylesheets, and a
 * way back. With no root layout either, a document of its own.
 */
export const renderNotFound = (
  routes: Routes,
  pathname: string,
  rewritesHtml = false,
): ReactNode => {
  const root = rootLayoutOf(routes);
  if (root === null) {
    return (
      <html lang="en" suppressHydrationWarning={rewritesHtml || undefined}>
        <body>
          <NotFoundBody />
        </body>
      </html>
    );
  }
  const Layout = rewritesHtml ? withRewrittenHtml(root) : root;
  return (
    <Layout params={{}} pathname={pathname}>
      <NotFoundBody />
    </Layout>
  );
};
