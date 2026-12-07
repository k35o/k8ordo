import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../components/api-entry';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage } from '../../../../components/doc-page';

// `${string}` を JSX の属性に直接書くと、整形で普通の文字列に戻されて lint に当たる
const ROUTES_RECORD = `type RoutesRecord = Record<\`/\${string}\`, RouteNode>;`;
const FROM = '@k8ordo/router';
const HOST = '@k8ordo/router/host';

const DEFINE_ROUTES_EXAMPLE = `export const routes = defineRoutes({
  '/': Home,
  '/products': {
    layout: ProductsLayout,
    children: { '/': ProductList, '/:id': ProductPage },
  },
  '/*': NotFound,
});`;

const HREF_EXAMPLE = `href('/products'); // '/products'
href('/products/:id', { id: 42 }); // '/products/42'`;

const MATCH_PATH_EXAMPLE = `matchPath('/products/:id', '/products/42'); // { id: '42' }
matchPath('/products/*', '/products'); // null
matchPath('/products/*', '/products', { inclusive: true }); // {}`;

const NORMALIZE_EXAMPLE = `normalizePathname('/products/'); // '/products'
normalizePathname('/'); // '/'`;

const BASE_EXAMPLE = `withBase('/products', '/docs/'); // '/docs/products'
withoutBase('/docs/products', '/docs/'); // '/products'
withoutBase('/elsewhere', '/docs/'); // null`;

const PARAMS_OF_EXAMPLE = `type Params = ParamsOf<'/:locale/products/:id'>;
// { locale: string; id: string }`;

const PATH_FOR_EXAMPLE = `type Path = PathFor<'/:locale/products/:id'>;
// \`/\${string}/products/\${string}\``;

const HOST_EXAMPLE = `'use client';

import {
  NavigationGeneration,
  PathnameProvider,
  ShownPage,
  useInterceptedNavigation,
} from '@k8ordo/router/host';
import { useDeferredValue, useState } from 'react';
import type { ReactNode } from 'react';

type Props = { initial: ReactNode; pathname: string };

export function ArticleHost({ initial, pathname }: Props) {
  const [latest, setLatest] = useState(initial);
  const { generation, shown } = useInterceptedNavigation<ReactNode>({
    claim: (url) => url.pathname.startsWith('/articles/'),
    load: (url, signal) => loadArticle(url, signal),
    apply: setLatest,
  });
  const current = useDeferredValue(latest);

  return (
    <PathnameProvider pathname={pathname}>
      <NavigationGeneration value={generation}>
        <ShownPage value={shown}>{current}</ShownPage>
      </NavigationGeneration>
    </PathnameProvider>
  );
}`;

