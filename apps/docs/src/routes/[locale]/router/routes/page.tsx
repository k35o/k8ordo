import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const PARAMS = `export const routes = defineRoutes({
  '/': Home,
  '/products/:id': ProductPage,
});`;

const PRODUCT_PAGE = `import { useParams } from '@k8ordo/router';

export function ProductPage() {
  const { id } = useParams('/products/:id');
  return <h1>Product {id}</h1>;
}`;

const LAYOUT = `export const routes = defineRoutes({
  '/': Home,
  '/products': {
    layout: ProductsLayout,
    children: {
      '/': ProductList,
      '/:id': ProductPage,
    },
  },
});`;

const PRODUCTS_LAYOUT = `import { Outlet } from '@k8ordo/router';

export function ProductsLayout() {
  return (
    <section>
      <ProductsNav />
      <Outlet />
    </section>
  );
}`;

const GROUP = `export const routes = defineRoutes({
  '/(shop)': {
    layout: ShopLayout,
    children: { '/': Home, '/products': ProductList },
  },
  '/(account)': {
    layout: AccountLayout,
    children: { '/settings': Settings },
  },
});`;

const REST = `export const routes = defineRoutes({
  '/files/:path+': FileView,
});`;

const FILE_VIEW = `import { useParams } from '@k8ordo/router';

export function FileView() {
  const { path } = useParams('/files/:path+');
  return <h1>{path.join(' / ')}</h1>;
}`;

const ORDER = `export const routes = defineRoutes({
  '/products/new': NewProduct,
  '/products/:id': ProductPage,
  '/*': NotFound,
});`;

const OPTIONAL = `export const routes = defineRoutes({
  '/posts': PostList,
  '/posts/:id': PostPage,
});`;

