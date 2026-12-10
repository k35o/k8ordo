import { defineRoutes } from '@k8ordo/router';
import type { Match } from '@k8ordo/router';
import { Fragment, createElement, isValidElement } from 'react';
import type { FC, ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vite-plus/test';

import { buildTable } from '../generate/emit';
import { parseRouteTree } from '../grammar/tree';
import { FallbackBoundary } from './fallback-boundary';
import { renderMatch, renderNotFound } from './render';

type Rendered = ReactElement<{
  readonly params: Readonly<Record<string, unknown>>;
  readonly children?: ReactNode;
}>;

const nothing: FC = () => null;
const components = new Map<string, FC>();
// 同一性で stack を検証するので、ファイルごとに別のラッパーを作る
const component = (file: string): FC => {
  const existing = components.get(file);
  if (existing !== undefined) return existing;
  const made: FC = nothing.bind(null);
  components.set(file, made);
  return made;
};

const { tree } = parseRouteTree(['layout.tsx', 'products/[id]/page.tsx']);
const routes = defineRoutes(buildTable(tree, component));

describe('renderMatch', () => {
  it('hands the page the parsed params and the layouts above it the strings, and no route file the request', () => {
    const match = routes.match('/products/7');
    expect(match).not.toBeNull();

    const rendered = renderMatch(match as Match, {
      pathname: '/products/7',
      params: { id: 7 },
    }) as Rendered;

    expect(rendered.type).toBe(component('layout.tsx'));
    expect(rendered.props.params).toStrictEqual({ id: '7' });
    const page = rendered.props.children as Rendered;
    expect(page.type).toBe(component('products/[id]/page.tsx'));
    expect(page.props.params).toStrictEqual({ id: 7 });
    expect(Object.keys(rendered.props).toSorted()).toStrictEqual([
      'children',
      'params',
      'pathname',
    ]);
    expect(Object.keys(page.props).toSorted()).toStrictEqual([
      'children',
      'params',
      'pathname',
    ]);
  });
});

describe('renderMatch with a search', () => {
  it('hands the search to the page alone', () => {
    const match = routes.match('/products/7') as Match;
    const rendered = renderMatch(match, {
      pathname: '/products/7',
      search: { q: 'shoes' },
    }) as ReactElement<{ search?: unknown; children?: ReactNode }>;

    expect(rendered.props.search).toBeUndefined();
    const page = rendered.props.children as ReactElement<{ search?: unknown }>;
    expect(page.props.search).toStrictEqual({ q: 'shoes' });
  });

  it('gives no page a search it did not declare', () => {
    const match = routes.match('/products/7') as Match;
    const rendered = renderMatch(match, {
      pathname: '/products/7',
    }) as ReactElement<{ children?: ReactNode }>;
    const page = rendered.props.children as ReactElement<object>;
    expect('search' in page.props).toBe(false);
  });
});

describe('renderMatch where a script rewrites <html>', () => {
  const html: FC<{ children?: ReactNode }> = ({ children }) =>
    createElement(
      'html',
      { lang: 'en' },
      createElement('body', null, children),
    );
  const htmlRoutes = defineRoutes(
    buildTable(tree, (file): FC =>
      file === 'layout.tsx' ? (html as FC) : component(file),
    ),
  );

  it('hydrates the <html> the root layout returns without reporting what the script changed', async () => {
    const rendered = renderMatch(htmlRoutes.match('/products/7') as Match, {
      pathname: '/products/7',
      rewritesHtml: true,
    }) as ReactElement<{ children?: ReactNode }>;
    const Root = rendered.type as (
      props: object,
    ) => Promise<ReactElement<{ suppressHydrationWarning?: boolean }>>;

    const element = await Root(rendered.props);

    expect(element.type).toBe('html');
    expect(element.props.suppressHydrationWarning).toBe(true);
  });

  type Walked = {
    readonly children?: ReactNode;
    readonly suppressHydrationWarning?: boolean;
  };
  const htmlOf = async (
    node: ReactNode,
  ): Promise<ReactElement<Walked> | null> => {
    if (!isValidElement<Walked>(node)) return null;
    if (node.type === 'html') return node;
    if (node.type === Fragment) {
      for (const child of [node.props.children].flat()) {
        const found = await htmlOf(child);
        if (found !== null) return found;
      }
      return null;
    }
    if (typeof node.type !== 'function') return null;
    const render = node.type as (
      props: object,
    ) => ReactNode | Promise<ReactNode>;
    return htmlOf(await render(node.props));
  };

  // RSC プラグインは CSS を import するモジュールの export を、CSS の <link> と
  // 元の部品を Fragment に並べて返す部品で包む
  const stylesheets: FC = () =>
    createElement('link', { rel: 'stylesheet', href: '/layout.css' });
  const wrapped: FC<{ children?: ReactNode }> = (props) =>
    createElement(
      Fragment,
      null,
      createElement(stylesheets),
      createElement(html, props),
    );
  const wrappedRoutes = defineRoutes(
    buildTable(tree, (file): FC =>
      file === 'layout.tsx' ? (wrapped as FC) : component(file),
    ),
  );

  it('hydrates the <html> the root layout renders behind a component of its own, as the RSC plugin wraps a module that imports CSS', async () => {
    const element = await htmlOf(
      renderMatch(wrappedRoutes.match('/products/7') as Match, {
        pathname: '/products/7',
        rewritesHtml: true,
      }),
    );

    expect(element?.props.suppressHydrationWarning).toBe(true);
  });

  it('renders the root layout as it is when nothing rewrites <html>', () => {
    const rendered = renderMatch(htmlRoutes.match('/products/7') as Match, {
      pathname: '/products/7',
    }) as ReactElement;

    expect(rendered.type).toBe(html);
  });
});

const shell: FC = () => null;

describe('renderMatch for a shell', () => {
  it('hands the layouts the params the shell knows and its own pathname, and the fallback.tsx nothing', () => {
    const match = routes.match('/products/!fallback') as Match;

    const rendered = renderMatch(
      { ...match, params: {} },
      { pathname: '/products/!fallback', page: shell, shell: true },
    ) as Rendered & ReactElement<{ pathname: string }>;

    expect(rendered.type).toBe(component('layout.tsx'));
    expect(rendered.props.params).toStrictEqual({});
    expect(rendered.props.pathname).toBe('/products/!fallback');
    const boundary = rendered.props.children as Rendered;
    expect(boundary.type).toBe(FallbackBoundary);
    const leaf = boundary.props.children as ReactElement<object>;
    expect(leaf.type).toBe(shell);
    expect(leaf.props).toStrictEqual({});
  });
});

describe('renderNotFound', () => {
  it('answers inside the root layout, so the document keeps its frame', () => {
    const rendered = renderNotFound(routes, '/nowhere') as Rendered;

    expect(rendered.type).toBe(component('layout.tsx'));
    expect(rendered.props.params).toStrictEqual({});
    expect(rendered.props.children).toBeDefined();
  });

  it('writes a document of its own when there is no root layout', () => {
    const bare = defineRoutes(
      buildTable(parseRouteTree(['page.tsx']).tree, component),
    );
    const rendered = renderNotFound(bare, '/nowhere') as Rendered;

    expect(rendered.type).toBe('html');
  });
});
