import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const LOADING = `export const routes = defineRoutes({
  '/products': {
    layout: ProductsLayout,
    loading: ProductsLoading,
    children: {
      '/': lazy(() => import('./pages/product-list')),
      '/:id': lazy(() => import('./pages/product-page')),
    },
  },
});`;

const ERROR_TABLE = `export const routes = defineRoutes({
  '/products': {
    layout: ProductsLayout,
    error: ProductsError,
    children: { '/': ProductList, '/:id': ProductPage },
  },
});`;

const ERROR = `import type { ErrorProps } from '@k8ordo/router';

export function ProductsError({ reset }: ErrorProps) {
  return (
    <div role="alert">
      <p>Something went wrong.</p>
      <button onClick={reset} type="button">
        Try again
      </button>
    </div>
  );
}`;

const NOT_FOUND_PAGE = `import { notFound, useParams } from '@k8ordo/router';
import { use } from 'react';

import { productOf } from '../lib/products';

export function ProductPage() {
  const { id } = useParams('/products/:id');
  const product = use(productOf(id));
  if (product === undefined) notFound();
  return <h1>{product.name}</h1>;
}`;

const NOT_FOUND_ERROR = `import { isNotFound } from '@k8ordo/router';
import type { ErrorProps } from '@k8ordo/router';

export function ProductsError({ error, reset }: ErrorProps) {
  if (isNotFound(error)) return <p>No such product.</p>;
  return (
    <button onClick={reset} type="button">
      Try again
    </button>
  );
}`;

export default function RouterBoundariesPage() {
  const loadingTitle = text({ ja: '読み込み中', en: 'Loading' });
  const errors = text({ ja: 'エラー', en: 'Errors' });
  const pagesNotFound = text({
    ja: '見つからないページ',
    en: 'Pages not found',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'ページを読み込んでいるあいだの表示と、エラーのときの表示を、対応表の枝に付けます。',
        en: 'Give a branch of the table what shows while its pages load, and what shows when one fails.',
      })}
      path="/:locale/router/boundaries"
    >
      <LearnSection id="loading" title={loadingTitle}>
        <CodeCard code={LOADING} lang="ts" marks={[4]} title="src/routes.ts" />
        <p>
          <Rich>
            {text({
              ja: '`loading`に渡したコンポーネントは、`<Suspense>`の`fallback`として`ProductsLayout`の中に置かれます。',
              en: 'The component given as `loading` becomes the fallback of a `<Suspense>` inside `ProductsLayout`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`ProductsLoading`が出るのは、`/products`の下のページを最初に開いたときと、`/products`の外から移ってきたときです。例では、`lazy`のページのコードを読み込むあいだ表示されます。',
              en: '`ProductsLoading` shows on the first load of a page under `/products`, and on a page change into `/products` from outside it. Here, it shows while a `lazy` page’s code loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products`から`/products/42`へ移るときは、`ProductsLoading`を表示しません。次のページの準備ができるまで、現在のページが表示されたままです。',
              en: 'Moving from `/products` to `/products/42` shows no `ProductsLoading`. The current page stays on screen until the next one is ready.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="error" title={errors}>
        <CodeCard
          code={ERROR_TABLE}
          lang="ts"
          marks={[4]}
          title="src/routes.ts"
        />
        <CodeCard
          code={ERROR}
          lang="tsx"
          marks={[7]}
          title="src/pages/products-error.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`/products`の下のページがレンダー中にエラーを投げると、ページの代わりに`ProductsError`が表示されます。`ProductsError`は`ProductsLayout`の中に表示されるので、レイアウトは画面に残ります。',
              en: 'When a page under `/products` throws as it renders, `ProductsError` shows in its place. It shows inside `ProductsLayout`, so the layout stays on screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`reset`を呼ぶと、エラーを消して同じページを再レンダーします。',
              en: 'Calling `reset` clears the error and renders the same page again.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのページへ移ると、エラーは消えます。`/products`の下のページどうしで移るときは、レイアウトがマウントされたまま残ります。',
              en: 'Moving to another page clears the error. Between pages under `/products`, the layouts stay mounted.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`error`を付けた枝の下の`lazy`のページは、最初に開いたときに上の枝の`loading`を表示しません。コードを読み込むあいだ、画面は空のままです。読み込み中の表示が要るときは、`error`と同じ枝に`loading`も付けます。',
              en: 'A `lazy` page below a branch with `error` shows no `loading` of a branch above when it first opens, and the screen stays empty while its code loads. To show something meanwhile, give the branch with `error` a `loading` too.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="not-found" title={pagesNotFound}>
        <CodeCard
          code={NOT_FOUND_PAGE}
          lang="tsx"
          marks={[9, 10]}
          title="src/pages/product-page.tsx"
        />
        <CodeCard
          code={NOT_FOUND_ERROR}
          lang="tsx"
          marks={[5]}
          title="src/pages/products-error.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`notFound()`は、ページに表示するものが無いことを表すエラーを投げます。例では、`productOf(id)`が商品を返さなかったときに呼びます。',
              en: '`notFound()` throws an error that says the page has nothing to show. Here, it is called when `productOf(id)` finds no product.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`notFound()`の戻り値の型は`never`なので、その後の行では`product`が`undefined`ではない型になります。',
              en: '`notFound()` returns `never`, so on the lines after it `product` is no longer `undefined`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<Router>`を使うアプリでは、このエラーもほかのエラーと同じく`ProductsError`が受け取ります。`isNotFound`で、`notFound()`のエラーかどうかを見分けます。',
              en: 'Under `<Router>`, `ProductsError` catches it like any other error. `isNotFound` tells it apart.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'を使うアプリでは、ページのファイルから一番近い`not-found.tsx`がステータス404で表示されます。',
              en: ' answers it with the nearest `not-found.tsx`, under a 404 status.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
