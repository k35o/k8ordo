import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { InstallCommand } from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const CATALOG = `import 'server-only';

export type Product = { id: number; name: string };

const products: readonly Product[] = [
  { id: 1, name: 'Lamp' },
  { id: 2, name: 'Desk' },
];

export const listProducts = async (): Promise<readonly Product[]> =>
  products;`;

const PRODUCTS = `import { href } from '@k8ordo/framework';

import { listProducts } from '../../lib/catalog.server';

export default async function ProductsPage() {
  const products = await listProducts();
  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <a href={href('/products/:id', { id: product.id })}>
            {product.name}
          </a>
        </li>
      ))}
    </ul>
  );
}`;

const COUNTER = `'use client';

import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button
      onClick={() => {
        setCount(count + 1);
      }}
      type="button"
    >
      {count}
    </button>
  );
}`;

const HOME = `import { Counter } from '../components/counter';

export default function HomePage() {
  return (
    <>
      <h1>Home</h1>
      <Counter />
    </>
  );
}`;

const LAYOUT = `import { field } from '@k8ordo/field';
import type { LayoutProps } from '@k8ordo/framework';

import { ShopShell } from '../../components/shop-shell';

export const params = field.object({
  shop: field.enum(['tokyo', 'osaka']),
});

export default function ShopLayout({
  params: { shop },
  children,
}: LayoutProps<'/:shop'>) {
  return <ShopShell shop={shop}>{children}</ShopShell>;
}`;

const SHELL = `'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';

type Props = { shop: string; children: ReactNode };

export function ShopShell({ shop, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div data-shop={shop}>
      <button onClick={() => setOpen(!open)} type="button">
        Cart
      </button>
      {open ? <aside>…</aside> : null}
      {children}
    </div>
  );
}`;

const BROWSER = `'use client';

import { Suspense, use } from 'react';
import { browser } from 'react-dom';

function SavedDraft() {
  use(browser('the draft is in localStorage'));
  const draft = localStorage.getItem('draft') ?? '';
  return <textarea defaultValue={draft} />;
}

export function Editor() {
  return (
    <Suspense fallback={<p>Loading the draft…</p>}>
      <SavedDraft />
    </Suspense>
  );
}`;

const SERVER_ONLY = `'server-only' cannot be imported in client build ('ssr' environment):
 imported by src/lib/catalog.server.ts
  imported by src/components/counter.tsx
   imported by virtual:vite-rsc/client-references`;

const WHERE = `'use client';

import { useMatch, usePathname } from '@k8ordo/framework';

export function Where() {
  const pathname = usePathname();
  const inProducts = useMatch('/products/*') !== null;
  return <p data-products={inProducts}>{pathname}</p>;
}`;

