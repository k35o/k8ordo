import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { PrefetchDemo } from '../../../../demos/framework/routing/prefetch-demo';

const TREE = `src/routes/
  layout.tsx
  page.tsx
  not-found.tsx
  products/
    page.tsx
    [id]/
      page.tsx
  (docs)/
    layout.tsx
    guide/
      page.tsx`;

const REST = `import type { PageProps } from '@k8ordo/framework';

export default function FilePage({ params }: PageProps<'/files/:path+'>) {
  return <h1>{params.path.join(' / ')}</h1>;
}`;

const REST_LINK = `import { href } from '@k8ordo/framework';

href('/files/:path+', { path: ['a/b', 'c'] }); // '/files/a%2Fb/c'`;

const PAGE_PROPS = `import type { PageProps } from '@k8ordo/framework';

export default function ProductPage({
  params,
  pathname,
}: PageProps<'/products/:id'>) {
  return (
    <>
      <h1>{params.id}</h1>
      <p>{pathname}</p>
    </>
  );
}`;

const ROUTER_API = `'use client';

import { href, useMatch } from '@k8ordo/framework';

export function ProductsLink() {
  const onProducts = useMatch('/products') !== null;
  const inProducts = useMatch('/products/*', { inclusive: true }) !== null;
  return (
    <a
      aria-current={onProducts ? 'page' : inProducts ? 'true' : undefined}
      href={href('/products')}
    >
      Products
    </a>
  );
}`;

const LOCALE_SET = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const HOME_TREE = `src/routes/
  layout.tsx
  (home)/
    guard.ts
    page.tsx
  [locale]/
    layout.tsx
    page.tsx`;

const HOME_GUARD = `import { href } from '@k8ordo/framework';
import { cookies, redirect } from '@k8ordo/framework/server';
import type { Guard } from '@k8ordo/framework/server';

import { locales } from '../../i18n';

const guard: Guard<'/'> = ({ request }) => {
  const locale = locales.negotiateRequest(request, {
    chosen: cookies().get('locale'),
  });
  redirect(href('/:locale', { locale }));
};

export default guard;`;

const HOME_PAGE = `export default function HomePage() {
  return null;
}`;

const HOME_STATIC = `'use client';

import { href } from '@k8ordo/framework';
import { useEffect } from 'react';

import { locales } from '../i18n';

export default function HomePage() {
  useEffect(() => {
    navigation.navigate(
      href('/:locale', {
        locale: locales.negotiate(navigator.languages),
      }),
      { history: 'replace' },
    );
  }, []);

  return null;
}`;

const HOME_COOKIE = `useEffect(() => {
  void cookieStore.get('locale').then((saved) => {
    navigation.navigate(
      href('/:locale', {
        locale: locales.negotiate([
          saved?.value,
          ...navigator.languages,
        ]),
      }),
      { history: 'replace' },
    );
  });
}, []);`;

const HTML_LANG = `import type { LayoutProps } from '@k8ordo/framework';

import { locales } from '../i18n';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const locale = locales.getLocale();

  return (
    <html dir={locales.definitions[locale].dir} lang={locale}>
      <body>{children}</body>
    </html>
  );
}`;

const COLOR_SCHEME = `import { defineColorScheme } from '@k8ordo/color-scheme';

export const colorScheme = defineColorScheme();`;

const SHADOW_TREE = `src/routes/
  about/
    page.tsx
  (shop)/
    sale/
      page.tsx
    [id]/
      page.tsx`;

const LOADING = `export default function ProductsLoading() {
  return <p>Loading products…</p>;
}`;

const PENDING = `'use client';

import { usePendingPathname } from '@k8ordo/framework';

export function Progress() {
  const pending = usePendingPathname();
  if (pending === null) return null;
  return <p role="status">Loading {pending}…</p>;
}`;

const ROUTE = `import type { RouteContext } from '@k8ordo/framework';

import { renderFeed } from '../../lib/feed.server';

export async function GET({ request }: RouteContext<'/feed.xml'>) {
  const { origin } = new URL(request.url);
  return new Response(await renderFeed(origin), {
    headers: { 'content-type': 'application/rss+xml' },
  });
}`;

const GENERATED = `import { defineRoutes } from '@k8ordo/framework/generated';
// …
const page = () => import('../src/routes/page');
// …

export const routes = defineRoutes({
  '/': {
    layout: layout satisfies Layout<'/'>,
    children: {
      '/': lazy(page) satisfies Page<'/'>,
      '/products': {
        children: {
          '/': lazy(products_page) satisfies Page<'/products'>,
          '/:id': lazy(products_id_page) satisfies Page<'/products/:id'>,
        },
      },
    },
  },
});`;

const GENERATE_CI = `- run: pnpm exec k8ordo generate
- run: pnpm exec tsc --noEmit`;

const TITLE = `import type { PageProps } from '@k8ordo/framework';

export default function ProductPage({
  params,
}: PageProps<'/products/:id'>) {
  return (
    <>
      <title>{\`Product \${params.id}\`}</title>
      <meta content="One product" name="description" />
      <h1>{params.id}</h1>
    </>
  );
}`;

const PAGE_VIEWS = `'use client';

import { usePageView } from '@k8ordo/framework';

export function PageViews() {
  usePageView(({ url }) => {
    gtag('event', 'page_view', {
      page_location: url.href,
      page_title: document.title,
    });
  });
  return null;
}`;

const VIEW_COUNTER = `'use client';

import { href, usePageView } from '@k8ordo/framework';

export function ViewCounter({ slug }: { slug: string }) {
  usePageView(() => {
    void fetch(href('/api/posts/:slug/views', { slug }), {
      method: 'POST',
      keepalive: true,
    });
  });
  return null;
}`;

const MDX_CONFIG = `import { framework } from '@k8ordo/framework/vite';
import mdx from '@mdx-js/rollup';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    { enforce: 'pre', ...mdx() },
    framework({ mode: 'static', site: 'https://example.com' }),
  ],
});`;

const MDX_PAGE = `import { notFound } from '@k8ordo/framework';
import type { PageProps } from '@k8ordo/framework';
import type { ComponentType } from 'react';

const posts = import.meta.glob<{ default: ComponentType }>(
  '../../../content/*.mdx',
);

export default async function PostPage({ params }: PageProps<'/posts/:slug'>) {
  const load = posts[\`../../../content/\${params.slug}.mdx\`];
  if (load === undefined) notFound();
  const { default: Post } = await load();
  return <Post />;
}`;

const MDX_FILE = `import './post.module.css';

# Hello

The stylesheet above is linked on this post's page.`;

const PREFETCH = `<nav data-k8ordo-prefetch="false">
  <a href={href('/reports')}>Reports</a>
  <a data-k8ordo-prefetch="true" href={href('/')}>
    Home
  </a>
</nav>`;

const Items = ({ items }: { items: readonly string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>
        <Rich>{item}</Rich>
      </li>
    ))}
  </ul>
);

