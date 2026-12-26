import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const DIRS = `src/routes/
  layout.tsx
  page.tsx                   /
  about/page.tsx             /about
  products/[id]/page.tsx     /products/:id
  files/[...path]/page.tsx   /files/:path+
  (shop)/cart/page.tsx       /cart
  not-found.tsx              404`;

const LAYOUT = `import type { LayoutProps } from '@k8ordo/framework';

export default function ProductsLayout({
  children,
}: LayoutProps<'/products'>) {
  return (
    <section>
      <ProductsNav />
      {children}
    </section>
  );
}`;

const PARAMS = `import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({ id: field.integer({ min: 1 }) });

export default function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  return <h1>Product {id}</h1>;
}`;

const LINK = `import { href } from '@k8ordo/framework';

type Props = { id: number; name: string };

export function ProductLink({ id, name }: Props) {
  return <a href={href('/products/:id', { id })}>{name}</a>;
}`;

const ERROR = `'use client';

import type { ErrorProps } from '@k8ordo/framework';

export default function ProductsError({ reset }: ErrorProps) {
  return (
    <div role="alert">
      <p>Something went wrong.</p>
      <button onClick={reset} type="button">
        Try again
      </button>
    </div>
  );
}`;

const NOT_FOUND = `import { notFound } from '@k8ordo/framework';
import type { PageProps } from '@k8ordo/framework';

export default async function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  const product = await findProduct(id);
  if (product === undefined) notFound();
  return <h1>{product.name}</h1>;
}`;

const REDIRECT = `import type { RedirectTarget } from '@k8ordo/framework';

export default '/products' satisfies RedirectTarget;`;

const TITLE = `export default function AboutPage() {
  return (
    <>
      <title>About</title>
      <h1>About</h1>
    </>
  );
}`;