export default function RouterRoutesPage() {
  const paramsText = text({ ja: 'パラメータ', en: 'Params' });
  const layoutsText = text({ ja: 'レイアウト', en: 'Layouts' });
  const groups = text({ ja: 'グループ', en: 'Groups' });
  const restParams = text({ ja: '残りのパス', en: 'Rest params' });
  const matchingOrder = text({
    ja: '照らし合わせる順番',
    en: 'Matching order',
  });
  const refusedPatterns = text({
    ja: '書けないパターン',
    en: 'Refused patterns',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'パラメータとレイアウト、グループ、残りのパスを表に書きます。',
        en: 'Write params, layouts, groups and rest params into the table.',
      })}
      path="/:locale/router/routes"
    >
      <LearnSection id="params" title={paramsText}>
        <CodeCard code={PARAMS} lang="ts" marks={[3]} title="src/routes.ts" />
        <CodeCard
          code={PRODUCT_PAGE}
          lang="tsx"
          marks={[4]}
          title="src/pages/product-page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'パスを`/`で分けた1つ1つを区切りと呼びます。`:`で始まる区切りは、パラメータになります。',
              en: 'Each part of a path between slashes is a segment. A segment that starts with `:` is a param.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useParams`は、パラメータを文字列で返します。`%20`のようにエンコードされた文字は、デコードしてから返します。',
              en: '`useParams` returns the params as strings, decoded from a spelling such as `%20`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`useParams`には、そのページのパターンを渡します。`ProductPage`は`/products/:id`のページなので、`useParams('/products/:id')`と書きます。",
              en: "Pass `useParams` the pattern of its own page. `ProductPage` is the page of `/products/:id`, so it calls `useParams('/products/:id')`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "ヘッダーのようにどのページにも出るコンポーネントでは、`useParams`を使えません。`/`を開いているときに`useParams('/products/:id')`を呼ぶと、パターンが現在のページと合わずにエラーになるためです。",
              en: "A component on every page, such as a header, cannot use `useParams`. Calling `useParams('/products/:id')` while `/` is open throws, because the pattern is not the current page’s.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'そうしたコンポーネントは`useMatch`で読みます。`useMatch`は、現在のパスがパターンに合うとパラメータを、合わないと`null`を返します。使い方は、',
              en: 'Such a component reads `useMatch` instead, which returns the params when the current path matches the pattern and `null` when it does not, as ',
            })}
          </Rich>
          <PageLink path="/:locale/router/links" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: ' shows.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="layout" title={layoutsText}>
        <CodeCard
          code={LAYOUT}
          lang="ts"
          marks={[4, 5, 6]}
          title="src/routes.ts"
        />
        <CodeCard
          code={PRODUCTS_LAYOUT}
          lang="tsx"
          marks={[7]}
          title="src/pages/products-layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`children`を持つ値は枝になり、`children`のページをまとめます。`layout`に渡したコンポーネントは、枝の下のどのページも囲みます。',
              en: 'A value with `children` is a branch that groups the pages in `children`. The component given as `layout` wraps every page below it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページは、レイアウトの`<Outlet />`の位置にレンダーされます。`children`の`/`は、`/products`そのもののページです。',
              en: 'The page renders where the layout puts `<Outlet />`. The `/` in `children` is the page of `/products` itself.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products`と`/products/42`を行き来しても、`ProductsLayout`はマウントされたまま残ります。',
              en: 'Moving between `/products` and `/products/42` keeps `ProductsLayout` mounted.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="group" title={groups}>
        <CodeCard code={GROUP} lang="ts" marks={[2, 6]} title="src/routes.ts" />
        <p>
          <Rich>
            {text({
              ja: '`/(name)`の形のキーはグループです。URLに区切りを足さずに、一部のページだけにレイアウトを付けられます。',
              en: 'A `/(name)` key is a group. It gives some pages a layout without adding a segment to the URL.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Settings`のパターンは`/settings`で、`(account)`は入りません。',
              en: 'The pattern of `Settings` is `/settings`, without `(account)`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="rest" title={restParams}>
        <CodeCard code={REST} lang="ts" marks={[2]} title="src/routes.ts" />
        <CodeCard
          code={FILE_VIEW}
          lang="tsx"
          marks={[4]}
          title="src/pages/file-view.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`:name+`は、1つ以上の区切りを受け取ります。値は、区切りごとにデコードした配列です。',
              en: 'A `:name+` takes one segment or more. Its value is an array, each segment decoded.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`/files/a%2Fb/c`では、`path`が`['a/b', 'c']`になります。`/files`には合いません。",
              en: "On `/files/a%2Fb/c`, `path` is `['a/b', 'c']`. It does not match `/files`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '残りのパスと`*`は、パターンの最後にだけ書けます。',
              en: 'A rest param and `*` go last in a pattern.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="order" title={matchingOrder}>
        <CodeCard code={ORDER} lang="ts" marks={[2, 4]} title="src/routes.ts" />
        <p>
          <Rich>
            {text({
              ja: 'パスは、表に書いた順にパターンと照らし合わせます。最初に合ったページが選ばれます。',
              en: 'A path is matched against the patterns in the order the table is written. The first fit wins.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products/new`を先に書くと、`/products/new`は`NewProduct`になり、`new`が`id`として読まれることはありません。',
              en: 'With `/products/new` written first, `/products/new` renders `NewProduct`, and `new` is never read as an `id`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/*`は、ほかのどれにも合わないパスを受けます。`/*`が無いと、表に合わないパスはブラウザが読み込み、サーバーの404になります。',
              en: '`/*` takes any path nothing else matches. Without it, the browser loads a path the table does not match, and the server answers 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '末尾の`/`は無視します。`/products/`は`/products`と同じです。',
              en: 'Trailing slashes are ignored: `/products/` is `/products`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="refused" title={refusedPatterns}>
        <CodeCard
          code={OPTIONAL}
          lang="ts"
          marks={[2, 3]}
          title="src/routes.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '文法に合わないパターンは、モジュールを読み込んだときにエラーになります。',
              en: 'A pattern outside the grammar fails when the module loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/posts/:id?`と書くと、`:id?`が文法に無いことと、書ける区切りの規則がエラーメッセージに出ます。',
              en: 'For `/posts/:id?`, the message says that `:id?` is not part of the grammar, followed by the rule for a segment.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '省略できるパラメータや正規表現は、書けません。パラメータを省略したいときは、上のようにパターンを2つ書きます。',
              en: 'There are no optional params and no regular expressions. Where a param may be left out, write two patterns, as above.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じパターンを2回書いても、エラーになります。',
              en: 'A pattern declared twice fails too.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