export default function FrameworkRoutingPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`src/routes/`の下のディレクトリが、そのままアプリのURLになります。ディレクトリとファイルの決まりを覚えれば、ページもリダイレクトもフィードも、ファイルを置くだけで作れます。',
        en: 'The directories under `src/routes/` are the application’s URLs. Once you know the rules for directories and files, a page, a redirect or a feed is one file in the right place.',
      })}
      path="/:locale/framework/routing"
    >
      <DocSection
        id="tree"
        title={text({ ja: 'ディレクトリとURL', en: 'Directories and URLs' })}
      >
        <CodeBlock code={TREE} lang="text" />
        <Items
          items={[
            text({
              ja: '`page.tsx`：`/`のページです。',
              en: '`page.tsx`: the page at `/`.',
            }),
            text({
              ja: '`products/page.tsx`：`/products`のページです。',
              en: '`products/page.tsx`: the page at `/products`.',
            }),
            text({
              ja: '`products/[id]/page.tsx`：`/products/:id`のページです。`/products/42`を開くと、ページは`params.id`に`42`を受け取ります。',
              en: '`products/[id]/page.tsx`: the page at `/products/:id`. Open `/products/42`, and the page receives `42` as `params.id`.',
            }),
            text({
              ja: '`(docs)/guide/page.tsx`：`/guide`のページです。',
              en: '`(docs)/guide/page.tsx`: the page at `/guide`.',
            }),
          ]}
        />
      </DocSection>

      <DocSection
        id="names"
        title={text({ ja: 'ディレクトリ名の形', en: 'Directory name shapes' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ディレクトリ名の形によって、URLに足すものが変わります。',
              en: 'The shape of a directory name decides what it adds to the URL.',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '`products`：書いたとおりの区間を1つ足します。使える文字は英字と数字です。記号は`.`、`_`、`~`と`-`が使えます。',
              en: '`products`: adds one segment, exactly as written. Letters, digits, `.`, `_`, `~` and `-` are allowed.',
            }),
            text({
              ja: '`[id]`：区間を1つ受け取るパラメータです。名前は英字か`_`で始めます。',
              en: '`[id]`: a parameter that takes one segment. Its name starts with a letter or `_`.',
            }),
            text({
              ja: '`[...path]`：残りの区間をすべて受け取るパラメータです。serverモードだけで使えます。',
              en: '`[...path]`: a parameter that takes every remaining segment. Server mode only.',
            }),
            text({
              ja: '`(docs)`：区間を足さないグループです。`routes/`の一部にだけレイアウトや`error.tsx`を持たせるときに使います。',
              en: '`(docs)`: a group, which adds no segment. Use it to give part of `routes/` a layout or an `error.tsx` of its own.',
            }),
            text({
              ja: '`.`で始まる名前：ディレクトリでもファイルでも、フレームワークは読みません。`.DS_Store`やエディタの一時ファイルがあっても、ビルドできます。',
              en: 'A name starting with `.`: never read, directory or file. A `.DS_Store` or an editor’s temporary file does not break the build.',
            }),
          ]}
        />
      </DocSection>

      <DocSection
        id="rest"
        title={text({
          ja: '`[...name]`のディレクトリ',
          en: '`[...name]` directories',
        })}
      >
        <CodeBlock
          code={REST}
          lang="tsx"
          marks={{ 3: 'highlight' }}
          title="src/routes/files/[...path]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`[...path]`のディレクトリは、その位置から後ろの区間をすべて受け取ります。値は区間の配列で、`/files/a/b`なら`params.path`は`['a', 'b']`です。パターンは`/files/:path+`と書きます。",
              en: "A `[...path]` directory takes every segment from its position on. The value is an array of segments: at `/files/a/b`, `params.path` is `['a', 'b']`. Its pattern is written `/files/:path+`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "区間は1つずつデコードされるので、`/files/a%2Fb/c`は`['a/b', 'c']`になります。同じディレクトリの`layout.tsx`と`route.ts`、`guard.ts`も同じ配列を受け取ります。",
              en: "Each segment is decoded on its own, so `/files/a%2Fb/c` is `['a/b', 'c']`. A `layout.tsx`, `route.ts` and `guard.ts` in the same directory receive the same array.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '受け取る区間は1つ以上です。`/files`には当たらないので、`/files`のページは`files/page.tsx`に書きます。`[[...path]]`のように、区間が無くても当たる形はありません。',
              en: 'It takes one segment or more. It does not answer `/files`, so the page for `/files` goes in `files/page.tsx`. There is no form that also answers with no segment, such as `[[...path]]`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`[...path]`の下にはディレクトリを置けません。グループも置けません。同じ階層に置ける`[...name]`は1つです。`not-found.tsx`と`fallback.tsx`、`paths.ts`も置けません。',
              en: 'No directory goes below `[...path]`, a group included, and one level holds one `[...name]`. It cannot hold `not-found.tsx`, `fallback.tsx` or `paths.ts` either.',
            })}
          </Rich>
        </p>
        <CodeBlock code={REST_LINK} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`href`には区間の配列を渡します。区間ごとにエスケープして`/`でつなぎます。空の配列と空文字の区間は`TypeError`になります。',
              en: '`href` takes the array of segments, escapes each one and joins them with `/`. An empty array or an empty segment throws a `TypeError`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`params`は、この配列を`field.list()`で読みます。書き方は',
              en: 'A `params` reads the array with `field.list()`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{see}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: "staticモードのビルドは、`[...name]`のディレクトリを名指ししてエラーにします。区間の数はリクエストごとに違い、書き出すパスをビルドが決められません。エラーは`this application wants mode: 'server'`の行で終わります。",
                en: "A static mode build fails on a `[...name]` directory, naming it. The number of segments differs per request, so the build cannot decide which paths to write. The error ends with the line `this application wants mode: 'server'`.",
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="files"
        title={text({ ja: 'ルートのファイル', en: 'Route files' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ディレクトリに置けるのは、次の9つの名前のファイルだけです。拡張子まで一致させます。`page.ts`のように拡張子が違うだけでも、ビルドがエラーになります。',
              en: 'A directory may hold only files with these nine names, extension included. Even a `page.ts`, with only the extension wrong, fails the build.',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '`page.tsx`：そのディレクトリのURLで表示するページです。',
              en: '`page.tsx`: the page shown at the directory’s URL.',
            }),
            text({
              ja: '`layout.tsx`：その下で描かれるものを`children`として受け取り、包みます。',
              en: '`layout.tsx`: wraps whatever renders below it, received as `children`.',
            }),
            text({
              ja: '`not-found.tsx`：その下で、どのルートにも当たらなかったURLで表示します。',
              en: '`not-found.tsx`: shown for any URL below it that no route matched.',
            }),
            text({
              ja: '`error.tsx`：その下でエラーになったとき、代わりに描かれます。',
              en: '`error.tsx`: rendered in place of what is below it when that throws.',
            }),
            text({
              ja: '`loading.tsx`：その下のページを待つ間に描かれます。',
              en: '`loading.tsx`: rendered while the page below it loads.',
            }),
            text({
              ja: '`redirect.ts`：ページの代わりに、行き先をdefault exportします。',
              en: '`redirect.ts`: default-exports a destination, instead of a page.',
            }),
            text({
              ja: '`route.ts`：ページの代わりに`Response`を返します。',
              en: '`route.ts`: returns a `Response` instead of a page.',
            }),
            text({
              ja: '`guard.ts`：その下のURLへのリクエストを処理する前に実行され、止めるか通すかを決めます。serverモードだけで使えます。',
              en: '`guard.ts`: runs before any request below it is handled, and stops it or lets it through. Server mode only.',
            }),
            text({
              ja: '`paths.ts`：そのディレクトリのパラメータの値を返します。`[id]`のようなパラメータのディレクトリに置き、staticモードのビルドが読みます。',
              en: '`paths.ts`: returns the values of its directory’s parameter. It sits in a parameter’s directory, such as `[id]`, and a static mode build reads it.',
            }),
            text({
              ja: '`fallback.tsx`：どの`paths.ts`も返さなかった値のURLに、横の`page.tsx`の代わりに答えます。staticモードだけで使えます。',
              en: '`fallback.tsx`: answers a URL whose value no `paths.ts` returned, in place of the `page.tsx` beside it. Static mode only.',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: '`src/routes/`に置くのは、ルートのファイルとディレクトリだけです。部品は`src/components/`に、それ以外のモジュールは`src/lib/`に置きます。Server Actionもフォームや状態の定義も、データやヘルパーも`src/lib/`です。',
              en: '`src/routes/` holds route files and directories, nothing else. Components go in `src/components/`, and every other module — Server Actions, form and state definitions, data, helpers — in `src/lib/`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="props"
        title={text({
          ja: 'ページとレイアウトのprops',
          en: 'Page and layout props',
        })}
      >
        <CodeBlock
          code={PAGE_PROPS}
          lang="tsx"
          marks={{ 4: 'highlight', 5: 'highlight' }}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページは`params`を、レイアウトは`children`を受け取ります。どちらも、描画しているURLを`pathname`で受け取ります。パラメータより上のレイアウトは、`pathname`からその値を読めます。',
              en: 'A page receives `params`, and a layout receives `children`. Both receive `pathname`, the URL being rendered. A layout above a parameter reads the value from `pathname`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`の`PageProps`と`LayoutProps`は、このpropsをパターンから引いた型です。生成されたルート表を読むので、型引数にはパターンの文字列だけを渡します。`PageProps`に渡せるのはページのあるパターンだけで、`LayoutProps`には`products/page.tsx`が無くても`/products`のレイアウトのパターンを渡せます。',
              en: '`PageProps` and `LayoutProps` from `@k8ordo/framework` are these props looked up by pattern. They read the generated route table, so the pattern string is the only type argument. `PageProps` takes only a pattern that has a page, while `LayoutProps` takes the pattern of the layout for `/products` even without `products/page.tsx`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、ページとレイアウトは`request`も受け取ります。ヘッダーとCookieの読み方は',
              en: 'Under server mode a page and a layout also receive `request`. Reading its headers and cookies is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/request" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="router"
        title={text({ ja: 'ルーターのAPI', en: 'Router API' })}
      >
        <CodeBlock
          code={ROUTER_API}
          lang="tsx"
          marks={{
            3: 'highlight',
            6: 'highlight',
            7: 'highlight',
            11: 'highlight',
          }}
          title="src/components/products-link.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`href`や`useMatch`のような、リンクと現在のURLを扱うAPIは`@k8ordo/framework`からimportします。`@k8ordo/router`のAPIを名前で再exportしたもので、フックを使えるのはClient Componentの中だけです。',
              en: 'The APIs for links and the current URL, such as `href` and `useMatch`, are imported from `@k8ordo/framework`, which re-exports them from `@k8ordo/router` by name. The hooks work only in Client Components.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useParams`は、`@k8ordo/framework`にはありません。ブラウザはルート表を持たないためです。代わりの読み方は',
              en: '`useParams` is not in `@k8ordo/framework`: the browser holds no route table, so it would have no route to read. What to use instead is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/boundaries" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="locale"
        title={text({ ja: 'ロケールの区間', en: 'The locale segment' })}
      >
        <CodeBlock
          code={LOCALE_SET}
          lang="ts"
          marks={{ 3: 'highlight' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`src/i18n.ts`が`defineLocales`で作った`locales`をexportすると、フレームワークは`[locale]`のディレクトリを`locales.params`で読みます。ルートファイルには何も書きません。この宣言は、`locales`にあるロケールだけを受け付けます。受け付けたロケールがどこで読まれるかは',
              en: 'When `src/i18n.ts` exports the `locales` you defined with `defineLocales`, the framework reads a `[locale]` directory with `locales.params`, and no route file writes it. The declaration accepts only the locales in the set. Where the accepted locale is read is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/routing" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'フレームワークは、ほかの`params`と同じようにこの宣言でパラメータを読み、受け付けたロケールでその下のページを描きます。`/`にはロケールが無いので、アプリが`/`で言語を選び、ロケール付きのURLへリダイレクトします。選び方は',
              en: 'The framework reads the parameter with this declaration as it does any `params`, and renders the pages below in the locale it accepted. `/` has no locale, so the application itself picks a language at `/` and redirects to a URL that has one. Picking it is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/negotiate" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、ロケールの数だけページを書き出すので、`[locale]/paths.ts`で`locales.all`を返します。書き方は',
              en: 'Under static mode a page is written per locale, so `[locale]/paths.ts` returns `locales.all`. Writing it is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="root-server"
        title={text({ ja: 'serverモードの`/`', en: '`/` under server mode' })}
      >
        <CodeBlock code={HOME_TREE} lang="text" />
        <CodeBlock
          callouts={{
            8: text({
              ja: 'Cookie、次にAccept-Languageの順で選ぶ',
              en: 'The cookie first, then Accept-Language',
            }),
            11: text({
              ja: 'guardの`redirect()`は303。`href()`がViteの`base`を付ける',
              en: 'A guard’s `redirect()` answers 303; `href()` adds Vite’s `base`',
            }),
          }}
          code={HOME_GUARD}
          lang="ts"
          marks={{ 8: 'highlight', 11: 'highlight' }}
          title="src/routes/(home)/guard.ts"
        />
        <CodeBlock
          code={HOME_PAGE}
          lang="tsx"
          title="src/routes/(home)/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "serverモードだけで使えます。`/`へのリクエストには、ページを描画する前に`(home)/guard.ts`が応答します。`cookies().get('locale')`で読んだ前回の選択を`chosen`に渡し、`negotiateRequest`でロケールを選びます。`redirect(href('/:locale', { locale }))`で、そのロケールのURLへ送ります。リダイレクトは`Response`を組まずに`redirect()`で書き、URLはリンクと同じく`href()`で作ります。",
              en: "Server mode only. Requests for `/` are answered by `(home)/guard.ts` before any page renders. It hands the earlier choice, read with `cookies().get('locale')`, to `negotiateRequest` as `chosen` to pick a locale, and sends the visitor to that locale’s URL with `redirect(href('/:locale', { locale }))`. A redirect is `redirect()`, not a `Response` built by hand, and its URL comes from `href()`, as a link’s does.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'guardとページは、`(home)/`のようなグループに入れます。`src/routes/`の直下に置いた`guard.ts`は、`/en/…`へのリクエストもリダイレクトしてしまいます。`page.tsx`は描画されませんが、省けません。ページの無い`(home)/`は、ビルドがエラーにします。',
              en: 'Put the guard and the page in a group such as `(home)/`. A `guard.ts` directly in `src/routes/` would redirect requests for `/en/…` as well. The `page.tsx` never renders, but it cannot be left out: the build refuses a `(home)/` with no page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'JavaScriptが動かない訪問者も、同じようにリダイレクトされます。クライアント側の遷移で`/`へ移るときも、guardがペイロードのリクエストに応答するので、ロケールのURLへ移ります。',
              en: 'A visitor without JavaScript is redirected all the same. A client navigation to `/` ends at the locale’s URL too, since the guard answers its payload request as well.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="root-static"
        title={text({ ja: 'staticモードの`/`', en: '`/` under static mode' })}
      >
        <CodeBlock
          code={HOME_STATIC}
          lang="tsx"
          marks={{ 12: 'highlight', 14: 'highlight' }}
          title="src/routes/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは`guard.ts`を置けないので、`/`のページがブラウザで移動します。`navigator.languages`からロケールを選び、`navigation.navigate(href(…))`でそのロケールのURLへ移ります。ページ自体は何も描画しません。',
              en: 'Static mode refuses a `guard.ts`, so the `/` page moves the visitor in the browser: it picks a locale from `navigator.languages` and goes to that locale’s URL with `navigation.navigate(href(…))`. The page itself renders nothing.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "移動は`useEffect`の中で行います。ビルドはこのページもブラウザの外で描画するので、そこにはNavigation APIも訪問者の`navigator.languages`もありません。`history: 'replace'`にすると、戻るボタンで`/`に戻ってまた移動することがありません。",
              en: "The move happens in a `useEffect`: the build renders this page outside a browser too, where there is neither a Navigation API nor a visitor’s `navigator.languages`. With `history: 'replace'`, the back button never returns to `/` only to be sent on again.",
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'JavaScriptが動かない訪問者は、`/`から先へ進めません。',
                en: 'A visitor without JavaScript stays on `/`.',
              })}
            </Rich>
          </p>
        </Note>
        <DocSubsection
          id="root-static-cookie"
          title={text({ ja: 'Cookieの読み取り', en: 'Reading the cookie' })}
        >
          <CodeBlock
            code={HOME_COOKIE}
            lang="tsx"
            marks={{ 2: 'highlight', 5: 'highlight', 6: 'highlight' }}
            title="src/routes/page.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: '言語の切り替えで選んだロケールをCookieに保存しているなら、その値を`navigator.languages`の前に並べて`negotiate`に渡します。serverモードの`negotiateRequest`が読むのと同じ順番です。Cookieが無いときの`undefined`は、`negotiate`が飛ばします。',
                en: 'When the locale chosen in a language switcher is saved in a cookie, put its value in front of `navigator.languages` and pass both to `negotiate`. That is the order `negotiateRequest` reads them in under server mode. Without the cookie the value is `undefined`, which `negotiate` skips.',
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="html-lang"
        title={text({
          ja: '`<html lang>`と`dir`',
          en: '`<html lang>` and `dir`',
        })}
      >
        <CodeBlock
          code={HTML_LANG}
          lang="tsx"
          marks={{ 6: 'highlight', 9: 'highlight' }}
          title="src/routes/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ルートレイアウトは`[locale]`より上にありますが、`locales.getLocale()`で今のロケールを読めます。描画は、宣言がパラメータを読んだあとに始まるからです。読んだロケールを、`<html>`の`lang`と`dir`に書きます。',
              en: 'The root layout sits above `[locale]`, but `locales.getLocale()` reads the current locale there, because rendering starts after the declarations have read the params. Write it into `lang` and `dir` on `<html>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`[locale]`の外のページでは、既定のロケールが返ります。404では、`not-found.tsx`より上のレイアウトの宣言が受け付けたロケールが返ります。どちらも、そのページの文言が使うロケールと同じです。',
              en: 'Outside `[locale]`, it returns the default locale. On a 404, it returns the locale the declarations of the layouts above `not-found.tsx` accepted. Either way, it is the locale the page’s text uses.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="placed"
        title={text({
          ja: 'フレームワークが置くもの',
          en: 'What the framework places',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '最初の描画の前に動くスクリプトや、すべてのページを包むプロバイダは、`src/i18n.ts`と同じようにフレームワークが見つけて置きます。ルートレイアウトにはどちらも書きません。',
              en: 'A script that runs before the first paint and a provider around every page are found and placed by the framework, as `src/i18n.ts` is. The root layout writes neither.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={COLOR_SCHEME}
          lang="ts"
          marks={{ 3: 'highlight' }}
          title="src/color-scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/color-scheme`に依存し、`src/color-scheme.ts`が定義を`colorScheme`としてexportしていると、`ColorSchemeScript`を`<head>`の先頭に置きます。`<meta charSet>`とポリシーの`<meta>`の後ろで、スタイルシートとレイアウト自身のスクリプトより前です。serverモードでは応答のnonceを付け、staticモードではハッシュで許可します。`ColorSchemeProvider`はページ全体を包むので、どのページでも`useColorScheme()`が使えます。',
              en: 'When the application depends on `@k8ordo/color-scheme` and `src/color-scheme.ts` exports the definition as `colorScheme`, `ColorSchemeScript` goes first in `<head>`: after the `<meta charSet>` and the policy’s `<meta>`, ahead of the stylesheets and the layout’s own scripts. Under server mode it carries the answer’s nonce, and under static mode it is allowed by hash. `ColorSchemeProvider` wraps the whole page, so `useColorScheme()` works on every page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スクリプトはReactより先に`<html>`を変えるので、ルートレイアウトが返す`<html>`は`suppressHydrationWarning`付きでハイドレーションされます。ルートレイアウトがClient Componentなら、自分で付けます。`colorScheme`をexportしていない`src/color-scheme.ts`は何も置かず、ビルドと`vite dev`がそう伝えます。',
              en: 'The script changes `<html>` before React hydrates it, so the `<html>` the root layout returns is hydrated with `suppressHydrationWarning`; a root layout that is a Client Component writes it itself. A `src/color-scheme.ts` that exports no `colorScheme` places nothing, and the build and `vite dev` say so.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`に依存していると、`ToastProvider`がページ全体を包むので、どのページでも`useToast()`が使えます。',
              en: 'When the application depends on `@k8ordo/ui`, `ToastProvider` wraps the whole page, so `useToast()` works on every page.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'どちらも`@k8ordo/framework`のoptional peerです。依存していないパッケージのものは置きません。',
                en: 'Both are optional peers of `@k8ordo/framework`. Nothing is placed for a package the application does not depend on.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="order"
        title={text({ ja: 'ルートの順番', en: 'Route order' })}
      >
        <CodeBlock code={SHADOW_TREE} lang="text" />
        <p>
          <Rich>
            {text({
              ja: 'ディレクトリに順番は無いので、生成されるルート表が順番を決めます。同じ階層では、固定の区間、パラメータ、`[...name]`の順に試されます。`not-found.tsx`は最後です。`about/`のとなりに`[id]/`を直接置いても、`/about`は`about/`に当たります。',
              en: 'Directories have no order of their own, so the generated route table picks one. At each level a fixed segment is tried first, then a parameter, then a `[...name]`, and `not-found.tsx` comes last. Put `[id]/` directly beside `about/`, and `/about` still reaches `about/`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ただし、グループの中のルートは1か所にまとまって並びます。グループをまたいで順番は入れ替わりません。上の例では`(shop)`に固定の区間`sale/`があるので、`(shop)`は`about/`と同じ順位です。同じ順位では名前の順になり、`(shop)`が先に来ます。',
              en: 'A group, though, keeps its routes together in one place. The table does not reorder across groups. In the example above, `(shop)` holds the fixed segment `sale/`, so it ranks level with `about/`. At the same rank routes sort by name, which puts `(shop)` first.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'すると`(shop)/[id]/`が`/about`に先に当たり、`about/page.tsx`は描かれません。この形があると、ビルドが`"/about" can never match`で始まるエラーになります。',
              en: 'So `(shop)/[id]/` answers `/about` first, and `about/page.tsx` never renders. This shape fails the build with an error that begins `"/about" can never match`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="refuses"
        title={text({ ja: 'エラーになる構成', en: 'Invalid structure' })}
      >
        <p>
          <Rich>
            {text({
              ja: '決まりに合わないファイルやディレクトリがあると、ビルドがエラーになります。エラー文は`framework: routes/ is not a valid pathname space:`で始まり、問題を1行ずつ並べます。最初の1つだけでなく、見つけた問題をすべて挙げます。どの行も、原因のファイルを名指しします。',
              en: 'When a file or directory breaks the rules, the build fails. The error begins `framework: routes/ is not a valid pathname space:` and lists one line per problem. It lists every problem it found, not just the first, and each line names the file.',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: 'ルートのファイル名でないファイル（`products/helper.ts`）',
              en: 'A file that is not a route file (`products/helper.ts`)',
            }),
            text({
              ja: '形の正しくないディレクトリ名（`[123]`や`(docs`、`pro ducts`）',
              en: 'A malformed directory name (`[123]`, `(docs`, `pro ducts`)',
            }),
            text({
              ja: '上のディレクトリと同じ名前のパラメータ（`[id]/things/[id]/`）',
              en: 'A parameter named the same as one above it (`[id]/things/[id]/`)',
            }),
            text({
              ja: '`[...name]`の下に置いたディレクトリ（`files/[...path]/raw/`）',
              en: 'A directory below a `[...name]` (`files/[...path]/raw/`)',
            }),
            text({
              ja: '同じ階層に並んだ2つの`[...name]`（`files/[...a]/`と`files/[...b]/`）',
              en: 'Two `[...name]` directories at one level (`files/[...a]/` and `files/[...b]/`)',
            }),
            text({
              ja: '下にページも`redirect.ts`も`route.ts`も無いディレクトリ（レイアウトや`error.tsx`だけがある、など）',
              en: 'A directory with no page, `redirect.ts` or `route.ts` anywhere below it (only a layout or an `error.tsx`, say)',
            }),
            text({
              ja: '別々のグループに置いた、同じURLのページ（`(a)/page.tsx`と`(b)/page.tsx`）',
              en: 'Pages at the same URL in different groups (`(a)/page.tsx` and `(b)/page.tsx`)',
            }),
            text({
              ja: '同じディレクトリに並んだ`page.tsx`と`redirect.ts`、`route.ts`のうちの2つ',
              en: 'Any two of `page.tsx`, `redirect.ts` and `route.ts` in one directory',
            }),
            text({
              ja: 'メソッドを1つもexportしない`route.ts`',
              en: 'A `route.ts` that exports no method',
            }),
            text({
              ja: 'グループの中のルートが先に当たって、表示されることのないページ',
              en: 'A page that never shows because a route inside a group answers first',
            }),
            text({
              ja: '横に`page.tsx`が無い`fallback.tsx`',
              en: 'A `fallback.tsx` with no `page.tsx` beside it',
            }),
            text({
              ja: '`layout.tsx`と同じディレクトリに置いた`fallback.tsx`',
              en: 'A `fallback.tsx` in the same directory as a `layout.tsx`',
            }),
            text({
              ja: 'パラメータの無いページの`fallback.tsx`',
              en: 'A `fallback.tsx` for a page with no parameter',
            }),
            text({
              ja: 'すべてのパラメータを上のレイアウトが受け取るページの`fallback.tsx`',
              en: 'A `fallback.tsx` for a page whose every parameter a layout above receives',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: '`vite dev`も、起動時に問題があれば同じエラーで起動しません。起動後の変更で問題が生まれたときは、`routes/<path>: <message>`の行をログに出し、サーバーは動き続けます。問題が残っている間、`.k8ordo/`は書き直されません。',
              en: '`vite dev` refuses to start with the same error when a problem exists at startup. A problem introduced while it runs is logged as `routes/<path>: <message>`, and the server keeps going. While a problem remains, `.k8ordo/` is not rewritten.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、サーバーが要るものもビルドのエラーになります。どれがなぜエラーになるかは',
              en: 'Under static mode the build also fails on what needs a server. Which ones, and why, is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/modes" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="loading"
        title={text({ ja: '読み込み中の表示', en: 'Loading state' })}
      >
        <CodeBlock
          code={LOADING}
          lang="tsx"
          title="src/routes/products/loading.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`layout.tsx`か`page.tsx`の横に`loading.tsx`を置くと、その下のページを待つ間に代わりに描かれます。`loading.tsx`はpropsを受け取りません。',
              en: 'A `loading.tsx` beside a `layout.tsx` or a `page.tsx` is rendered while the page below it loads. It receives no props.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、ページを丸ごとファイルに書き出すので、HTMLに`loading.tsx`は出ません。ペイロードも1つのファイルでふつうは一度に受け取るので、クライアント側の遷移でもほとんど出ません。',
              en: 'Under static mode a page is written whole into a file, so its HTML never shows a `loading.tsx`. A client navigation rarely shows one either: the payload is a file too, and usually arrives in one piece.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、文書はページのコンポーネントを待ってから送るので、HTMLには出ません。JavaScriptを実行しない訪問者やクローラーにもページが見えます。ただし、ページの中のコンポーネントが自分の`<Suspense>`の外でデータを待つと、HTMLではページの代わりに出ます。クライアント側の遷移では、ペイロードを受け取り始めてから、サーバーがページを描き終えるまで出ます。',
              en: 'Under server mode a document waits for the page’s own component before it is sent, so its HTML does not show it, and a visitor without JavaScript, or a crawler, sees the page. The exception is a component inside the page that awaits data outside a `<Suspense>` of its own: the HTML then shows it in the page’s place. During a client navigation it shows from when the payload starts arriving until the server has finished rendering the page.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={PENDING}
          lang="tsx"
          title="src/components/progress.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'すでに表示しているディレクトリの中で別のページへ移るときは、次のページを受け取るまで今のページを表示したままにします。その間に何かを出すには、`usePendingPathname()`で遷移中の行き先を読みます。',
              en: 'Moving to another page within a directory already on screen keeps the current page showing until the next one arrives. To show something meanwhile, read where the navigation is going with `usePendingPathname()`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="route"
        title={text({ ja: '`route.ts`', en: '`route.ts`' })}
      >
        <CodeBlock
          code={ROUTE}
          lang="ts"
          marks={{ 5: 'highlight' }}
          title="src/routes/feed.xml/route.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'RSSのフィードやJSONのように、ページでないものを返すURLには`route.ts`を置きます。扱うHTTPメソッドの名前で関数をexportし、その関数が`Response`を返します。関数は`{ request, params }`を受け取り、型は`RouteContext`です。`params`には、ページと同じく宣言で型が付きます。',
              en: 'A URL that returns something other than a page, such as an RSS feed or JSON, gets a `route.ts`. It exports a function named after each HTTP method it handles, and that function returns a `Response`. The function receives `{ request, params }`, typed `RouteContext`. Its `params` are typed by the declarations, as a page’s are.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`feed.xml`のようにファイル名に見えるディレクトリも、普通の区間です。`feed.xml/route.ts`は`/feed.xml`のURLになります。`route.ts`が返す`Response`には、上のレイアウトは付きません。クライアント側の遷移で`route.ts`のURLへ移ると、ページ全体を読み込み直します。',
              en: 'A directory named like a file, such as `feed.xml`, is an ordinary segment, so `feed.xml/route.ts` is the URL `/feed.xml`. The `Response` a `route.ts` returns gets none of the layouts above it. A client navigation to its URL reloads the whole page.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="route-static"
          title={text({ ja: 'staticモード', en: 'Static mode' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'ビルドがURLごとに`GET`を1回呼び、返った`Response`をそのURLのファイルとして書き出します。`feed.xml/route.ts`なら`dist/client/feed.xml`です。パラメータを持つ`route.ts`は、ページと同じく上の`paths.ts`が返した値ごとに書き出されます。`request.url`のoriginは、`framework()`に渡した`site`です。',
                en: 'The build calls `GET` once per URL and writes the `Response` it returns as the file at that URL: `feed.xml/route.ts` becomes `dist/client/feed.xml`. A `route.ts` with parameters is written once per value the `paths.ts` files above it return, as a page is. The origin of `request.url` is the `site` given to `framework()`.',
              })}
            </Rich>
          </p>
          <Pitfall>
            <p>
              <Rich>
                {text({
                  ja: '次の`route.ts`はファイルにできないので、ビルドがエラーになります。',
                  en: 'These `route.ts` files cannot become files, so they fail the build:',
                })}
              </Rich>
            </p>
            <Items
              items={[
                text({
                  ja: '`GET`以外のメソッドをexportした`route.ts`（`vite dev`も拒みます）',
                  en: 'A `route.ts` exporting a method other than `GET` (`vite dev` refuses it too)',
                }),
                text({
                  ja: '`GET`が`200`以外を返した`route.ts`',
                  en: 'A `route.ts` whose `GET` returns anything but `200`',
                }),
                text({
                  ja: '`/`に置いた`route.ts`',
                  en: 'A `route.ts` at `/`',
                }),
                text({
                  ja: '下にページがある`route.ts`',
                  en: 'A `route.ts` with pages below it',
                }),
                text({
                  ja: 'ビルドが自分で書くファイルと同じ場所に書く`route.ts`（`not-found.tsx`があるときの`404.html`、シェルがあるときの`_redirects`、`client-files.json`、ページの`index.html`と`index.rsc`）。エラー文が`route.ts`ともう一方の両方を挙げるので、どちらかを外します。`vite dev`は止まりません',
                  en: 'A `route.ts` writing a file the build writes itself (`404.html` beside a `not-found.tsx`, `_redirects` when there are shells, `client-files.json`, a page’s `index.html` and `index.rsc`). The error names the `route.ts` and the other side; remove one of them. `vite dev` does not stop',
                }),
              ]}
            />
          </Pitfall>
          <p>
            <Rich>
              {text({
                ja: '書き出したファイルは型を持たないので、静的ホスティングは拡張子で型を決めます。`vite preview`と`serve`も同じで、拡張子の無いファイルは`application/octet-stream`で返します。Vercelでは、`vercel()`が`GET`の返した`Content-Type`で配ります。`vite dev`が返す型と同じです。',
                en: 'A written file keeps no type, so a static host picks one from its extension. So do `vite preview` and `serve`, which send a file without one as `application/octet-stream`. On Vercel, `vercel()` serves it with the `Content-Type` its `GET` returned — the type `vite dev` sends.',
              })}
            </Rich>
          </p>
          <Pitfall>
            <p>
              <Rich>
                {text({
                  ja: '`Response`に文字列の本文を渡すと、型を書かなくても`text/plain;charset=UTF-8`が付きます。型を書かずに返した`sitemap.xml`は、Vercelと`vite dev`ではテキストとして配られます。`route.ts`では型を書きます。',
                  en: 'A `Response` given a string body gets `text/plain;charset=UTF-8` when no type is written, so a `sitemap.xml` returned that way is sent as plain text on Vercel and in `vite dev`. Write the type in a `route.ts`.',
                })}
              </Rich>
            </p>
          </Pitfall>
        </DocSubsection>
        <DocSubsection
          id="route-server"
          title={text({ ja: 'serverモード', en: 'Server mode' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'HTTPの7つのメソッドのどれでもexportできます。exportしていないメソッドには`405`を返し、`Allow`にexportしたメソッドを並べます。`HEAD`をexportしていなければ、`GET`の`Response`から本文を外して返します。',
                en: 'Any of the seven HTTP methods may be exported. A method it does not export gets a `405`, with the exported ones listed in `Allow`. Without a `HEAD` export, the `GET` response is returned without its body.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '上にある`guard.ts`は、`route.ts`より先に実行されます。`route.ts`の中では、`@k8ordo/framework/server`の`cookies()`と`responseHeaders()`、`requestHeaders()`も使えます。',
                en: 'The `guard.ts` files above it run first. `cookies()`, `responseHeaders()` and `requestHeaders()` from `@k8ordo/framework/server` work inside a `route.ts` too.',
              })}
            </Rich>
          </p>
          <Pitfall>
            <p>
              <Rich>
                {text({
                  ja: '`route.ts`への`POST`は、Server Actionと違って同じoriginからかどうかを確かめません。Webhookのように、別の場所から送られてくるものだからです。必要な検証は、`route.ts`の中に書きます。',
                  en: 'A `POST` to a `route.ts` is not checked for the same origin, unlike a Server Action: what posts there, such as a webhook, comes from elsewhere. Write the checks you need inside the `route.ts`.',
                })}
              </Rich>
            </p>
          </Pitfall>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="generated"
        title={text({
          ja: '生成される`.k8ordo/`',
          en: 'The generated `.k8ordo/`',
        })}
      >
        <CodeBlock
          code={GENERATED}
          lang="ts"
          marks={{ 1: 'highlight' }}
          title=".k8ordo/routes.gen.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'フレームワークは、`routes/`から作ったルート表と型を`.k8ordo/`に書き出します。書くのは`vite dev`の起動時と`vite build`の開始時、それに`k8ordo generate`を実行したときです。開発中は、`routes/`の下のファイルか`src/i18n.ts`が変わるたびに書き直します。',
              en: 'The framework writes a route table and its types, made from `routes/`, into `.k8ordo/`. It writes when `vite dev` starts, when `vite build` begins and when `k8ordo generate` runs, and during development whenever a file under `routes/` or `src/i18n.ts` changes.',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '`routes.gen.ts`：ルート表です。それぞれのルートのファイルを、そのディレクトリのパターンに対して`satisfies`で検査します。`page.tsx`・`not-found.tsx`・`route.ts`・`fallback.tsx`は、リクエストが届いたときに`import()`で読みます。表には、ページと`not-found.tsx`を`lazy()`で置きます。',
              en: '`routes.gen.ts`: the route table itself. It checks each route file against its directory’s pattern with `satisfies`. `page.tsx`, `not-found.tsx`, `route.ts` and `fallback.tsx` are read with `import()` when a request reaches them, and a page or a `not-found.tsx` stands in the table as `lazy()`.',
            }),
            text({
              ja: '`register.gen.ts`：ルート表をフレームワークに登録します。これで`href()`や`useMatch()`のパターンに型が付きます。serverモードでは、`PageProps`と`LayoutProps`に`request`も足します。アプリが`@k8ordo/i18n`に依存し、`src/i18n.ts`が`locales`をexportしていれば、`@k8ordo/i18n`の`Register`も書きます。',
              en: '`register.gen.ts`: registers the table with the framework, which types the patterns `href()` and `useMatch()` take. Under server mode it also adds `request` to `PageProps` and `LayoutProps`. When the application depends on `@k8ordo/i18n` and `src/i18n.ts` exports `locales`, it writes `@k8ordo/i18n`’s `Register` too.',
            }),
            text({
              ja: '`.gitignore`：`*`で中身をすべて無視します。`.k8ordo/`はこれでgitの管理から外れるので、アプリの`.gitignore`に足すものはありません。',
              en: '`.gitignore`: ignores everything in it with `*`. That keeps `.k8ordo/` out of git, so nothing goes into the application’s own `.gitignore`.',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: '生成物なので編集しません。中身は普通のTypeScriptで、`@k8ordo/framework/generated`からimportしています。読めば、何を検査しているかが分かります。',
              en: 'It is generated, so do not edit it. It is plain TypeScript importing from `@k8ordo/framework/generated`, and reading it shows what is checked.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vite build`は型を検査しないので、`satisfies`の結果は`tsc`で確かめます。cloneした直後やCIでは、`tsc`の前に`k8ordo generate`を実行します。`k8ordo generate`は、アプリのディレクトリのViteの設定を`vite build`と同じように読み、`.k8ordo/`を書くだけでビルドしません。`paths.ts`も読まず、ページが読むデータにも触れないので、DBやsecretsの無いCIのジョブでも動きます。`routes/`の書き方や組み合わせに問題があれば（ビルドが`framework: routes/ is not a valid pathname space:`に続けて挙げるもの）、同じエラーで失敗し、何も書きません。staticモードのビルドが断るもの（`guard.ts`、`GET`以外のメソッドをexportする`route.ts`、`search`を読むページ、`export *`、Server Action、`paths.ts`が返す値）は見ないので、成功してもビルドが通るとは限りません。',
              en: '`vite build` does not type-check, so run `tsc` to see the `satisfies` checks. In a fresh clone or in CI, run `k8ordo generate` before `tsc`. It reads the Vite config in the application’s directory as `vite build` does, writes `.k8ordo/`, and builds nothing. It reads no `paths.ts` and touches no data a page reads, so it runs in a CI job with no database or secrets. When `routes/` has a problem the build lists under `framework: routes/ is not a valid pathname space:`, it fails with the same error and writes nothing. What a static mode build refuses on top of that — a `guard.ts`, a `route.ts` answering more than `GET`, a page reading `search`, an `export *`, a Server Action, whatever a `paths.ts` returns — it does not check, so its success does not mean the build will succeed.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={GENERATE_CI}
          lang="yaml"
          title=".github/workflows/ci.yml"
        />
      </DocSection>

      <DocSection
        id="titles"
        title={text({ ja: 'タイトルとメタデータ', en: 'Titles and metadata' })}
      >
        <CodeBlock
          code={TITLE}
          lang="tsx"
          marks={{ 8: 'highlight', 9: 'highlight' }}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'メタデータのためのAPIはありません。React 19は、どのコンポーネントで描いた`<title>`や`<meta>`、`<link>`も`<head>`へ移します。ページは自分のタイトルを、本文と同じ場所で描きます。',
              en: 'There is no metadata API. React 19 moves a `<title>`, `<meta>` or `<link>` rendered in any component into `<head>`. A page renders its title where it renders everything else.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '画面に出る`<title>`は、いつも1つにします。ルートレイアウトでは描かず、各ページと`not-found.tsx`がそれぞれ1つずつ描きます。2つ描くと2つとも出力され、後のものが優先されることはありません。',
              en: 'Keep one `<title>` on screen at a time. The root layout renders none, and each page and `not-found.tsx` renders its own. Render two and both are output; the later one does not replace the earlier.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="page-views"
        title={text({ ja: 'ページビューの計測', en: 'Counting page views' })}
      >
        <CodeBlock
          code={PAGE_VIEWS}
          lang="tsx"
          marks={{ 6: 'highlight' }}
          title="src/components/page-views.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'この部品をルートレイアウトから描くと、訪問者に表示されたすべてのページで`usePageView`のcallbackが呼ばれます。文書の読み込みと、戻る/進むを含むページの移動と、バックフォワードキャッシュからの復元が対象です。クエリやフラグメントだけの変更では呼ばれません。`search`をexportするページを新しいクエリで描き直したときも呼ばれません。',
              en: 'Rendered from the root layout, this calls the callback of `usePageView` for every page the visitor is shown: the document’s load, each page change with going back and forward included, and the back/forward cache bringing the document back. A change of only the query or the fragment does not call it, nor does a page that exports `search` rendered again for a new query.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページの切り替えは文書の読み込みではなく、`pushState`でもありません。ルーターはNavigation APIで切り替えるので、読み込みだけを数える計測や、History APIを見張る計測には数えられません。計測ツール自身の「履歴の変更を数える」設定は切ります。切らないと、ページの切り替えを2回数えます。',
              en: 'A page change is not a document load, and it is not `pushState` either. The router changes pages through the Navigation API, so a tool that counts only loads, or that watches the History API, misses it. Turn off the tool’s own counting of history changes, or page changes are counted twice.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={VIEW_COUNTER}
          lang="tsx"
          marks={{ 6: 'highlight' }}
          title="src/components/view-counter.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '1つのページだけで数えるものは、そのページから描きます。paramはページから受け取れます。callbackが呼ばれる時機と受け取る値は、ルーターの',
              en: 'A count that belongs to one page is rendered from that page, where its params are at hand. When the callback runs and what it receives are in the router’s ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/router/location">
            <Rich>{text({ ja: '現在地', en: 'Location' })}</Rich>
          </LocaleAnchor>
          <Rich>{text({ ja: 'のページにあります。', en: ' page.' })}</Rich>
        </p>
      </DocSection>

      <DocSection id="mdx" title={text({ ja: 'MDX', en: 'MDX' })}>
        <CodeBlock
          code={MDX_CONFIG}
          lang="ts"
          marks={{ 7: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "frameworkはMDXをコンパイルしません。`@mdx-js/rollup`のようなコンパイラを、`framework()`より前にViteのプラグインとして足します。frameworkの変換より先に走るよう、`enforce: 'pre'`を付けます。",
              en: "The framework compiles no MDX. Add a compiler such as `@mdx-js/rollup` as a Vite plugin ahead of `framework()`, with `enforce: 'pre'` so it runs before the framework's transforms.",
            })}
          </Rich>
        </p>
        <CodeBlock
          code={MDX_PAGE}
          lang="tsx"
          title="src/routes/posts/[slug]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`.mdx`のファイルは、defaultがServer Componentのモジュールになります。ページから静的にimportすることも、`import.meta.glob`で遅れて読むこともできます。遅れて読めば、各ページは自分の記事だけを読みます。',
              en: 'An `.mdx` file is a module whose default export is a Server Component. A page imports it statically, or reads it late through `import.meta.glob`, so each page reads only its own article.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={MDX_FILE}
          lang="md"
          marks={{ 1: 'highlight' }}
          title="src/content/hello.mdx"
        />
        <p>
          <Rich>
            {text({
              ja: '`.mdx`のファイルがimportしたCSSは、`.tsx`のモジュールと同じく、そのファイルを描くページのHTMLにだけ載ります。importにクエリを付ける必要はありません。',
              en: 'CSS an `.mdx` file imports is linked in the HTML of the pages that render the file and of no other, as a `.tsx` module’s is. The import needs no query.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'CSSは、モジュールがexportした部品に載って運ばれます。CSSをimportして部品の表（`components`）だけをexportするモジュールは、ほかのモジュールがその表で描いても、CSSをページに届けません。表を使って描く部品を、CSSをimportするモジュールからexportします。',
              en: 'The CSS rides on the components a module exports. A module that imports CSS and exports only a table of components (`components`) carries none of it to a page that another module renders with the table. Export a component that renders with the table from the module that imports the CSS.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="prefetch"
        title={text({ ja: 'リンク先の先読み', en: 'Prefetching links' })}
      >
        <CodeBlock
          code={PREFETCH}
          lang="tsx"
          marks={{ 1: 'highlight', 3: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: 'リンクにポインターを合わせると、クライアントのランタイムがリンク先のペイロードを取得します。リンクにフォーカスが移ったときと、押し始めたときも同じです。設定は要りません。コンポーネントライブラリが描いた`<a>`も含めて、ページの中のすべての`<a>`が対象です。次のリンクは先読みしません。',
              en: 'When a pointer moves onto a link, the client runtime fetches the payload of the page it points to. Focusing the link or starting a press on it does the same. There is nothing to set up: every `<a>` on the page counts, including the ones a component library renders. These links are not prefetched:',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '別のoriginや、Viteの`base`の外へのリンク',
              en: 'one to another origin, or outside Vite’s `base`',
            }),
            text({
              ja: '`download`が付いたリンクと、`_self`以外の`target`が付いたリンク',
              en: 'one with `download`, or with a `target` other than `_self`',
            }),
            text({
              ja: '今表示しているページへのリンク',
              en: 'one to the page on screen',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、主なポインターが粗い端末（`(pointer: coarse)`）のとき、画面に入ったリンクも先読みします。文書の`load`イベントのあと、画面に1秒とどまったリンクを、入った順に1つずつ低い優先度で取得します。番が来る前に画面から出たリンクは飛ばします。ページの切り替えを読み込んでいるあいだは新しく取得せず、ほかのページへの先読みは取り消します。取り消したリンクは、次のページが表示されてから最初に取得し直します。',
              en: 'Under static mode, where the primary pointer is coarse (`(pointer: coarse)`), the links on screen are prefetched too. Once the document’s `load` event has fired, each link that has stayed on screen for a second is fetched, one at a time in the order they came into view, at low priority. A link that leaves the screen before its turn is passed over. While a page change loads, nothing more is fetched, and a prefetch on its way to another page is cancelled. That link is fetched first once the next page shows.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '先読みを止めるには、リンクかそれを囲む要素に`data-k8ordo-prefetch="false"`を付けます。描画の重いページへのリンクや、スマートフォンでスクロールしていく長い一覧に使います。いちばん近い要素の値が使われるので、止めた範囲の中のリンクに`"true"`を付ければ、そのリンクだけを先読みに戻せます。',
              en: 'To stop prefetching, mark the link or any element around it `data-k8ordo-prefetch="false"`. Use it for links to pages that are expensive to render, or for a long list a visitor scrolls through on a phone. The nearest element carrying the attribute decides, so `"true"` brings one link back inside a region that opted out.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、画面に入ったリンクは先読みしません。スクロールで通り過ぎたリンクの数だけ、サーバーで描画することになるためです。先読みしたページは、そのページへの次の遷移で1回だけ使われます。使えるのは取得を始めてから30秒以内で、過ぎると遷移のときに取り直します。Server Actionの結果を受け取ったときも、先読みしたものはすべて捨てます。',
              en: 'Under server mode the links on screen are not prefetched: every link a visitor scrolls past would be a render on the server. A prefetched page is used once, by the next navigation to it, and only within 30 seconds of the fetch starting. After that the navigation fetches it again. A Server Action’s result drops everything prefetched too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、取得したページを持ち続けます。ページは次のデプロイまで変わらないファイルだからです。先読みしたページ、遷移で取得したページ、最初に開いたページは、そのページへのどの遷移でも使われます。戻るや進むでも、ホストから取り直しません。タブが持つのは、最近使った50ページまでです。届いている途中で離れたページも、最後まで受け取ります。戻ったときに一部が欠けることはありません。`vite dev`ではどちらのモードでもリクエストごとに描き、serverモードと同じ扱いになります。',
              en: 'Under static mode a page is a file that stays the same until the next deploy, so the pages fetched are kept. A page prefetched, one a navigation fetched, and the page first opened are each used by every navigation to them, going back and forward included, without asking the host again. The tab keeps the 50 pages it used most recently. A page left while it was still arriving goes on arriving, so going back to it shows it whole. Under `vite dev` pages are rendered per request in either mode, and are kept as under server mode.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、ビルドが`client-files.json`も書きます。ページごとに、Client Componentが読み込むスクリプトとスタイルシート、Server Componentが読み込むスタイルシートを並べたもので、どのページも読み込むものは除きます。ランタイムは文書が動き始めたら、これを低い優先度で1回読みます。ページのペイロードを頼むと同時に、そのページのファイルもペイロードと同じ優先度で取り始めます。スクリプトは`<link rel="modulepreload">`で、スタイルシートは`<link rel="preload" as="style">`で取ります。ペイロードがファイルを名指すのを待たないので、1往復早く取り始められます。画面に入ったリンクの先読みは、この一覧を読み終えてから始めます。スタイルシートが当たるのは、これまでどおりそのページを表示するときで、ページはそれが届くのを待ってから切り替わります。シェルが答える値のように一覧に無いページは、一覧が無いときと同じように読み込みます。',
              en: 'A static build also writes `client-files.json`: for each page, the scripts and stylesheets its Client Components load and the stylesheets its Server Components load, less those every page loads. The runtime reads it once, at low priority, after the document starts. Whenever it asks for a page’s payload, it starts fetching that page’s files at the same moment and at the same priority — scripts with `<link rel="modulepreload">`, stylesheets with `<link rel="preload" as="style">` — instead of waiting a round trip for the payload to name them. The links on screen are prefetched only once the list has been read. A stylesheet still applies only once the page that uses it is shown, and the page waits for it to arrive. A page the list leaves out, such as a value a shell answers, loads as it would without the list.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'ブラウザのSpeculation Rulesと、データセーバーの有無を読むNetwork Information APIは使いません。どちらもBaselineに入っていないためです。',
                en: 'Neither the browser’s Speculation Rules nor the Network Information API, which would say whether a visitor saves data, is used: neither is Baseline.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={text({
          ja: 'このサイトは`@k8ordo/framework`のstaticモードで動いているので、リンクにポインターを合わせると`index.rsc`を実際に取得し、下の一覧に表示します。',
          en: 'This site runs on `@k8ordo/framework` in static mode, so pointing at a link really fetches its `index.rsc` and shows it in the list below.',
        })}
        id="prefetch-demo"
        steps={[
          text({
            ja: '「パラメータのページ」にポインターを合わせると、一覧にそのページの`index.rsc`が加わります。',
            en: 'Point at “The parameters page”. Its `index.rsc` joins the list.',
          }),
          text({
            ja: '「デプロイのページ」は`data-k8ordo-prefetch="false"`の中にあるので、ポインターを合わせても一覧は増えません。',
            en: '“The deploy page” sits inside `data-k8ordo-prefetch="false"`, so pointing at it adds nothing.',
          }),
          text({
            ja: '「パラメータのページ」にもう一度合わせても、一覧は増えません。このサイトはstaticモードなので、一度取得したページを持ち続けます。',
            en: 'Point at “The parameters page” again. Nothing is added: this site runs in static mode, so a page fetched once is kept.',
          }),
          text({
            ja: 'スマートフォンなどタッチの画面で開くと、ポインターを合わせなくても、画面に入ったリンクから順に一覧に加わります。',
            en: 'Open this page on a touch screen. The links join the list as they come into view, with nothing pointed at.',
          }),
          text({
            ja: 'ヘッダーやサイドバーにある、ほかのページへのリンクに合わせても、同じように一覧に加わります。',
            en: 'Point at a link to another page in the header or the sidebar. It joins the list the same way.',
          }),
        ]}
        title={text({ ja: '先読みのデモ', en: 'Prefetch demo' })}
      >
        <PrefetchDemo />
      </Playground>
    </DocPage>
  );
}