export default function FrameworkPagesPage() {
  const directories = text({ ja: 'ディレクトリ', en: 'Directories' });
  const layoutsText = text({ ja: 'レイアウト', en: 'Layouts' });
  const paramsText = text({ ja: 'パラメータ', en: 'Params' });
  const linksText = text({ ja: 'リンク', en: 'Links' });
  const errorsAndLoading = text({
    ja: 'エラーと読み込み中の表示',
    en: 'Errors and loading',
  });
  const notFoundText = text({
    ja: '見つからないページ',
    en: 'Pages not found',
  });
  const redirects = text({ ja: 'リダイレクト', en: 'Redirects' });
  const titles = text({ ja: 'タイトル', en: 'Titles' });
  return (
    <LearnPage
      introduction={text({
        ja: 'ディレクトリでURLを作り、レイアウトとパラメータ、エラーの表示を付けます。',
        en: 'Make URLs from directories, and give them layouts, params and error pages.',
      })}
      path="/:locale/framework/pages"
    >
      <LearnSection id="dirs" title={directories}>
        <CodeCard code={DIRS} lang="text" />
        <p>
          <Rich>
            {text({
              ja: '`src/routes/`のディレクトリの並びが、URLのパスになります。`page.tsx`はそのディレクトリのURLに答え、`about/page.tsx`は`/about`のページです。',
              en: 'The directories in `src/routes/` spell the URL’s path. A `page.tsx` answers its directory’s URL: `about/page.tsx` is the page of `/about`.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            () =>
              text({
                ja: "`[id]`はパラメータです。宣言が無ければ、`/products/42`の`id`は文字列の`'42'`です。",
                en: "`[id]` is a param. On `/products/42`, `id` is `'42'`.",
              }),
            () =>
              text({
                ja: '`[...path]`は、`/files/a/b`の`a/b`のように残りのパスをまとめて受け取ります。serverモードだけで使えます。',
                en: '`[...path]` takes the rest of the path, such as the `a/b` of `/files/a/b`. It works in server mode only.',
              }),
            () =>
              text({
                ja: '`(shop)`はグループで、URLのパスには入りません。中のページだけに、レイアウトを付けるときに使います。',
                en: '`(shop)` is a group and adds nothing to the URL’s path. It gives the pages inside a layout of their own.',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '`src/routes/`には、`page.tsx`や`layout.tsx`のような決まった名前のファイルだけを置きます。コンポーネントは`src/components/`に、ほかのモジュールは`src/lib/`に置きます。',
              en: '`src/routes/` holds route files only. Components go in `src/components/`, other modules in `src/lib/`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="layout" title={layoutsText}>
        <CodeCard
          code={LAYOUT}
          lang="tsx"
          marks={[9]}
          title="src/routes/products/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`layout.tsx`は、同じディレクトリとその下のページを`children`で受け取って囲みます。例のレイアウトは、`/products`と`/products/42`のページを囲みます。',
              en: '`layout.tsx` receives every page in and below its directory as `children`, and wraps them. This one wraps the pages of `/products` and `/products/42`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'レイアウトでimportしたCSSやコンポーネントは、その下のどのページでも読み込まれます。どのページにも要るCSSは、一番外側のレイアウトでimportします。',
              en: 'The CSS and components a layout imports load with every page below it. Import CSS every page needs in the root layout.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="params" title={paramsText}>
        <CodeCard
          code={PARAMS}
          lang="tsx"
          marks={[4, 7]}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`params`をexportすると、パラメータを宣言どおりの型で受け取ります。`/products/42`では、`id`は数の`42`です。',
              en: 'Export `params`, and the page receives its params typed as declared. On `/products/42`, `id` is the number `42`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '宣言に合わない`/products/abc`は、404になります。宣言の無いパラメータは、文字列のままです。',
              en: '`/products/abc`, which the declaration refuses, is a 404. A param nothing declares stays a string.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'レイアウトで`params`を宣言しても、レイアウトが受け取るパラメータは文字列のままです。',
              en: 'A layout receives its params as strings, whatever it declares.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'propの`params`がexportの`params`を隠さないように、`{ params: { id } }`と`id`まで分割代入して受け取ります。',
                en: 'Destructure one level down, `{ params: { id } }`, so the prop does not shadow the export.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="links" title={linksText}>
        <CodeCard
          code={LINK}
          lang="tsx"
          marks={[6]}
          title="src/components/product-link.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "リンクのURLは、`href`で作ります。`href('/products/:id', { id: 42 })`は、`/products/42`を返します。`params`で数と宣言したパラメータには、数を渡します。",
              en: "Build a link’s URL with `href`. `href('/products/:id', { id: 42 })` returns `/products/42`. A param declared as a number takes a number.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`src/i18n.ts`で',
              en: 'When `src/i18n.ts` exports `locales`, the locale set of ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/i18n">
            <InlineCode>@k8ordo/i18n</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のロケールの一覧`locales`をexportしていると、`href`はパスの`[locale]`に現在のロケールを入れます。',
              en: ', `href` fills `[locale]` in the path with the current locale.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ポインタがリンクに乗ったときや、リンクにフォーカスが移ったときに、リンク先のページを先に読み込みます。止めるときは、リンクかそれを囲む要素に`data-k8ordo-prefetch="false"`を付けます。',
              en: 'When a pointer moves onto a link or a link takes focus, the next page is fetched ahead. To stop it, mark the link or an element around it with `data-k8ordo-prefetch="false"`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="boundaries" title={errorsAndLoading}>
        <CodeCard
          code={ERROR}
          lang="tsx"
          marks={[1, 9]}
          title="src/routes/products/error.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`error.tsx`は、その下のページがレンダー中にエラーを投げたときに、レイアウトの中でページの代わりに出ます。',
              en: '`error.tsx` shows in place of the page, inside the layout, when a page below it throws as it renders.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`error.tsx`は`'use client'`のコンポーネントです。propの`reset`を呼ぶと、ページをもう一度レンダーします。",
              en: "`error.tsx` is a `'use client'` component. Calling its `reset` prop renders the page again in place.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '一番外側のレイアウトが投げたエラーは、どの`error.tsx`でも受けられません。`src/document-error.tsx`を置くと、ページ全体の代わりに出ます。',
              en: 'No `error.tsx` can catch what the outermost layout throws. Add `src/document-error.tsx`, and it shows in place of the whole page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '起きたエラーを記録するときは、`src/on-error.client.ts`と、serverモードでは`src/on-error.server.ts`に、エラーを受け取る関数を書きます。',
              en: 'To record the errors that happen, write a function that receives them in `src/on-error.client.ts`, and under server mode in `src/on-error.server.ts`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`loading.tsx`は、画面遷移で次のページを待つ間、レイアウトの中に出ます。',
              en: '`loading.tsx` shows inside the layout while a client navigation waits for the next page.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="not-found" title={notFoundText}>
        <CodeCard
          code={NOT_FOUND}
          lang="tsx"
          marks={[8]}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`notFound()`を呼ぶと、一番近い`not-found.tsx`が404で答えます。例では、`id`の商品が無いときに呼びます。',
              en: 'Call `notFound()`, and the nearest `not-found.tsx` answers with 404. Here it is called when no product has the `id`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`not-found.tsx`は、その下のどのページにも合わないURLにも答えます。',
              en: '`not-found.tsx` also answers every URL no page below it matches.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは`not-found.tsx`を1つしか置けず、`404.html`として書き出されます。',
              en: 'Static mode allows only one `not-found.tsx`, written as `404.html`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="redirect" title={redirects}>
        <CodeCard
          code={REDIRECT}
          lang="ts"
          marks={[3]}
          title="src/routes/old/redirect.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`redirect.ts`は、そのディレクトリのURLへのリクエストを別のURLへリダイレクトします。例では、`/old`へのリクエストを`/products`へリダイレクトします。',
              en: '`redirect.ts` sends a visitor at its directory’s URL to another URL. Here, a visit to `/old` goes on to `/products`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リダイレクト先には、このアプリのパスか、ほかのオリジンのURLを書きます。`satisfies RedirectTarget`を付けると、このアプリに無いパスは型エラーになります。',
              en: 'The target is a path of this application or a URL on another origin. With `satisfies RedirectTarget`, a path the application does not have is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは307で答え、`{ to: /products, permanent: true }`と書くと308で答えます。staticモードでは、リダイレクト先へ切り替わるページをビルドが書き出します。',
              en: 'Under server mode it answers 307, or 308 with `{ to: /products, permanent: true }`. Under static mode the build writes a page that moves on to the target.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="title" title={titles}>
        <CodeCard
          code={TITLE}
          lang="tsx"
          marks={[4]}
          title="src/routes/about/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページで`<title>`をレンダーすると、Reactが`<head>`へ移します。`<meta>`と`<link>`も同じです。',
              en: 'A page renders its `<title>`, and React moves it into `<head>`. The same goes for `<meta>` and `<link>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'メタデータのためのAPIはありません。`<title>`はページごとにレンダーし、一番外側のレイアウトではレンダーしません。',
              en: 'There is no metadata API. Each page renders its own `<title>`, and the root layout renders none.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'レイアウトとページの両方でレンダーすると、`<title>`は2つになります。',
              en: 'Render one in both a layout and a page, and there are two.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