export default function FrameworkBoundariesPage() {
  const see = text({ ja: 'を見てください。', en: '.' });
  // 2つの文を1つの段落に並べるときの区切り。英語だけ空白が要る
  const sentenceGap = text({ ja: '', en: ' ' });

  return (
    <DocPage
      introduction={text({
        ja: 'Reactのディレクティブで、サーバーで動くコードとブラウザで動くコードを書き分けます。Client Componentに渡せる値と、サーバー専用のモジュールをクライアントに含めない方法も分かります。',
        en: 'React’s directives say which code runs on the server and which in the browser. You will also see what a Client Component can receive, and how to keep a server-only module off the client.',
      })}
      path="/:locale/framework/boundaries"
    >
      <DocSection
        id="server"
        title={text({ ja: 'Server Component', en: 'Server Components' })}
      >
        <CodeBlock
          code={CATALOG}
          lang="ts"
          marks={{ 1: 'highlight' }}
          title="src/lib/catalog.server.ts"
        />
        <CodeBlock
          callouts={{
            5: text({
              ja: 'Server Componentは`async`にできる',
              en: 'A Server Component can be `async`',
            }),
          }}
          code={PRODUCTS}
          lang="tsx"
          marks={{ 5: 'highlight', 6: 'highlight' }}
          title="src/routes/products/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ディレクティブの無いファイルは、Server Componentです。データを直接読めます。ブラウザに送られるのは描画した結果だけで、コードは送られません。',
              en: 'A file with no directive is a Server Component. It reads data directly. Only what it rendered is sent to the browser, never its code.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Server Componentが動く時点は、モードで違います。staticモードではビルドのときに動きます。ページごとに1回描画し、その結果が`index.html`と`index.rsc`になります。serverモードではリクエストのたびに動き、その時点のデータを読みます。`vite dev`では、どちらのモードもリクエストごとに動きます。',
              en: 'When a Server Component runs depends on the mode. In static mode it runs at build time. Each page is rendered once, and the result becomes `index.html` and `index.rsc`. In server mode it runs on every request and reads the data as it is at that moment. With `vite dev` it runs on every request in either mode.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="client"
        title={text({ ja: "`'use client'`", en: "`'use client'`" })}
      >
        <CodeBlock
          code={COUNTER}
          lang="tsx"
          marks={{ 1: 'highlight' }}
          title="src/components/counter.tsx"
        />
        <CodeBlock
          code={HOME}
          lang="tsx"
          marks={{ 1: 'highlight', 7: 'highlight' }}
          title="src/routes/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "ブラウザで動かすコンポーネントは、ファイルの先頭に`'use client'`を書きます。Server Componentからは、ほかのモジュールと同じようにimportします。ブラウザに送られるのは、そのコンポーネントとそれがimportするものだけです。",
              en: "A component that runs in the browser starts its file with `'use client'`. A Server Component imports it like any other module. Only that component, and what it imports, is sent to the browser.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Client Componentも、サーバー側で一度HTMLに描画されてから、ブラウザでハイドレーションされます。`localStorage`のようにサーバーで読めない値の読み方は、下の「ブラウザだけの値」を見てください。',
              en: 'A Client Component is also rendered to HTML on the server first, then hydrated in the browser. For a value the server cannot read, such as `localStorage`, see “Browser-only values” below.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`'use server'`は、ブラウザから呼べるサーバーの関数を宣言します。ブラウザに送ってはいけないモジュールに付ける`server-only`とは役割が違います。serverモードだけで使え、staticモードではビルドと`vite dev`が拒みます。書き方は",
              en: "`'use server'` declares a server function the browser can call. It is different from `server-only`, which a module imports so it is never sent to the browser. It works in server mode only; in static mode the build and `vite dev` refuse it. See ",
            })}
          </Rich>
          <PageLink path="/:locale/framework/actions" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="props"
        title={text({ ja: '渡せるprops', en: 'Props you can pass' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'Server ComponentからClient Componentへ渡すpropsはシリアライズされるので、渡せる値は次のものに限られます。',
              en: 'Props from a Server Component to a Client Component are serialized, so only these values can be passed:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: 'プリミティブ：文字列と数値、真偽値。`null`と`Date`も渡せます',
              en: 'Primitives: strings, numbers and booleans, plus `null` and `Date`',
            }),
            text({
              ja: 'コレクション：プレーンなオブジェクトと配列、`Map`、`Set`',
              en: 'Collections: plain objects and arrays, `Map` and `Set`',
            }),
            text({
              ja: '`Promise`：Client Componentが`use()`で待てます',
              en: '`Promise`: the Client Component can wait on it with `use()`',
            }),
            text({
              ja: 'JSX：Server Componentが描画した`children`も渡せます',
              en: 'JSX: including `children` a Server Component rendered',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: "関数とクラスのインスタンスは渡せません。関数を渡すと、そのページの描画がReactのエラー（`Functions cannot be passed directly to Client Components`）で失敗します。staticモードではビルドできません。例外はServer Actionで、serverモードでは`'use server'`の関数を参照として渡せます。",
              en: "Functions and class instances cannot be passed. Passing a function fails the page’s render with React’s error `Functions cannot be passed directly to Client Components`. In static mode the build stops. A Server Action is the exception: in server mode a `'use server'` function is passed as a reference.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="shell"
        title={text({ ja: 'レイアウトの分割', en: 'Splitting a layout' })}
      >
        <CodeBlock
          callouts={{
            6: text({
              ja: '宣言はここに置く',
              en: 'The declaration lives here',
            }),
          }}
          code={LAYOUT}
          lang="tsx"
          marks={{ 6: 'highlight', 14: 'highlight' }}
          title="src/routes/[shop]/layout.tsx"
        />
        <CodeBlock
          code={SHELL}
          lang="tsx"
          marks={{ 1: 'highlight' }}
          title="src/components/shop-shell.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`params`は、`'use client'`の無いファイルからしかexportできません。一方、フックやプロバイダを使うレイアウトはClient Componentです。両方が要るときは、宣言を持つ`layout.tsx`と、それが描画するClient Componentに分けます。",
              en: "`params` can only be exported from a file without `'use client'`, while a layout that uses hooks or providers is a Client Component. When you need both, split the layout into a `layout.tsx` that holds the declaration and a Client Component it renders.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーで描画した`children`は、JSXとしてClient Componentに渡せます。',
              en: 'The `children` rendered on the server are passed to the Client Component as JSX.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="browser"
        title={text({ ja: 'ブラウザだけの値', en: 'Browser-only values' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: '`SavedDraft`はブラウザでだけ描画される',
              en: '`SavedDraft` renders only in the browser',
            }),
            14: text({
              ja: 'サーバー側の描画ではここが表示される',
              en: 'What the server render shows',
            }),
          }}
          code={BROWSER}
          lang="tsx"
          marks={{ 7: 'highlight', 14: 'highlight' }}
          title="src/components/editor.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`localStorage`や訪問者のタイムゾーンのように、ブラウザにしか無い値を読むClient Componentは、`react-dom`の`browser()`を`use()`に渡します。`typeof window`の分岐や、マウント済みかどうかのフラグは要りません。',
              en: 'A Client Component that reads something only a browser has, such as `localStorage` or the visitor’s time zone, passes `browser()` from `react-dom` to `use()`. No `typeof window` check or “mounted” flag is needed.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバー側の描画は、HTMLに`fallback`を残します。ブラウザはハイドレーションの後に、そのコンポーネントを描画します。これは失敗ではないので、ビルドのエラーにはならず、ログにも何も出ません。',
              en: 'The server render leaves the `fallback` in the HTML, and the browser renders the component after hydration. That is not a failure: the build does not stop, and nothing is logged.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '上に`<Suspense>`が無いと、サーバー側の描画が`The server render could not complete because client rendering was requested outside a Suspense boundary`で失敗します。',
                en: 'Without a `<Suspense>` above it, the server render fails with `The server render could not complete because client rendering was requested outside a Suspense boundary`.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="server-only"
        title={text({ ja: '`server-only`', en: '`server-only`' })}
      >
        <InstallCommand packages="server-only" />
        <CodeBlock code={SERVER_ONLY} lang="text" title="vite build" />
        <p>
          <Rich>
            {text({
              ja: '`server-only`はアプリの依存に入れます。ビルドはインストールしなくても通りますが、TypeScriptの型検査には必要です。',
              en: '`server-only` goes in the application’s dependencies. The build passes without installing it, but TypeScript’s type check needs it.',
            })}
          </Rich>
          {sentenceGap}
          <Rich>
            {text({
              ja: '秘密の値やデータベースのクライアントを持つモジュールは、先頭で`server-only`をimportします。このモジュールがクライアントのバンドルに入ると、上のエラーになり、ビルドできません。エラーには、そのモジュールに至ったimportの連鎖がすべて並びます。',
              en: 'A module that holds secrets or a database client imports `server-only` at the top. If the module ends up in the client bundle, the build stops with the error above, which lists the whole chain of imports that led to it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '間に何段のモジュールを挟んでも、同じエラーになります。こうしたファイルは`*.server.ts`と名付けると、開かなくてもサーバー専用だと分かります。',
              en: 'However many modules sit in between, the build stops with the same error. Naming such a file `*.server.ts` tells a reader it is server-only without opening it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="where"
        title={text({ ja: 'ブラウザでのURL', en: 'The URL in the browser' })}
      >
        <CodeBlock
          code={WHERE}
          lang="tsx"
          marks={{ 3: 'highlight', 6: 'highlight', 7: 'highlight' }}
          title="src/components/where.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'このフレームワークでは、ブラウザはルート表を持たず、ページのコンポーネントツリーをサーバーから受け取ります。そのため、`useParams()`は`@k8ordo/framework`からexportしていません。',
              en: 'In this framework the browser holds no route table and receives the page’s component tree from the server. So `@k8ordo/framework` does not export `useParams()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページは`params`をpropsで受け取り、Client Componentには必要な値をpropsで渡します。今のURLは`usePathname()`で読みます。今のURLが`/products/*`のようなパターンに合うかは、`useMatch()`で調べます。',
              en: 'A page receives `params` as props and passes what a Client Component needs down as props. `usePathname()` returns the current URL. `useMatch()` tells whether it matches a pattern such as `/products/*`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="search" title={text({ ja: 'クエリ', en: 'The query' })}>
        <p>
          <Rich>
            {text({
              ja: 'フレームワークが扱うのは、URLのpathnameまでです。`?`から後ろのクエリは`@k8ordo/state`が読みます。ページはクエリを受け取らず、Client Componentの`useAppState`が読みます。',
              en: 'The framework handles the URL up to its pathname. The query after the `?` is read by `@k8ordo/state`. A page does not receive the query; `useAppState` reads it, in a Client Component.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、フレームワークがリクエストのクエリをどのページの状態にも渡します。サーバー側の描画もハイドレーションも、URLの値を使います。',
              en: 'In server mode, the framework seeds every page’s states with the request’s query. The server render and the hydration both use the URL’s values.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、ファイルはリクエストを受けずに描画されます。サーバー側の描画には`url`の置き場所の既定値が使われ、ハイドレーションで実際のURLの値に変わります。',
              en: 'In static mode, a file is rendered without a request. The server render shows the defaults of the `url` slot, and the real URL takes over on hydration.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'クエリだけが変わってもページは変わらないので、再マウントもスクロールの移動も起きません。戻ると進むでは、そのエントリを離れたときの位置に戻ります。',
              en: 'Changing only the query does not change the page: nothing remounts, and the scroll position stays. Back and forward return to where that entry was left.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードには例外があり、`search`をexportしたページは宣言で読んだクエリを`search`として受け取ります。書き方は',
              en: 'In server mode there is one exception: a page that exports `search` receives the query, read through its declaration, as `search`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{see}</Rich>
          {sentenceGap}
          <Rich>
            {text({
              ja: 'staticモードで`search`をexportすると、`static build cannot hand a page the search`で始まるエラーになり、ビルドできません。`vite dev`も同じです。検索や絞り込みを作るなら、JavaScriptが読み込まれる前から動くGETのフォームが向いています。書き方は',
              en: 'In static mode, a page that exports `search` stops the build with an error starting `static build cannot hand a page the search`, and `vite dev` refuses it too. For search and filtering, a GET form, which works before JavaScript loads, is the right fit. See ',
            })}
          </Rich>
          <PageLink path="/:locale/form/search" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