export default function RouterReferencePage() {
  const matchHookPattern = text({
    ja: '表のパターンか、その後ろに`/*`を付けたもの。`/*`はそのパターンより下のパスに合います。',
    en: 'A pattern from the table, or one followed by `/*`. `/*` fits the paths below that pattern.',
  });
  const matchHookOptions = text({
    ja: '`inclusive`を`true`にすると、`/*`のパターンがそのパターン自身のページにも合います。',
    en: 'With `inclusive` set to `true`, a `/*` pattern also fits its own page.',
  });
  const matchHookReturns = text({
    ja: '合えばそのparam、合わなければ`null`。',
    en: 'The params when it fits, or `null`.',
  });
  const withBaseBase = text({
    ja: 'Viteの`base`。省くと`import.meta.env.BASE_URL`を読みます。Viteを通らないコードでは渡します。',
    en: 'Vite’s `base`. Left out, it is read from `import.meta.env.BASE_URL`. Pass it from code that Vite does not process.',
  });
  const pagePropsPathname = text({
    ja: 'この描画のパス。',
    en: 'The path this render is for.',
  });
  const pagePropsRequest = text({
    ja: 'リクエスト。serverモードでだけ加わります。',
    en: 'The request. Only in server mode.',
  });

  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/router`がexportする関数とコンポーネント、型の一覧です。',
        en: 'The functions, components and types `@k8ordo/router` exports.',
      })}
      path="/:locale/router/reference"
    >
      <ApiEntry
        caveats={[
          text({
            ja: '表は呼んだ時点で検査します。`/`で始まらないキーや同じパターンの重複など、書き方の誤りは`TypeError`になります。エラー文は`defineRoutes: route pattern "/x" is declared twice`のような形です。',
            en: 'The table is checked when this is called. A mistake in it, such as a key not starting with `/` or a pattern declared twice, is a `TypeError`. The message reads like `defineRoutes: route pattern "/x" is declared twice`.',
          }),
          text({
            ja: '照合は書いた順に行い、最初に合ったパターンを選びます。`/*`は最後に書きます。',
            en: 'Patterns are tried in the order written, and the first that fits wins. Put `/*` last.',
          }),
        ]}
        from={FROM}
        id="define-routes"
        name="defineRoutes"
        params={[
          {
            name: 'record',
            type: 'RoutesRecord',
            description: text({
              ja: 'ルート表。キーは`/`で始まるパターンです。',
              en: 'The route table. Every key is a pattern starting with `/`.',
            }),
          },
        ]}
        returns={{
          type: 'Routes<R>',
          description: text({
            ja: '渡した表と、パスを照合する`match`を持つオブジェクト。',
            en: 'An object holding the table as passed and `match`, which matches a path against it.',
          }),
        }}
        signature="defineRoutes<R extends RoutesRecord>(record: R): Routes<R>"
        summary={text({
          ja: 'ルート表を作ります。キーはパスのパターンで、値はページのコンポーネントか、`children`を持つオブジェクトです。',
          en: 'Creates the route table. Each key is a path pattern, and each value is a page component or an object with `children`.',
        })}
      >
        <CodeBlock code={DEFINE_ROUTES_EXAMPLE} lang="ts" title="routes.ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'ルート表に合うパスへのナビゲーションだけを処理します。それ以外はブラウザに任せます。',
            en: 'It handles only navigations to paths the table matches. The rest is left to the browser.',
          }),
          text({
            ja: '表に合わないパスで開かれたときは、何も描画しません。',
            en: 'Opened at a path the table does not match, it renders nothing.',
          }),
          text({
            ja: 'マウントした時点でブラウザのURLを読むので、サーバーでは描画できません。',
            en: 'It reads the browser’s URL when it mounts, so it cannot render on the server.',
          }),
        ]}
        from={FROM}
        id="router"
        name="Router"
        params={[
          {
            name: 'routes',
            type: 'Routes',
            description: text({
              ja: '`defineRoutes`が返したルート表。',
              en: 'The route table `defineRoutes` returned.',
            }),
          },
        ]}
        signature="<Router routes={Routes} />"
        summary={text({
          ja: 'ルート表をNavigation APIにつなぎ、今のパスに合ったページを描画します。ブラウザで描画するアプリのいちばん上に、1度だけ置きます。',
          en: 'Connects the route table to the Navigation API and renders the page that fits the current path. Put it once, at the top of an app that renders in the browser.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`<Router>`の外で描画すると、`Outlet: no <Router> above it`で始まるエラーになります。`@k8ordo/framework`では、レイアウトは`children`を描画します。',
            en: 'Rendered outside `<Router>`, it throws an error starting with `Outlet: no <Router> above it`. Under `@k8ordo/framework`, a layout renders `children` instead.',
          }),
        ]}
        from={FROM}
        id="outlet"
        name="Outlet"
        signature="<Outlet />"
        summary={text({
          ja: 'レイアウトの中で、そのレイアウトが包むページを描画する位置を示します。',
          en: 'Marks where, inside a layout, the page it wraps is rendered.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '値は`encodeURIComponent`でエンコードします。',
            en: 'Values are encoded with `encodeURIComponent`.',
          }),
          text({
            ja: 'コードからページを移るときは、返したURLを`navigation.navigate()`に渡します。リンクと同じURLなので、ルーターも同じように扱います。',
            en: 'To change pages from code, hand the URL it returns to `navigation.navigate()`. It is the same URL a link points at, and the router handles it the same way.',
          }),
          text({
            ja: '実行時には、`/*`を含むパターンは`is a wildcard`を含む`TypeError`になります。値の無いparamは`needs a value for`、URLで表せない値は`has no URL spelling`を含む`TypeError`になります。どれも`href:`で始まります。',
            en: 'At run time, a pattern with `/*` throws a `TypeError` containing `is a wildcard`. A param without a value throws one containing `needs a value for`, and a value that cannot be spelled in a URL one containing `has no URL spelling`. Each starts with `href:`.',
          }),
        ]}
        from={FROM}
        id="href"
        name="href"
        params={[
          {
            name: 'pattern',
            type: 'P',
            description: text({
              ja: 'リンク先のパターン。`Register`に登録していれば、表にあるリンク先にできるパターンだけを受け付けます。',
              en: 'The pattern to link to. With `Register` augmented, only the table’s linkable patterns are accepted.',
            }),
          },
          {
            name: 'params',
            type: 'RegisteredParams<P>',
            description: text({
              ja: 'パターンのparamの値。paramの無いパターンでは渡しません。',
              en: 'The values of the pattern’s params. Left out for a pattern without params.',
            }),
          },
        ]}
        returns={{
          type: 'string',
          description: text({
            ja: '`<a>`の`href`属性に渡すURL。先頭にViteの`base`を付けます。',
            en: 'A URL for an `<a>`’s `href` attribute, with Vite’s `base` prepended.',
          }),
        }}
        signature={`href<P extends RegisteredNavigablePattern>(
  pattern: P,
  params?: RegisteredParams<P>,
): string`}
        summary={text({
          ja: 'パターンとparamから、リンク先のURLを作ります。',
          en: 'Builds the URL a link points at from a pattern and its params.',
        })}
      >
        <CodeBlock code={HREF_EXAMPLE} lang="ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: '補われるparamは省けます。渡すと、その値で上書きします。',
            en: 'A param `source` supplies may be left out. Passing it overrides the value.',
          }),
          text({
            ja: 'パターンにparamがあれば、オプションはいつも3つ目の引数です。すべてのparamを`source`が補うときは、2つ目に`undefined`を渡します。',
            en: 'When the pattern names a param, the options are always the third argument. When `source` supplies every param, pass `undefined` as the second.',
          }),
        ]}
        from={FROM}
        id="bind-params"
        name="bindParams"
        params={[
          {
            name: 'source',
            type: '() => Bound',
            description: text({
              ja: '補うparamを返す関数。返した`href`を呼ぶたびに呼ばれます。',
              en: 'A function returning the params to fill in. It is called on every call to the `href` returned.',
            }),
          },
        ]}
        returns={{
          type: '(pattern, params?) => string',
          description: text({
            ja: '`source`の値を補う`href`。`export const href = bindParams(…)`のように、そのまま`href`の名前で書き出します。',
            en: 'An `href` that fills in what `source` returns. Export it under the name `href` as it is: `export const href = bindParams(…)`.',
          }),
        }}
        signature={`bindParams<const Bound extends BoundParams>(
  source: () => Bound,
): <P extends RegisteredNavigablePattern>(
  pattern: P,
  params?: Partial<RegisteredParams<P>>,
) => string`}
        summary={text({
          ja: '一部のparamを関数から補う`href`を作ります。ロケールのように、すべてのリンクに共通のparamに使います。',
          en: 'Creates an `href` that fills in some params from a function. Use it for a param every link shares, such as a locale.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'パスが変わったときだけ再描画します。クエリが変わっても再描画しません。',
            en: 'It re-renders only when the path changes, never when only the query does.',
          }),
          text({
            ja: 'URLが書き換わった時点で変わります。新しいページの表示は待ちません。',
            en: 'It changes as soon as the URL does, without waiting for the new page to be on screen.',
          }),
          text({
            ja: 'サーバーの描画では、`@k8ordo/framework`のページの中でだけ使えます。ハイドレーションでは、`<Router>`の中でも使えます。外で呼ぶと`usePathname: no <Router> above it`で始まるエラーになります。',
            en: 'In a server render, it works only in a page `@k8ordo/framework` renders. During hydration, it also works under `<Router>`. Elsewhere it throws an error starting with `usePathname: no <Router> above it`.',
          }),
          text({
            ja: '`<BrowserPathname>`の下では、サーバーの描画でパスを返さずにブラウザを待ちます。',
            en: 'Below `<BrowserPathname>`, a server render returns no path and waits for the browser.',
          }),
        ]}
        from={FROM}
        id="use-pathname"
        name="usePathname"
        returns={{
          type: 'string',
          description: text({
            ja: '今のパス。Viteの`base`と末尾のスラッシュを外した形です。',
            en: 'The current path, without Vite’s `base` or a trailing slash.',
          }),
        }}
        signature="usePathname(): string"
        summary={text({
          ja: 'ブラウザが今開いているパスを返します。',
          en: 'Returns the path the browser is on.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`usePathname`の上に作られていて、パスが変わったときだけ再描画します。',
            en: 'Built on `usePathname`, it re-renders only when the path changes.',
          }),
          text({
            ja: 'ルート表を使わないので、`@k8ordo/framework`のページでも使えます。',
            en: 'It needs no route table, so it also works in pages under `@k8ordo/framework`.',
          }),
        ]}
        from={FROM}
        id="use-match"
        name="useMatch"
        params={[
          { name: 'pattern', type: 'P', description: matchHookPattern },
          {
            name: 'options',
            type: 'MatchOptions',
            description: matchHookOptions,
          },
        ]}
        returns={{
          type: 'ParamsOf<P> | null',
          description: matchHookReturns,
        }}
        signature={`useMatch<P extends MatchablePattern>(
  pattern: P,
  options?: MatchOptions,
): ParamsOf<P> | null`}
        summary={text({
          ja: '今のパスがパターンに合うかを調べます。',
          en: 'Checks whether the current path fits a pattern.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="match-path"
        name="matchPath"
        params={[
          { name: 'pattern', type: 'P', description: matchHookPattern },
          {
            name: 'pathname',
            type: 'string',
            description: text({
              ja: '調べるパス。比べる前に末尾のスラッシュを落とします。',
              en: 'The path to check. A trailing slash is dropped before comparing.',
            }),
          },
          {
            name: 'options',
            type: 'MatchOptions',
            description: matchHookOptions,
          },
        ]}
        returns={{
          type: 'ParamsOf<P> | null',
          description: matchHookReturns,
        }}
        signature={`matchPath<P extends MatchablePattern>(
  pattern: P,
  pathname: string,
  options?: MatchOptions,
): ParamsOf<P> | null`}
        summary={text({
          ja: '`useMatch`と同じ判定を、渡したパスに対して行います。',
          en: 'Makes the same check as `useMatch`, against the path you pass.',
        })}
      >
        <CodeBlock code={MATCH_PATH_EXAMPLE} lang="ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'ナビゲーションが始まった時点で値が入ります。新しいページが表示されると`null`に戻ります。中断や読み込みの失敗でも`null`に戻ります。',
            en: 'It is set as a navigation starts. It goes back to `null` once the new page is on screen. An abandoned navigation or a failed load also resets it.',
          }),
          text({
            ja: 'クエリだけを変えるナビゲーションでは、ページを読み込み直さない限り値が入りません。',
            en: 'A navigation that changes only the query sets nothing, unless the page loads again for it.',
          }),
          text({
            ja: 'サーバーの描画では`null`です。',
            en: 'It is `null` in a server render.',
          }),
        ]}
        from={FROM}
        id="use-pending-pathname"
        name="usePendingPathname"
        returns={{
          type: 'string | null',
          description: text({
            ja: '読み込み中のページのパス。何も読み込んでいなければ`null`。',
            en: 'The path of the page being loaded, or `null` when none is.',
          }),
        }}
        signature="usePendingPathname(): string | null"
        summary={text({
          ja: '読み込み中のページのパスを返します。',
          en: 'Returns the path of the page being loaded.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '文書の読み込み、別のページへの移動、バックフォワードキャッシュからの復元で呼びます。戻る/進むも移動に含みます。クエリやフラグメントだけの変更では呼びません。',
            en: 'It calls back for the document’s load, a move to another page, and the back/forward cache bringing the document back. Going back and forward are moves too. A change of only the query or the fragment does not call it.',
          }),
          text({
            ja: '新しいページを描画したあとに呼びます。1つのコンポーネントで、1回の表示につき1回だけです。',
            en: 'It calls back after the new page is painted, once per component for each page shown.',
          }),
          text({
            ja: '`<Router>`の下か、`@k8ordo/framework`が描くページの中で呼びます。それ以外では`usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it`のエラーになります。',
            en: 'Call it below a `<Router>` or in a page rendered by `@k8ordo/framework`. Anywhere else it throws `usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it`.',
          }),
        ]}
        from={FROM}
        id="use-page-view"
        name="usePageView"
        params={[
          {
            name: 'callback',
            type: '(page: PageView) => void',
            description: text({
              ja: '表示されたページの`PageView`を受け取る関数。',
              en: 'A function that receives the `PageView` of the page shown.',
            }),
          },
        ]}
        signature="usePageView(callback: (page: PageView) => void): void"
        summary={text({
          ja: 'そのコンポーネントを含むページが表示されるたびに、callbackを呼びます。',
          en: 'Calls the callback each time a page with the component on it is shown.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '別のパターンのページの中で描画すると、`useParams: asked for the params of "/a" under a page of "/b"`の形のエラーになります。',
            en: 'Rendered under another pattern, it throws an error of the form `useParams: asked for the params of "/a" under a page of "/b"`.',
          }),
          text({
            ja: '`<Router>`の外や、合ったページが無いところでは`useParams: no matched <Router> above it`で始まるエラーになります。',
            en: 'Outside `<Router>`, or where no page matched, it throws an error starting with `useParams: no matched <Router> above it`.',
          }),
          text({
            ja: '`<Router>`の下でだけ使えます。`@k8ordo/framework`のページでは使えません。',
            en: 'It works only under `<Router>`, not in pages under `@k8ordo/framework`.',
          }),
        ]}
        from={FROM}
        id="use-params"
        name="useParams"
        params={[
          {
            name: 'pattern',
            type: 'P',
            description: text({
              ja: 'このコンポーネントが描画されるページのパターン。',
              en: 'The pattern of the page this component is rendered under.',
            }),
          },
        ]}
        returns={{
          type: 'ParamsOf<P>',
          description: text({
            ja: 'パターンから型の決まったparam。値はすべて文字列です。',
            en: 'The params, typed by the pattern. Every value is a string.',
          }),
        }}
        signature="useParams<P extends RegisteredPattern>(pattern: P): ParamsOf<P>"
        summary={text({
          ja: 'ページのparamを、パターンから決まる型で読みます。',
          en: 'Reads a page’s params, typed by its pattern.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '落とすのは末尾のスラッシュだけです。途中のスラッシュの重なりやパーセントエンコードには触れません。',
            en: 'Only the trailing slash is dropped. Repeated slashes inside the path and percent-encoding are left as they are.',
          }),
        ]}
        from={FROM}
        id="normalize-pathname"
        name="normalizePathname"
        params={[
          {
            name: 'pathname',
            type: 'string',
            description: text({
              ja: '整えるパス。',
              en: 'The path to normalize.',
            }),
          },
        ]}
        signature="normalizePathname(pathname: string): string"
        summary={text({
          ja: 'ルーターと同じ規則でパスを整えます。末尾のスラッシュを落とし、`/`だけは残します。',
          en: 'Normalizes a path by the router’s own rule. A trailing slash is dropped, and `/` alone is kept.',
        })}
      >
        <CodeBlock code={NORMALIZE_EXAMPLE} lang="ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: '`./`のような相対の`base`では、何も付け外ししません。',
            en: 'A relative `base` such as `./` adds and removes nothing.',
          }),
        ]}
        from={FROM}
        id="with-base"
        name="withBase"
        params={[
          {
            name: 'pathname',
            type: 'string',
            description: text({
              ja: '`base`を含まないパス。',
              en: 'A path without `base`.',
            }),
          },
          { name: 'base', type: 'string', description: withBaseBase },
        ]}
        returns={{
          type: 'string',
          description: text({
            ja: '`base`の付いたパス。',
            en: 'The path with `base` prepended.',
          }),
        }}
        signature="withBase(pathname: string, base?: string): string"
        summary={text({
          ja: '`base`を含まないパスの先頭に、Viteの`base`を付けます。パスはルート表と同じ書き方です。',
          en: 'Prepends Vite’s `base` to a path without it, as the route table writes paths.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`./`のような相対の`base`では、何も付け外ししません。',
            en: 'A relative `base` such as `./` adds and removes nothing.',
          }),
        ]}
        from={FROM}
        id="without-base"
        name="withoutBase"
        params={[
          {
            name: 'pathname',
            type: 'string',
            description: text({ ja: 'URLのパス。', en: 'A URL’s path.' }),
          },
          { name: 'base', type: 'string', description: withBaseBase },
        ]}
        returns={{
          type: 'string | null',
          description: text({
            ja: '`base`を外したパス。`base`の外のパスには`null`。',
            en: 'The path without `base`, or `null` for a path outside it.',
          }),
        }}
        signature="withoutBase(pathname: string, base?: string): string | null"
        summary={text({
          ja: 'URLのパスから、Viteの`base`を外します。',
          en: 'Removes Vite’s `base` from a URL’s path.',
        })}
      >
        <CodeBlock code={BASE_EXAMPLE} lang="ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'エラーになるので、後ろの行は実行されません。',
            en: 'It throws, so nothing after it runs.',
          }),
          text({
            ja: '`@k8ordo/framework`では、いちばん近い`not-found.tsx`を404で返します。',
            en: 'Under `@k8ordo/framework`, the nearest `not-found.tsx` is served with a 404.',
          }),
          text({
            ja: '`<Router>`の下では、ほかのエラーと同じ扱いです。',
            en: 'Under `<Router>`, it is an error like any other.',
          }),
        ]}
        from={FROM}
        id="not-found"
        name="notFound"
        signature="notFound(): never"
        summary={text({
          ja: '`@k8ordo/framework`のページから、そのパスにページが無いことを伝えます。',
          en: 'Signals from a page under `@k8ordo/framework` that nothing exists at its path.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`instanceof`でなく`Symbol.for`のシンボルで判定します。このパッケージが2つ読み込まれていても正しく判定できます。',
            en: 'It checks a `Symbol.for` symbol rather than `instanceof`, so it works even with two copies of this package loaded.',
          }),
        ]}
        from={FROM}
        id="is-not-found"
        name="isNotFound"
        params={[
          {
            name: 'value',
            type: 'unknown',
            description: text({ ja: '調べる値。', en: 'The value to check.' }),
          },
        ]}
        signature="isNotFound(value: unknown): boolean"
        summary={text({
          ja: '値が`notFound()`のエラーかを調べます。',
          en: 'Checks whether a value is the error `notFound()` throws.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`<Router>`と、`@k8ordo/framework`のランタイムが自分で置きます。アプリが書くのは、`@k8ordo/router/host`で自分のホストを作るときだけです。',
            en: '`<Router>` and the runtime of `@k8ordo/framework` provide it themselves. An app writes it only when it builds its own host on `@k8ordo/router/host`.',
          }),
        ]}
        from={HOST}
        id="pathname-provider"
        name="PathnameProvider"
        params={[
          {
            name: 'pathname',
            type: 'string',
            description: text({
              ja: 'この描画のパス。',
              en: 'The path this render is for.',
            }),
          },
        ]}
        signature="<PathnameProvider pathname={string}>{children}</PathnameProvider>"
        summary={text({
          ja: 'サーバーの描画とハイドレーションの間、`usePathname`が返すパスを渡します。',
          en: 'Supplies the path `usePathname` returns during a server render and hydration.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'いちばん近い`<Suspense>`の中身は、ブラウザで描画されます。',
            en: 'The browser renders what is inside the nearest `<Suspense>`.',
          }),
          text({
            ja: '`@k8ordo/framework`のランタイムが、`fallback.tsx`のまわりに置きます。アプリが書くことはありません。',
            en: 'The runtime of `@k8ordo/framework` puts it around a `fallback.tsx`. An app never writes it.',
          }),
        ]}
        from={HOST}
        id="browser-pathname"
        name="BrowserPathname"
        signature="<BrowserPathname>{children}</BrowserPathname>"
        summary={text({
          ja: 'サーバーの描画に、渡せるパスが無いことを伝えます。この下の`usePathname`と`useMatch`は、`use(browser())`でブラウザを待ちます。',
          en: 'Signals that a server render has no path to supply. Below it, `usePathname` and `useMatch` wait for the browser with `use(browser())`.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`<Router>`と、`@k8ordo/framework`のランタイムが自分で置きます。',
            en: '`<Router>` and the runtime of `@k8ordo/framework` provide it themselves.',
          }),
        ]}
        from={HOST}
        id="navigation-generation"
        name="NavigationGeneration"
        params={[
          {
            name: 'value',
            type: 'number',
            description: text({
              ja: '`useInterceptedNavigation`が返す`generation`。',
              en: 'The `generation` that `useInterceptedNavigation` returns.',
            }),
          },
        ]}
        signature={`<NavigationGeneration value={number}>
  {children}
</NavigationGeneration>`}
        summary={text({
          ja: '新しいページが表示されたことを、ルート表の`error`に伝えるコンテキストです。',
          en: 'A context that tells the route table’s `error` components that a new page is on screen.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`<Router>`と、`@k8ordo/framework`のランタイムが自分で置きます。',
            en: '`<Router>` and the runtime of `@k8ordo/framework` provide it themselves.',
          }),
        ]}
        from={HOST}
        id="shown-page"
        name="ShownPage"
        params={[
          {
            name: 'value',
            type: 'Shown',
            description: text({
              ja: '`useInterceptedNavigation`が返す`shown`。',
              en: 'The `shown` that `useInterceptedNavigation` returns.',
            }),
          },
        ]}
        signature={`<ShownPage value={shown}>
  {children}
</ShownPage>`}
        summary={text({
          ja: '画面にあるページの表示を、`usePageView`に伝えるコンテキストです。',
          en: 'A context that tells `usePageView` which showing of a page is on screen.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`apply`で入れた値は、同じコンポーネントの中で`useDeferredValue`を通して描画してください。',
            en: 'Render what `apply` set through `useDeferredValue`, in the same component.',
          }),
          text({
            ja: '`handler`はイベントの時点で読むので、描画のたびに作り直してもかまいません。',
            en: '`handler` is read when the event fires, so a new object on every render is fine.',
          }),
        ]}
        from={HOST}
        id="use-intercepted-navigation"
        name="useInterceptedNavigation"
        params={[
          {
            name: 'handler',
            type: 'NavigationHandler<T>',
            description: text({
              ja: 'ナビゲーションの処理を決める関数を持つオブジェクト。形は`NavigationHandler`です。',
              en: 'An object of functions that decide how navigations are handled. Its shape is `NavigationHandler`.',
            }),
          },
        ]}
        returns={{
          type: '{ readonly generation: number; readonly shown: Shown }',
          description: text({
            ja: '新しいページが表示されるたびに変わる`generation`と、`usePageView`が数えるページの表示を表す`shown`。',
            en: 'A `generation` that changes each time a new page is put on screen, and `shown`, the showing of a page that `usePageView` counts.',
          }),
        }}
        signature={`useInterceptedNavigation<T>(
  handler: NavigationHandler<T>,
): { readonly generation: number; readonly shown: Shown }`}
        summary={text({
          ja: '`<Router>`のナビゲーションの部分を、単独で使うためのフックです。処理すると決めたナビゲーションを読み込んで反映し、新しいページが表示されてから終えます。',
          en: 'The navigation part of `<Router>`, on its own. It loads and applies the navigations it decides to handle, and finishes each once the new page is on screen.',
        })}
      >
        <CodeBlock
          code={HOST_EXAMPLE}
          lang="tsx"
          title="src/article-host.tsx"
        />
      </ApiEntry>

      <ApiEntry
        fields={[
          {
            name: 'kind',
            type: "'routes'",
            description: text({
              ja: "常に`'routes'`。",
              en: "Always `'routes'`.",
            }),
          },
          {
            name: 'record',
            type: 'R',
            description: text({
              ja: '`defineRoutes`に渡した表。',
              en: 'The table passed to `defineRoutes`.',
            }),
          },
          {
            name: 'match',
            type: '(pathname) => Match | null',
            description: text({
              ja: 'パスを照合し、最初に合った`Match`か`null`を返します。',
              en: 'Matches a path and returns the first `Match` that fits, or `null`.',
            }),
          },
          {
            name: 'matchAll',
            type: '(pathname) => IteratorObject<Match, undefined>',
            description: text({
              ja: 'パスに合うパターンをすべて、表に書いた順に返す反復子です。照合するのは反復が進んだところまでです。',
              en: 'An iterator over every pattern that fits a path, in the order the table declares them. It matches only as far as the iteration goes.',
            }),
          },
        ]}
        from={FROM}
        id="routes"
        name="Routes"
        signature={`type Routes<R extends RoutesRecord = RoutesRecord> = {
  kind: 'routes';
  record: R;
  match: (pathname: string) => Match | null;
  matchAll: (pathname: string) => IteratorObject<Match, undefined>;
};`}
        summary={text({
          ja: '`defineRoutes`が返すルート表の型です。',
          en: 'The type of the route table `defineRoutes` returns.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="routes-record"
        name="RoutesRecord"
        signature={ROUTES_RECORD}
        summary={text({
          ja: 'ルート表そのものの型です。キーは`/`で始まるパターン、値は`RouteNode`です。',
          en: 'The type of the table itself. Keys are patterns starting with `/`, and values are `RouteNode`s.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'layout',
            type: 'RouteComponent',
            description: text({
              ja: '下のページを包むレイアウト。',
              en: 'The layout wrapping the pages below.',
            }),
          },
          {
            name: 'error',
            type: 'ErrorComponent',
            description: text({
              ja: '下のページでエラーが起きたときに、ページの代わりに描画するコンポーネント。',
              en: 'The component rendered in place of the page below when that page throws.',
            }),
          },
          {
            name: 'loading',
            type: 'ComponentType',
            description: text({
              ja: '下のページがサスペンドしている間に表示するコンポーネント。propsは受け取りません。',
              en: 'The component shown while a page below suspends. It receives no props.',
            }),
          },
          {
            name: 'children',
            type: 'RoutesRecord',
            description: text({
              ja: '下のページの表。キーは親のパターンに続けて読みます。',
              en: 'The table of pages below. Its keys continue the parent’s pattern.',
            }),
          },
        ]}
        from={FROM}
        id="route-node"
        name="RouteNode"
        signature={`type RouteNode =
  | RouteComponent
  | {
      layout?: RouteComponent;
      error?: ErrorComponent;
      loading?: ComponentType;
      children: RoutesRecord;
    };`}
        summary={text({
          ja: 'ルート表の値の型です。ページのコンポーネントか、`children`を持つオブジェクトです。',
          en: 'The type of a value in the table: a page component, or an object with `children`.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`<Router>`はpropsを渡さず、`@k8ordo/framework`は`params`などを渡します。どちらの表にも同じコンポーネントを書けます。',
            en: '`<Router>` passes no props, and `@k8ordo/framework` passes `params` and more. The same component fits either table.',
          }),
        ]}
        from={FROM}
        id="route-component"
        name="RouteComponent"
        signature="type RouteComponent = ComponentType<never>;"
        summary={text({
          ja: 'ページとレイアウトの型です。どんなpropsを宣言したコンポーネントでも入ります。',
          en: 'The type of a page or layout. A component declaring any props fits.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'pattern',
            type: 'string',
            description: text({
              ja: '選ばれたパターン。表に書いた文字列のままです。',
              en: 'The matched pattern, exactly as written in the table.',
            }),
          },
          {
            name: 'params',
            type: 'Readonly<Record<string, string>>',
            description: text({
              ja: 'デコードしたparamの値。',
              en: 'The decoded param values.',
            }),
          },
          {
            name: 'stack',
            type: 'readonly RouteComponent[]',
            description: text({
              ja: '描画するコンポーネントの並び。外側のレイアウトから順に、ページが最後です。',
              en: 'The components to render, outermost layout first and the page last.',
            }),
          },
        ]}
        from={FROM}
        id="match"
        name="Match"
        signature={`type Match = {
  pattern: string;
  params: Readonly<Record<string, string>>;
  stack: readonly RouteComponent[];
};`}
        summary={text({
          ja: '`match`が返す、照合の結果の型です。',
          en: 'The type of the result `match` returns.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'error',
            type: 'unknown',
            description: text({
              ja: '下のページで起きたエラーの値。',
              en: 'The value thrown by the page below.',
            }),
          },
          {
            name: 'reset',
            type: '() => void',
            description: text({
              ja: 'その場で下のページをもう一度描画します。',
              en: 'Renders the page below again, in place.',
            }),
          },
        ]}
        from={FROM}
        id="error-props"
        name="ErrorProps"
        signature={`type ErrorProps = {
  readonly error: unknown;
  readonly reset: () => void;
};`}
        summary={text({
          ja: 'ルート表の`error`のコンポーネントが受け取るpropsの型です。',
          en: 'The props the route table’s `error` component receives.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="error-component"
        name="ErrorComponent"
        signature="type ErrorComponent = ComponentType<ErrorProps>;"
        summary={text({
          ja: 'ルート表の`error`に書くコンポーネントの型です。',
          en: 'The type of the component named by the route table’s `error`.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'inclusive',
            type: 'boolean',
            description: text({
              ja: '`/*`のパターンを、そのパターン自身のページにも合わせます。`/*`で終わらないパターンには影響しません。',
              en: 'Lets a `/*` pattern fit its own page too. It changes nothing for a pattern not ending in `/*`.',
            }),
          },
        ]}
        from={FROM}
        id="match-options"
        name="MatchOptions"
        signature={`type MatchOptions = {
  readonly inclusive?: boolean;
};`}
        summary={text({
          ja: '`useMatch`と`matchPath`のオプションの型です。',
          en: 'The type of the options `useMatch` and `matchPath` take.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="matchable-pattern"
        name="MatchablePattern"
        signature={`type MatchablePattern =
  | RegisteredPattern
  | \`\${RegisteredNavigablePattern}/*\`;`}
        summary={text({
          ja: '`useMatch`と`matchPath`が受け取るパターンの型です。表のパターンか、リンク先にできるパターンの後ろに`/*`を付けたものを受け付けます。',
          en: 'The type of the patterns `useMatch` and `matchPath` take: a pattern from the table, or a linkable pattern followed by `/*`.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="bound-params"
        name="BoundParams"
        signature="type BoundParams = Readonly<Record<string, ParamValue>>;"
        summary={text({
          ja: '`bindParams`に渡す関数が返す値の型です。URLでの表し方が1通りに決まる値を、paramの名前ごとに持ちます。',
          en: 'The type of what the function given to `bindParams` returns: values with exactly one URL spelling, by param name.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'claim',
            type: '(url: URL) => boolean',
            description: text({
              ja: 'このナビゲーションを処理するかどうか。イベントの間に同期的に答えます。',
              en: 'Whether to handle this navigation, answered synchronously during the event.',
            }),
          },
          {
            name: 'load',
            type: '(url: URL, signal: AbortSignal) => T | Promise<T>',
            description: text({
              ja: 'そのURLで描画するものを作ります。追い越されると`signal`が中断されます。',
              en: 'Produces what to render for the URL. `signal` aborts when the navigation is overtaken.',
            }),
          },
          {
            name: 'apply',
            type: '(value: T) => void',
            description: text({
              ja: '作ったものを、トランジションの外でふつうの更新として反映します。',
              en: 'Applies what was loaded, as an ordinary update outside any transition.',
            }),
          },
          {
            name: 'refresh',
            type: '(url: URL) => boolean',
            description: text({
              ja: 'パスが変わらないナビゲーションでも読み込み直すかどうか。省くと読み込み直しません。',
              en: 'Whether a navigation that keeps the path should still load. Left out, it never does.',
            }),
          },
        ]}
        from={HOST}
        id="navigation-handler"
        name="NavigationHandler"
        signature={`type NavigationHandler<T> = {
  claim: (url: URL) => boolean;
  load: (url: URL, signal: AbortSignal) => T | Promise<T>;
  apply: (value: T) => void;
  refresh?: (url: URL) => boolean;
};`}
        summary={text({
          ja: '`useInterceptedNavigation`に渡すオブジェクトの型です。',
          en: 'The type of the object `useInterceptedNavigation` takes.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'url',
            type: 'URL',
            description: text({
              ja: 'ページが表示されたときのURL。文書の読み込みでは、読み込んだときのURL。',
              en: 'The URL the page was shown at. For the document’s load, the URL it was loaded at.',
            }),
          },
          {
            name: 'navigationType',
            type: 'NavigationType',
            description: text({
              ja: 'ページへの移り方。移動では`push`、`replace`、`traverse`のどれか。文書の読み込みでは`navigation.activation`の値で、`reload`もある。バックフォワードキャッシュからの復元では`traverse`。',
              en: 'How the visitor got to the page: `push`, `replace` or `traverse` for a move, the value of `navigation.activation` for the document’s load (`reload` included), and `traverse` for the back/forward cache.',
            }),
          },
        ]}
        from={FROM}
        id="page-view"
        name="PageView"
        signature={`type PageView = {
  readonly url: URL;
  readonly navigationType: NavigationType;
};`}
        summary={text({
          ja: '`usePageView`のcallbackが受け取る値の型です。',
          en: 'The type of what the callback of `usePageView` receives.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '登録はアプリの中で1度だけ行います。',
            en: 'Register once, in the app.',
          }),
          text({
            ja: '`@k8ordo/framework`では`.k8ordo/register.gen.ts`に生成されます。',
            en: 'Under `@k8ordo/framework` it is generated into `.k8ordo/register.gen.ts`.',
          }),
        ]}
        from={FROM}
        id="register"
        name="Register"
        signature={`declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}`}
        summary={text({
          ja: 'ルート表を型に登録するためのインターフェースです。`declare module`で`routes`を足すと、パターンを表と照らし合わせます。',
          en: 'The interface a route table is registered on. Add `routes` with `declare module`, and patterns are checked against the table.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="registered-pattern"
        name="RegisteredPattern"
        signature={`type RegisteredPattern = Register extends {
  routes: Routes<infer R>;
}
  ? PatternOf<R>
  : \`/\${string}\`;`}
        summary={text({
          ja: '登録した表のすべてのページのパターンです。`/*`のパターンも含みます。登録の前は、どのパターンも受け付けません。',
          en: 'The pattern of every page in the registered table, `/*` patterns included. Before registering, it accepts no pattern.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="registered-navigable-pattern"
        name="RegisteredNavigablePattern"
        signature={`type RegisteredNavigablePattern = Register extends {
  routes: Routes<infer R>;
}
  ? NavigablePatternOf<R>
  : \`/\${string}\`;`}
        summary={text({
          ja: '登録した表のうち、リンク先にできるパターンです。`/*`を含むものを除きます。登録の前は、どのパターンも受け付けません。',
          en: 'The patterns in the registered table a link can point at, which excludes those with `/*`. Before registering, it accepts no pattern.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="registered-params"
        name="RegisteredParams"
        signature="type RegisteredParams<P extends string>"
        summary={text({
          ja: 'パターン`P`へのリンクが受け取るparamの型です。宣言が型を決めたparamはその型で、ほかは`ParamValue`か文字列です。',
          en: 'The params a link to pattern `P` takes. A param a declaration typed takes that type, and the others take a `ParamValue` or a string.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="registered-page-params"
        name="RegisteredPageParams"
        signature="type RegisteredPageParams<P extends string>"
        summary={text({
          ja: 'パターン`P`のページが受け取るparamの型です。宣言が読んだparamはその値の型で、ほかは文字列です。',
          en: 'The params the page at pattern `P` receives. A param a declaration read is the type it read, and the others are strings.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'params',
            type: 'RegisteredPageParams<P>',
            description: text({
              ja: '宣言が決めた型のparam。',
              en: 'The params, typed by the declarations.',
            }),
          },
          {
            name: 'pathname',
            type: 'string',
            description: pagePropsPathname,
          },
          { name: 'request', type: 'Request', description: pagePropsRequest },
          {
            name: 'search',
            type: 'unknown',
            description: text({
              ja: '`search`をexportしたページが読んだ値。そのページにだけ加わります。',
              en: 'The value a page that exports `search` read. Only on such a page.',
            }),
          },
        ]}
        from={FROM}
        id="page-props"
        name="PageProps"
        signature={`type PageProps<P extends RegisteredPattern> = {
  readonly params: RegisteredPageParams<P>;
  readonly pathname: string;
} & RequestProps &
  SearchProps<P>;`}
        summary={text({
          ja: '`@k8ordo/framework`のページが受け取るpropsの型です。型引数には、ページのディレクトリが表すパターンを渡します。',
          en: 'The props a page under `@k8ordo/framework` receives. The type argument is the pattern the page’s directory stands for.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'params',
            type: 'ParamsOf<P>',
            description: text({
              ja: 'param。宣言を書いていても、型は文字列です。',
              en: 'The params, typed as strings even when a declaration is written.',
            }),
          },
          {
            name: 'pathname',
            type: 'string',
            description: pagePropsPathname,
          },
          {
            name: 'children',
            type: 'ReactNode',
            description: text({
              ja: 'レイアウトが包むページ。',
              en: 'The page the layout wraps.',
            }),
          },
          { name: 'request', type: 'Request', description: pagePropsRequest },
        ]}
        from={FROM}
        id="layout-props"
        name="LayoutProps"
        signature={`type LayoutProps<P extends string> = {
  readonly params: ParamsOf<P>;
  readonly pathname: string;
  readonly children: ReactNode;
} & RequestProps;`}
        summary={text({
          ja: '`@k8ordo/framework`のレイアウトが受け取るpropsの型です。型引数には、レイアウトのディレクトリのパターンを渡します。そこにページが無くても構いません。',
          en: 'The props a layout under `@k8ordo/framework` receives. The type argument is the pattern of the layout’s directory, whether or not a page is there.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'request',
            type: 'Request',
            description: text({
              ja: '受け取ったリクエスト。',
              en: 'The incoming request.',
            }),
          },
          {
            name: 'params',
            type: 'RegisteredPageParams<P>',
            description: text({
              ja: 'ページと同じく、宣言が決めた型のparam。',
              en: 'The params, typed by the declarations as a page’s are.',
            }),
          },
        ]}
        from={FROM}
        id="route-context"
        name="RouteContext"
        signature={`type RouteContext<P extends RegisteredPattern> = {
  readonly request: Request;
  readonly params: RegisteredPageParams<P>;
};`}
        summary={text({
          ja: '`@k8ordo/framework`の`route.ts`がexportする関数の引数の型です。',
          en: 'The type of the argument a function exported from a `route.ts` under `@k8ordo/framework` receives.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="pattern-of"
        name="PatternOf"
        signature="type PatternOf<R extends RoutesRecord>"
        summary={text({
          ja: '表`R`のすべてのページのパターンです。表に書いた文字列のままで、`/*`のパターンも含みます。',
          en: 'Every page pattern in table `R`, exactly as written, `/*` patterns included.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="navigable-pattern-of"
        name="NavigablePatternOf"
        signature="type NavigablePatternOf<R extends RoutesRecord>"
        summary={text({
          ja: '表`R`のうち、リンク先にできるパターンです。`/*`を含むものを除きます。',
          en: 'The patterns in table `R` a link can point at, which excludes those with `/*`.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="params-of"
        name="ParamsOf"
        signature="type ParamsOf<Pattern extends string>"
        summary={text({
          ja: 'パターンの文字列から作るparamの型です。値はすべて`string`です。',
          en: 'The params derived from a pattern string. Every value is a `string`.',
        })}
      >
        <CodeBlock code={PARAMS_OF_EXAMPLE} lang="ts" />
      </ApiEntry>

      <ApiEntry
        from={FROM}
        id="path-for"
        name="PathFor"
        signature="type PathFor<Pattern extends string>"
        summary={text({
          ja: 'パターンに合うパスの型です。`:param`の位置は任意の文字列になります。',
          en: 'The type of a path that fits the pattern, with any string where each `:param` is.',
        })}
      >
        <CodeBlock code={PATH_FOR_EXAMPLE} lang="ts" />
      </ApiEntry>

      <ApiEntry
        from={FROM}
        id="param-value"
        name="ParamValue"
        signature="type ParamValue = string | number | bigint | boolean;"
        summary={text({
          ja: 'URLでの表し方が1通りに決まる値の型です。リンクのparamに渡せます。',
          en: 'The values with exactly one URL spelling. A link’s params take them.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '宣言にかかわる型は、主に生成されるコードが使います。アプリが自分で書く型は`PageProps`と`LayoutProps`で足ります。',
            en: 'The declaration types are mostly used by generated code. For the types an app writes by hand, `PageProps` and `LayoutProps` are enough.',
          }),
          text({
            ja: '`ValueOf`と`Field`、`ObjectData`は宣言の型で、`@k8ordo/field`がexportします。',
            en: '`ValueOf`, `Field` and `ObjectData` are the declaration types `@k8ordo/field` exports.',
          }),
        ]}
        from={FROM}
        id="params-declaration-for"
        name="ParamsDeclarationFor"
        signature={`type ParamsDeclarationFor<Pattern extends string> = Field<
  Partial<Record<keyof ParamsOf<Pattern> & string, unknown>>,
  ObjectData
>;`}
        summary={text({
          ja: 'パターン`P`の`params`として書ける宣言の型です。`field.object({ … })`で、キーはパターンのparamの一部です。',
          en: 'A declaration that can be pattern `P`’s `params`: a `field.object({ … })` whose keys are some of the pattern’s params.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="parsed-params"
        name="ParsedParams"
        signature={`type ParsedParams<
  Pattern extends string,
  Declarations extends readonly unknown[],
>`}
        summary={text({
          ja: 'パターンのparamに、宣言の並びが読んだ値を重ねた型です。並びは外側のレイアウトから順に、ページが最後です。2つの宣言が同じparamを読むときは、後の宣言の型が残ります。パターンのparamは`undefined`になりません。宣言が扱わないparamは文字列のままです。',
          en: 'A pattern’s params with what a list of declarations reads laid on top. The list runs outermost layout first and the page last, and of two that read one param, the later one’s type stands. A param of the pattern is never `undefined`, and a param no declaration covers stays a string.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="parsed-params-map"
        name="ParsedParamsMap"
        signature={`type ParsedParamsMap<
  Declarations extends Record<string, readonly unknown[]>,
>`}
        summary={text({
          ja: 'パターンごとの宣言の並びを、パターンごとの`ParsedParams`にした型です。生成される`Register`の`params`に使います。',
          en: 'Turns each pattern’s list of declarations into its `ParsedParams`. The generated `Register`’s `params` is one.',
        })}
      />
    </DocPage>
  );
}
