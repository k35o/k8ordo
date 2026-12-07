import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const ROUTES = `import { defineRoutes } from '@k8ordo/router';

import { Home } from './pages/home';
import { NotFound } from './pages/not-found';
import { ProductList } from './pages/product-list';
import { ProductPage } from './pages/product-page';

export const routes = defineRoutes({
  '/': Home,
  '/products': ProductList,
  '/products/:id': ProductPage,
  '/*': NotFound,
});

declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}`;

const MAIN = `import { Router } from '@k8ordo/router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { routes } from './routes';

const root = document.querySelector('#root');
if (root === null) throw new Error('#root is missing');

createRoot(root).render(
  <StrictMode>
    <Router routes={routes} />
  </StrictMode>,
);`;

const PRODUCT_LIST = `import { href } from '@k8ordo/router';

const products = [
  { id: '1', name: 'Desk lamp' },
  { id: '2', name: 'Notebook' },
];

export function ProductList() {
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

const PRODUCT_PAGE = `import { href, useParams } from '@k8ordo/router';

export function ProductPage() {
  const { id } = useParams('/products/:id');

  return (
    <article>
      <h1>Product {id}</h1>
      <a href={href('/products')}>Back to the list</a>
    </article>
  );
}`;

export default function RouterGetStartedPage() {
  return (
    <DocPage
      introduction={text({
        ja: '商品の一覧と商品ごとのページを持つ、ViteとReactのアプリを例にします。ルート表を書いてブラウザに表示し、ページ同士をリンクでつなぎます。',
        en: 'The example is a Vite and React shop with a product list and a page per product. Write a route table, render it in the browser, and link the pages together.',
      })}
      path="/:locale/router/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/router" />
        <p>
          <Rich>
            {text({
              ja: 'ナビゲーションにはブラウザのNavigation APIを、パスの照合にはURLPatternを使います。polyfillもフォールバックもありません。',
              en: "Navigation goes through the browser's Navigation API and matching through URLPattern. There is no polyfill and no fallback.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="table"
        title={text({ ja: 'ルート表の定義', en: 'Defining the route table' })}
      >
        <CodeBlock
          callouts={{
            11: text({
              ja: '`:id`はパスの1区間を受け取るparam',
              en: '`:id` is a param that takes one segment of the path',
            }),
            12: text({
              ja: '上のどのパターンにも合わないパスを受ける',
              en: 'Takes any path no pattern above it matched',
            }),
            17: text({
              ja: '表の型を登録する',
              en: 'Registers the table’s type',
            }),
          }}
          code={ROUTES}
          lang="ts"
          marks={{ 11: 'highlight', 12: 'highlight', 17: 'highlight' }}
          title="src/routes.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'アプリで開けるパスと、そのパスで表示するページを`defineRoutes`に書きます。キーがパスのパターンで、値がページのコンポーネントです。ページは`props`を受け取らないReactコンポーネントです。',
              en: 'List each path the app serves and the page shown there in `defineRoutes`. A key is a path pattern, and its value is the page component. A page is a React component that takes no `props`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`/products/42`を開くと`ProductPage`が表示され、`id`は`'42'`です。パターンは上から順に照合するので、`/*`は最後に置きます。",
              en: "At `/products/42`, `ProductPage` is shown and `id` is `'42'`. Patterns are tried from the top down, so `/*` goes last.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`declare module`で表の型を`Register`に登録すると、`href`や`useParams`に渡すパターンが表と照合されます。登録が無いと、パターンを渡したところが型エラーになります。',
              en: 'Registering the table’s type on `Register` with `declare module` checks every pattern handed to `href` or `useParams` against the table. Without it, every pattern is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページを移ってもレイアウトは作り直されず、`<Outlet />`の中だけが切り替わります。レイアウトやルートグループの書き方は',
              en: 'Moving between pages keeps layouts mounted and swaps only what is inside `<Outlet />`. Layouts and route groups are covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/router/routes" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="mount"
        title={text({ ja: 'ルーターの設置', en: 'Mounting the router' })}
      >
        <CodeBlock
          code={MAIN}
          lang="tsx"
          marks={{ 12: 'highlight' }}
          title="src/main.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`createRoot`で描画する最上位に`<Router>`を置き、ルート表を渡します。`<Router>`はブラウザで開いているパスを表と照合し、合ったページを表示します。',
              en: "Render `<Router>` at the top of the app and hand it the route table. It matches the browser's current path against the table and shows the matching page.",
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`<Router>`はブラウザの中で表示するアプリで使います。サーバーで描画する場合やビルド時に生成する場合は、',
                en: '`<Router>` is for an app that renders in the browser. To render on a server or generate pages at build time, use ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/framework/get-started">
              <code>@k8ordo/framework</code>
            </LocaleAnchor>
            <Rich>{text({ ja: 'を使います。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection id="link" title={text({ ja: 'リンク', en: 'Links' })}>
        <CodeBlock
          callouts={{
            13: text({
              ja: '`id`を渡し忘れると型エラーになる',
              en: 'Leaving out `id` is a type error',
            }),
          }}
          code={PRODUCT_LIST}
          lang="tsx"
          marks={{ 13: 'highlight' }}
          title="src/pages/product-list.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'リンク先は`href`にパターンとparamを渡して作ります。paramの型はパターンの文字列から推論されます。',
              en: 'Build a link target by handing `href` the pattern and its params. The param types are inferred from the pattern string.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リンクはただの`<a>`です。押されたときにブラウザが知らせるナビゲーションを`<Router>`が受け取るので、ページ全体は読み込み直されません。',
              en: 'A link is a plain `<a>`. `<Router>` intercepts the navigation the browser reports when it is followed, so the document is not reloaded.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="params"
        title={text({ ja: 'paramの読み取り', en: 'Reading params' })}
      >
        <CodeBlock
          callouts={{
            4: text({
              ja: '自分のパターンを渡してparamを読む',
              en: 'Reads the param by the page’s own pattern',
            }),
          }}
          code={PRODUCT_PAGE}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/pages/product-page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページの側では、`useParams`に自分のパターンを渡してparamを読みます。どちらのファイルもルート表をimportしません。',
              en: 'The page reads its params by handing `useParams` its own pattern. Neither file imports the route table.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'パターンとparamの型検査の詳細は',
              en: 'For how patterns and params are checked, see ',
            })}
          </Rich>
          <PageLink path="/:locale/router/typed-paths" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
