import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const STRINGS = `import type { PageProps } from '@k8ordo/framework';

export default function ProductPage({
  params,
}: PageProps<'/products/:id'>) {
  return <h1>{params.id.toUpperCase()}</h1>;
}`;

const SCHEMA = `import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({
  id: field.integer({ min: 1 }),
});

export default function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  return <h1>{id.toFixed(0)}</h1>;
}`;

const STACK_LAYOUT = `import { field } from '@k8ordo/field';
import type { LayoutProps } from '@k8ordo/framework';

export const params = field.object({
  shop: field.enum(['tokyo', 'osaka']),
});

export default function ShopLayout({
  children,
}: LayoutProps<'/:shop'>) {
  return children;
}`;

const LOCALE_PAGE = `import { href } from '@k8ordo/framework';
import type { PageProps } from '@k8ordo/framework';

export default function PostsPage({
  params: { locale },
}: PageProps<'/:locale/posts'>) {
  return (
    <nav lang={locale}>
      <a href={href('/:locale/posts/:id', { id: 1 })}>1</a>
      <a href={href('/:locale/posts', { locale: 'en' })}>en</a>
    </nav>
  );
}`;

const STACK_PAGE = `import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({
  id: field.integer({ min: 1 }),
});

export default function ProductPage({
  params: { shop, id },
}: PageProps<'/:shop/products/:id'>) {
  return <h1 data-shop={shop}>{id.toFixed(0)}</h1>;
}`;

const EXIST = `import { field } from '@k8ordo/field';
import { notFound } from '@k8ordo/framework';
import type { PageProps } from '@k8ordo/framework';

import { findProduct } from '../../../lib/catalog.server';

export const params = field.object({
  id: field.integer({ min: 1 }),
});

export default async function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  const product = await findProduct(id);
  if (product === undefined) notFound();
  return <h1>{product.name}</h1>;
}`;

const LINKS = `import { href } from '@k8ordo/framework';

const ids = [1, 2, 3];

export default function ProductsPage() {
  return (
    <ul>
      {ids.map((id) => (
        <li key={id}>
          <a href={href('/products/:id', { id })}>Product {id}</a>
        </li>
      ))}
    </ul>
  );
}`;

const REST = `import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({
  path: field.list(
    field.string({ pattern: '[a-z0-9]+(?:-[a-z0-9]+)*' }),
    { max: 4 },
  ),
});

export default function DocPage({
  params: { path },
}: PageProps<'/docs/:path+'>) {
  return <h1>{path.join(' / ')}</h1>;
}`;

const PATHS = `import type { Paths } from '@k8ordo/framework';

import { listProducts } from '../../../lib/catalog.server';

const paths: Paths<'/products/:id'> = async () =>
  (await listProducts()).map((product) => product.id);

export default paths;`;

const LOCALES = `import type { Paths } from '@k8ordo/framework';

import { locales } from '../../i18n';

const paths: Paths<'/:locale'> = () => locales.all;

export default paths;`;

const ABOVE = `import type { Paths } from '@k8ordo/framework';

import { listPosts } from '../../../../lib/posts.server';

const paths: Paths<'/:locale/posts/:id'> = async ({ locale }) =>
  (await listPosts(locale)).map((post) => post.id);

export default paths;`;

const FALLBACK = `import { Suspense } from 'react';

import { PostFromUrl } from '../../../components/post-from-url';

export default function PostFallback() {
  return (
    <Suspense fallback={<p>Loading the post…</p>}>
      <PostFromUrl />
    </Suspense>
  );
}`;

const FROM_URL = `'use client';

import { notFound, useMatch } from '@k8ordo/framework';
import { use } from 'react';

import { readPosts } from '../lib/posts';
import { PostArticle } from './post';

export function PostFromUrl() {
  const match = useMatch('/posts/:id');
  if (match === null) return null;
  const post = use(readPosts()).find(
    (each) => String(each.id) === match.id,
  );
  if (post === undefined) notFound();
  return <PostArticle post={post} />;
}`;

const READ_POSTS = `import type { Post } from '../components/post';

const API = 'https://api.example.com/posts';
let posts: Promise<readonly Post[]> | undefined;

export const readPosts = (): Promise<readonly Post[]> =>
  (posts ??= fetch(API).then(async (response) => {
    if (!response.ok) throw new Error(response.statusText);
    return (await response.json()) as readonly Post[];
  }));`;

const SHELL_TREE = `src/routes/
  [locale]/
    paths.ts
    layout.tsx
    posts/
      [id]/
        paths.ts
        page.tsx
        fallback.tsx`;

const Items = ({ items }: { items: readonly string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>
        <Rich>{item}</Rich>
      </li>
    ))}
  </ul>
);

const SEARCH = `import type { PageProps } from '@k8ordo/framework';

import { ProductList } from '../../components/product-list';
import { fetchProducts } from '../../lib/catalog.server';
import { listState } from '../../lib/list-state';

export const search = listState.url;

export default async function ProductsPage({
  search,
}: PageProps<'/products'>) {
  const products = await fetchProducts(search);
  return <ProductList products={products} />;
}`;

export default function FrameworkParamsPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`[id]`のようなディレクトリの下のページは、URLの一部をパラメータとして受け取ります。`field`の宣言で値の種類を決め、staticモードでは`paths.ts`で書き出す値を、serverモードでは`search`でクエリを宣言します。',
        en: 'A page under a directory such as `[id]` receives part of its URL as a parameter. A declaration built with `field` types the value. Under static mode a `paths.ts` returns the values to write, and under server mode `search` declares the query.',
      })}
      path="/:locale/framework/params"
    >
      <DocSection
        id="strings"
        title={text({ ja: '文字列のパラメータ', en: 'Parameters as strings' })}
      >
        <CodeBlock
          code={STRINGS}
          lang="tsx"
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`[id]`のディレクトリの下のページは、URLのその区間を`params.id`として受け取ります。URLは文字列しか表せないので、何も宣言しなければ値は文字列です。',
              en: 'A page under an `[id]` directory receives that URL segment as `params.id`. A URL holds only strings, so without a declaration the value is a string.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="schema"
        title={text({
          ja: '宣言による型付け',
          en: 'Typing with a declaration',
        })}
      >
        <CodeBlock
          callouts={{
            4: text({
              ja: 'exportの名前は、型を付けるpropと同じparams',
              en: 'The export is named params, after the prop it types',
            }),
          }}
          code={SCHEMA}
          lang="tsx"
          marks={{ 4: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`page.tsx`から`params`をexportすると、ページを描画する前に宣言がパラメータを読みます。`field.integer()`は区間を数として読むので、`PageProps<'/products/:id'>`の`params.id`は`number`になります。型は生成されたルート表から引くので、`params`の型を手で書く必要はありません。",
              en: "Export `params` from `page.tsx`, and the declaration reads the parameter before the page renders. `field.integer()` reads the segment as a number, so `params.id` in `PageProps<'/products/:id'>` is a `number`. The type comes from the generated route table, so you never write the type of `params` by hand.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページは`params`を`{ params: { id } }`のように1段深く分割代入して受け取ります。`{ params }`と受け取ると、exportした`params`と同じ名前の変数になり、`no-shadow`のlintに当たるためです。',
              en: 'A page takes its `params` one level down, as `{ params: { id } }`. Taken as `{ params }`, the binding would shadow the exported `params`, which the `no-shadow` lint rule refuses.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`params`には`field.object({ … })`を渡し、パラメータごとに値の種類を書きます。種類には`string`や`integer`、`enum`などがあり、それぞれ同じ型のHTMLの入力欄と同じ規則で区間を読みます。`field.object()`でないものをexportすると、`params: a route file exports … as params`で始まるエラーになります。',
              en: '`params` takes `field.object({ … })`, with a kind per parameter. The kinds, such as `string`, `integer` and `enum`, each read the segment by the rules of the HTML input of that type. Exporting anything but `field.object()` fails with an error that begins `params: a route file exports … as params`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`field`は`@k8ordo/field`からimportします。exportはファイルの構文解析で見つけるので、`export const { params } = shared`のように、ほかで作った宣言を分割代入で渡せます。',
              en: 'Import `field` from `@k8ordo/field`. The export is found by parsing the file, so a destructured `export const { params } = shared` hands over a declaration made elsewhere.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '宣言はデータなので、読んだ値を変換できません。区間を大文字にすることも、`Date`にすることもできません。関数による検査や非同期の検査も書けないので、そうした確認はページで行い、合わなければ`notFound()`を呼びます。',
                en: 'A declaration is data, so it cannot transform what it reads: a segment never comes out uppercased, or as a `Date`. Nor can it hold a check written as a function, or an asynchronous one. Make such a check in the page, and call `notFound()` when it fails.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: "`params`は`'use client'`の無いファイルからexportします。`'use client'`のモジュールからexportした値は、サーバー側にはクライアントの参照として渡り、宣言として読めません。",
                en: "Export `params` from a file without `'use client'`. A value exported from a `'use client'` module reaches the server as a client reference, which cannot be read as a declaration.",
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="stack"
        title={text({ ja: 'レイアウトの宣言', en: 'Layout declarations' })}
      >
        <CodeBlock
          code={STACK_LAYOUT}
          lang="tsx"
          marks={{ 4: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/routes/[shop]/layout.tsx"
        />
        <CodeBlock
          code={STACK_PAGE}
          lang="tsx"
          marks={{ 4: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/routes/[shop]/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`layout.tsx`も`params`をexportできます。ページを描画する前に、上のレイアウトの宣言から順にパラメータを読み、最後にページ自身の宣言が読みます。',
              en: 'A `layout.tsx` can export `params` too. Before the page renders, the declarations read the params from the outermost layout down, and the page’s own reads last.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どの宣言も、URLの文字列を読みます。前の宣言が読んだ値は受け取りません。同じパラメータを2つの宣言が読むときは、後の宣言の値が残ります。どの宣言にも無いパラメータは、文字列のままです。',
              en: 'Each declaration reads the strings the URL carried, never what an earlier one read. When two declare the same parameter, the later one’s value is the one kept. A parameter no declaration names stays a string.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'この例では、`[shop]`のレイアウトが`shop`を、ページが`id`を読みます。ページは両方の値を`params`で受け取ります。パスの区間は空にならないので、`required`を付けなくても宣言したパラメータは`undefined`になりません。',
              en: 'Here the `[shop]` layout reads `shop` and the page reads `id`, and the page receives both in `params`. A path segment is never empty, so a declared parameter is never `undefined`, `required` or not.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="locale"
        title={text({ ja: '`[locale]`', en: '`[locale]`' })}
      >
        <CodeBlock
          code={LOCALE_PAGE}
          lang="tsx"
          marks={{ 9: 'highlight', 10: 'highlight' }}
          title="src/routes/[locale]/posts/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`src/i18n.ts`が`locales`をexportするアプリでは、フレームワークが`[locale]`のディレクトリを`locales.params`で読みます。ルートファイルには何も書きません。`/fr/…`のような集合に無いロケールは、下のどのパターンも答えず404になります。受け付けたロケールは、そのページの描画とguard、Server Actionのロケールになります。',
              en: 'In an application whose `src/i18n.ts` exports `locales`, the framework reads a `[locale]` directory with `locales.params`, and no route file writes it. A locale outside the set, such as `/fr/…`, is answered by no pattern below and is a 404. The locale it accepts becomes the locale of the page’s render, its guards and its Server Actions.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`PageProps`の`params.locale`は集合のロケールの型になります。`@k8ordo/framework`の`href`は`[locale]`に今のロケールを補うので、同じロケールへのリンクには渡しません。別のロケールへのリンクだけが`locale`を渡します。',
              en: '`params.locale` in `PageProps` is typed as the set’s locales. `href` from `@k8ordo/framework` fills `[locale]` with the current locale, so a link within the locale passes none, and only a link to another locale passes `locale`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="refused"
        title={text({
          ja: '宣言に合わない値',
          en: 'Values a declaration refuses',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '宣言に合わない値は、URLがそのルートに一致しなかったものとして扱われます。`/products/shoes`が`NaN`を持つページになることはありません。ルート表の次の候補が試され、最後は`not-found.tsx`を404で返します。',
              en: 'When a declaration refuses a value, the route is treated as if it had not matched the URL. `/products/shoes` never becomes a page holding `NaN`. The next candidate in the route table is tried, and in the end `not-found.tsx` is rendered with a 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、その404は`404.html`という1つのファイルです。serverモードでは、404のステータスで`not-found.tsx`を返します。文書を読み込むときも、クライアント側の遷移でペイロードを要求するときも同じです。',
              en: 'Under static mode that 404 is a single file, `404.html`. Under server mode the response is a 404 status with `not-found.tsx` as its body, both for a document load and for a client navigation’s payload request.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`not-found.tsx`自身はどんな値も拒みません。`/:locale/*`の`not-found.tsx`が受け取る`params.locale`は、`fr`のように、どのロケールとも一致しない文字列のこともあります。使う前に確かめてください。',
              en: 'A `not-found.tsx` rejects nothing. The `params.locale` that the one at `/:locale/*` receives can be a string such as `fr` that names no locale. Check it before using it.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="refused-locale"
          title={text({ ja: '404のロケール', en: 'The 404’s locale' })}
        >
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/i18n`の宣言が受け付けたロケールは、そのパターンが答えたときだけ描画に使われます。後の宣言が拒むと、前の宣言が受け付けたロケールも捨てられます。',
                en: 'A locale `@k8ordo/i18n`’s declaration accepted is used for the render only when its pattern answers. When a declaration after it refuses, the locale accepted before is dropped too.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'serverモードと`vite dev`では、`/en/products/shoes`の`shoes`を`id`の宣言が拒むと、`not-found.tsx`が404を描画します。このとき`not-found.tsx`より上の宣言が読み直されるので、404はURLの`en`で描画されます。`fr`がロケールの一覧に無いので、`/fr/nothing`では`[locale]`の宣言が拒み、404は既定のロケールで描画されます。',
                en: 'Under server mode and `vite dev`, when the `id` declaration refuses the `shoes` of `/en/products/shoes`, `not-found.tsx` renders the 404. The declarations above `not-found.tsx` are read again for it, so the 404 renders in the `en` its URL names. On `/fr/nothing`, where `fr` is not in the locale set, the `[locale]` declaration refuses, and the 404 renders in the default locale.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'staticモードでは、どのURLの404も既定のロケールで書かれた`404.html`です。ブラウザでの描画のされ方は',
                en: 'Under static mode every 404 is `404.html`, written in the default locale. How it renders in the browser is covered in ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/deploy" />
            <Rich>{see}</Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="exist"
        title={text({ ja: 'データに無い値', en: 'Values not in your data' })}
      >
        <CodeBlock
          code={EXIST}
          lang="tsx"
          marks={{ 13: 'highlight', 14: 'highlight' }}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '宣言が確かめるのは値の形だけです。serverモードでは、データに無い`/products/999`をページが`notFound()`で404にします。staticモードでは、`paths.ts`が返さなかった値のページは書き出されず、`404.html`が返ります。横に`fallback.tsx`を置けば、ブラウザで描くページがその値に答えます（「ビルドしていない値」の節）。`paths.ts`が返した値のページが`notFound()`を呼ぶと、ビルドできません（「`paths.ts`のエラー」の節）。`notFound()`の動きは',
              en: 'A declaration checks only the shape of the value. Under server mode, for `/products/999`, which your data does not have, the page gives a 404 with `notFound()`. Under static mode a value no `paths.ts` returned is never written, and `404.html` answers it, unless a `fallback.tsx` beside the page answers it with a page rendered in the browser (see “Values the build did not write”). A page that calls `notFound()` for a value a `paths.ts` returned stops the build (see “`paths.ts` errors”). What `notFound()` does is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/errors" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="links"
        title={text({ ja: 'リンクの型', en: 'Link types' })}
      >
        <CodeBlock
          code={LINKS}
          lang="tsx"
          marks={{ 10: 'highlight' }}
          title="src/routes/products/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "生成されたルート表は、パターンごとに宣言が読む値の型を持ちます。`href()`もページと同じ型の値を受け取るので、`href('/products/:id', { id: 42 })`には数値を渡します。文字列を渡すと型エラーです。",
              en: "The generated route table carries, per pattern, the type its declarations read. `href()` takes the same type the page receives, so `href('/products/:id', { id: 42 })` takes a number. A string there is a type error.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`href()`は値を文字列にしてURLに書きます。その文字列は、宣言が同じ値に読み戻せる形です。',
              en: '`href()` writes the value into the URL as the one string the declaration reads back to the same value.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="layout"
        title={text({ ja: 'レイアウトの`params`', en: 'Layout `params`' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'レイアウトが受け取る`params`は、宣言していても文字列として型が付きます。',
              en: 'A layout’s `params` are typed as strings even when it declares them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '実行時の値も型のとおり文字列です。レイアウトは、ページを包むときも`not-found.tsx`を包むときも、URLの文字列をそのまま受け取ります。宣言が読んだ値を受け取るのはページだけです。読んだ値が要るときは、ページで受け取るか、レイアウトの中で文字列から変換してください。',
              en: 'At run time the value is a string too, as the type says. A layout receives the URL’s strings whether it wraps a page or `not-found.tsx`; only the page receives what the declarations read. When you need that value, take it in the page, or convert the string inside the layout.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="rest"
        title={text({
          ja: '`[...name]`のパラメータ',
          en: '`[...name]` parameters',
        })}
      >
        <CodeBlock
          code={REST}
          lang="tsx"
          marks={{
            4: 'highlight',
            5: 'highlight',
            6: 'highlight',
            7: 'highlight',
            8: 'highlight',
            9: 'highlight',
          }}
          title="src/routes/docs/[...path]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`[...path]`のディレクトリのパラメータは、区間の配列です。宣言では`field.list()`で読み、渡した種類で区間を1つずつ読みます。`min`と`max`は区間の数を数えます。ページが受け取る`params.path`とリンクに渡す値は、宣言が読んだ配列です。',
              en: 'The parameter of a `[...path]` directory is an array of segments. A declaration reads it with `field.list()`, each segment as the kind inside it, and `min` and `max` count the segments. The `params.path` the page receives, and the value a link takes, are the array the declaration read.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '宣言に合わない区間が1つでもあるパスや、区間が`max`より多いパスには、このディレクトリは当たりません。`/docs/Guide`と`/docs/a/b/c/d/e`は、いちばん近い`not-found.tsx`が404で応答します。',
              en: 'A path with one segment the declaration refuses, or with more segments than `max`, is one this directory does not answer. `/docs/Guide` and `/docs/a/b/c/d/e` are answered by the nearest `not-found.tsx`, under a 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`[...name]`はserverモードだけで使えます。ディレクトリの決まりは',
              en: '`[...name]` is server mode only. For the rules of the directory, see ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="paths"
        title={text({ ja: '`paths.ts`が返す値', en: 'Values from `paths.ts`' })}
      >
        <CodeBlock
          code={PATHS}
          lang="ts"
          marks={{ 5: 'highlight', 6: 'highlight' }}
          title="src/routes/products/[id]/paths.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードだけで使えます。ビルドはパラメータの値を自分では決められないので、パラメータのディレクトリに`paths.ts`を置きます。default exportの関数が、そのパラメータの値を配列かそのPromiseで返します。パラメータの無いルートはルート表から分かるので、何も書く必要はありません。',
              en: 'Static mode only. A build cannot invent parameter values, so the parameter’s directory holds a `paths.ts`. Its default export is a function that returns the values of that parameter, as an array or a promise of one. Routes without parameters come from the route table and need nothing.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '型は`@k8ordo/framework`の`Paths`で付けます。型引数は、そのディレクトリまでのパターンです。`paths.ts`はページと同じ環境で実行されるので、`server-only`のモジュールもアプリのエイリアスもimportできます。ページと同じモジュールを読むため、キャッシュしたデータも共有します。',
              en: 'Type it with `Paths` from `@k8ordo/framework`; its type argument is the pattern down to that directory. A `paths.ts` runs in the same environment as the pages, so it can import a `server-only` module and use the application’s aliases. It reads the same module instances as the pages, so data one of them cached is shared.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値は、リンクの`href()`に渡すのと同じ型で返します。ページの宣言が数として読むなら数のまま返し、宣言が無ければ文字列、数値、bigint、真偽値のどれでも返せます。ビルドは`href()`と同じく`String()`で文字列にしてからURLのためにエスケープするので、`café`や`a b`もそのまま返します。空文字列は返せません。',
              en: 'Return each value as a link’s `href()` takes it. When the page’s declaration reads the parameter as a number, return the number; without a declaration, any string, number, bigint or boolean works. The build spells it as `href()` does, with `String()`, and escapes it for the URL, so return `café` or `a b` as it is. An empty string is refused.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`paths.ts`の値は、そのディレクトリより下のすべてに使われます。横の`page.tsx`のほか、下のディレクトリのページと`route.ts`、`redirect.ts`も値ごとに書き出されます。`blog/[slug]/paths.ts`があれば、`blog/[slug]/og.png/route.ts`の値を別に並べる必要はありません。',
              en: 'The values apply to everything below the directory. The `page.tsx` beside it, and every page, `route.ts` and `redirect.ts` in the directories below, are written once per value. With `blog/[slug]/paths.ts`, `blog/[slug]/og.png/route.ts` needs no list of its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードは`paths.ts`を読みません。値はリクエストから受け取るので、データが増えても再ビルドは要りません。同じ`routes/`をどちらのモードでも使えます。',
              en: 'Server mode does not read a `paths.ts`. Values come from the request, so growing data needs no rebuild, and the same `routes/` works under either mode.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="locales"
          title={text({ ja: 'ロケールの値', en: 'Locale values' })}
        >
          <CodeBlock
            code={LOCALES}
            lang="ts"
            marks={{ 5: 'highlight' }}
            title="src/routes/[locale]/paths.ts"
          />
          <p>
            <Rich>
              {text({
                ja: 'ロケールのディレクトリでは、`@k8ordo/i18n`の`locales.all`を返します。`[locale]`より下のページは、どれもロケールの数だけ書き出されます。`locales`の定義は',
                en: 'In the locale directory, return `locales.all` from `@k8ordo/i18n`. Every page below `[locale]` is then written once per locale. How `locales` is defined is described on ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/locales" />
            <Rich>{see}</Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'このサイトの`src/routes/[locale]/paths.ts`も同じ内容です。書き出すURLは1つずつ別のリクエストとして描画されるので、文言はそのURLのロケールになります。',
                en: 'This site’s `src/routes/[locale]/paths.ts` is the same file. Each URL is rendered as a request of its own, so its text is in that URL’s locale.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="above"
          title={text({ ja: '上のパラメータ', en: 'Parameters above' })}
        >
          <CodeBlock
            code={ABOVE}
            lang="ts"
            marks={{ 5: 'highlight', 6: 'highlight' }}
            title="src/routes/[locale]/posts/[id]/paths.ts"
          />
          <p>
            <Rich>
              {text({
                ja: "`paths.ts`の関数は、上のディレクトリのパラメータを、上のディレクトリのレイアウトが読んだ形で受け取ります。上の`paths.ts`が返した値をURLの綴りにしてから、このディレクトリより上にあるレイアウトの`params`で外側から順に読み直したものです。隣のページの宣言と、同じディレクトリのレイアウトの宣言は、まだ値の無いこのディレクトリのパラメータを読むことがあるので使いません。`[locale]/layout.tsx`の宣言がロケールを読むなら、`locale`はそのロケールです。`[year]`のレイアウトが`field.integer()`で読むなら、上の`paths.ts`が`'2024'`を返しても、`year`は数値の`2024`で届きます。どの宣言も読まないパラメータは文字列のままです。ビルドは、上の値の組み合わせごとに関数を1回呼びます。この例では、`ja`と`en`のそれぞれについて記事のidを返します。",
                en: "The function receives the parameters of the directories above it as the layouts above read them: each value the `paths.ts` above returned, spelled as the URL carries it, then read again by the `params` exports of the layouts in the directories above this one, outer first. The page beside it and a layout in its own directory take no part, since they may read this directory’s parameter, which has no value yet. When `[locale]/layout.tsx`’s declaration reads the locale, `locale` is that locale. When `[year]`’s layout reads it with `field.integer()`, `year` arrives as the number `2024` even if the `paths.ts` above returned `'2024'`. A parameter no such declaration reads stays a string. The build calls it once per combination of their values. Here it returns the post ids for `ja`, and again for `en`.",
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '上のパラメータのディレクトリに`paths.ts`が無いと、ビルドは下の`paths.ts`を呼べず、エラーになります。上のディレクトリにも`paths.ts`を置きます。',
                en: 'When the directory of a parameter above has no `paths.ts`, the build cannot call the one below and stops. Give that directory a `paths.ts` too.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="stops"
          title={text({ ja: '`paths.ts`のエラー', en: '`paths.ts` errors' })}
        >
          <p>
            <Rich>
              {text({
                ja: '`paths.ts`が次のどれかに当たると、ビルドできません。エラー文には、原因のファイルかパターン、URLが入ります。',
                en: 'The build stops when a `paths.ts` hits any of these. Each error message names the file, pattern or URL at fault.',
              })}
            </Rich>
          </p>
          <Items
            items={[
              text({
                ja: "値を返す`paths.ts`が無いパラメータ：`static build needs the values of /tags/:tag — a paths.ts in each parameter's directory returns them, …`",
                en: "A parameter no `paths.ts` returns values for: `static build needs the values of /tags/:tag — a paths.ts in each parameter's directory returns them, …`",
              }),
              text({
                ja: 'URLに綴れない値を含む戻り値：`tags/[tag]/paths.ts has to return an array of the values of :tag, each a non-empty string, a number, a bigint or a boolean`',
                en: 'A return value holding something with no URL spelling: `tags/[tag]/paths.ts has to return an array of the values of :tag, each a non-empty string, a number, a bigint or a boolean`',
              }),
              text({
                ja: '`paths.ts`の無いパラメータの下にある`paths.ts`：`[locale]/posts/[id]/paths.ts is asked for its values once per value of the parameters above it, and /:locale/posts still holds one — …`',
                en: 'A `paths.ts` below a parameter that has none: `[locale]/posts/[id]/paths.ts is asked for its values once per value of the parameters above it, and /:locale/posts still holds one — …`',
              }),
              text({
                ja: 'レイアウトの宣言が拒んだ値の下の`paths.ts`：`the paths.ts files stand where a params declaration refuses the values above them, so they were not asked: /last/:slug ([year]/[slug]/paths.ts)`',
                en: 'A `paths.ts` below a value a layout’s declaration refuses: `the paths.ts files stand where a params declaration refuses the values above them, so they were not asked: /last/:slug ([year]/[slug]/paths.ts)`',
              }),
              text({
                ja: '宣言に合わない値：`a paths.ts returned values a params declaration refused: /products/shoes`',
                en: 'A value a declaration refuses: `a paths.ts returned values a params declaration refused: /products/shoes`',
              }),
              text({
                ja: 'ページが`notFound()`を呼ぶ値：`a paths.ts returned values whose page called notFound(): /products/3`',
                en: 'A value whose page calls `notFound()`: `a paths.ts returned values whose page called notFound(): /products/3`',
              }),
              text({
                ja: '`!fallback`という値：`a paths.ts returned !fallback, which the build keeps for shells: /posts/!fallback`',
                en: 'A value of `!fallback`: `a paths.ts returned !fallback, which the build keeps for shells: /posts/!fallback`',
              }),
              text({
                ja: '`..`という値：`a pathname to write leaves the output: /products/..`',
                en: 'A value of `..`: `a pathname to write leaves the output: /products/..`',
              }),
              text({
                ja: '`[param]`でないディレクトリに置いた`paths.ts`：`paths.ts gives the values of its directory\'s parameter, and "posts" is not a [param] directory — …`',
                en: 'A `paths.ts` in a directory that is not a `[param]` one: `paths.ts gives the values of its directory\'s parameter, and "posts" is not a [param] directory — …`',
              }),
            ]}
          />
        </DocSubsection>
      </DocSection>

      <DocSection
        id="fallback"
        title={text({
          ja: 'ビルドしていない値',
          en: 'Values the build did not write',
        })}
      >
        <CodeBlock
          code={FALLBACK}
          lang="tsx"
          title="src/routes/posts/[id]/fallback.tsx"
        />
        <CodeBlock
          callouts={{
            11: text({
              ja: '次のページより先にURLが変わったとき',
              en: 'The URL moved before the next page arrived',
            }),
          }}
          code={FROM_URL}
          lang="tsx"
          marks={{
            10: 'highlight',
            12: 'highlight',
            13: 'highlight',
            15: 'highlight',
          }}
          title="src/components/post-from-url.tsx"
        />
        <CodeBlock code={READ_POSTS} lang="ts" title="src/lib/posts.ts" />
        <p>
          <Rich>
            {text({
              ja: 'staticモードだけで使えます。`page.tsx`の横に`fallback.tsx`を置くと、どの`paths.ts`も返さなかった値のURLにはこれが答えます。ビルドの後に増えた記事のように、ビルドの時点で並べられない値に使います。serverモードでは描かれず、`page.tsx`がどの値もリクエストごとに描きます。置き場所の検査は、どちらのモードでも行います。',
              en: 'Static mode only. Put a `fallback.tsx` beside a `page.tsx`, and it answers every URL whose value no `paths.ts` returned. It is for values the build cannot know, such as posts published after it ran. Server mode never renders it: there `page.tsx` renders every value per request. Its placement is checked in both modes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ビルドは、レイアウトの中に`fallback.tsx`を描いたページを書きます。これをシェルと呼びます。ホスティングはファイルの無い`/posts/3`にシェルを返し、ブラウザがURLの値を読んで本文を描きます。そのための書き換えのルールは、ビルドが`_redirects`に書きます。ホスティングの設定は',
              en: 'The build writes a page holding the layouts with `fallback.tsx` inside them: the shell. The host answers `/posts/3`, which has no file, with the shell, and the browser reads the value from the URL and renders the post. The build writes the rewrite rules for this into `_redirects`; setting up the host is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`PostArticle`は、ページと同じものを使います。`readPosts`は、ブラウザからAPIの記事の一覧を読みます。`use()`に渡すPromiseは描画のたびに作らず、1つを使い回します。',
              en: '`PostArticle` is the one the page uses. `readPosts` reads the list of posts from the API in the browser, and the promise it hands `use()` is made once and reused, never once per render.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="fallback-receives"
          title={text({ ja: '受け取るもの', en: 'What it receives' })}
        >
          <p>
            <Rich>
              {text({
                ja: "`fallback.tsx`はpropsを受け取りません。シェルは値を持たないためです。Server Componentにも`'use client'`のコンポーネントにもできます。Server Componentはビルドのときに動くので、どの値にも同じものを描きます。",
                en: "A `fallback.tsx` receives no props: a shell has no value to give it. It may be a Server Component or a `'use client'` one. A Server Component runs at build time, so it renders the same thing for every value.",
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '値を読むのはClient Componentです。シェルの中では、`useMatch`と`usePathname`を読む部分をサーバーで描かず、ブラウザに任せます。そのためHTMLには、`fallback.tsx`の`<Suspense>`のfallbackが入ります。`useMatch`が`null`を返すのは、次のページを受け取る前にURLだけが変わったときです。そのときは何も描きません。',
                en: 'A Client Component reads the value. Inside a shell, whatever reads `useMatch` or `usePathname` is left to the browser by the server render, so the HTML holds the fallback of the `<Suspense>` in `fallback.tsx`. `useMatch` returns `null` when the URL has moved before the next page arrived; render nothing then.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'ページの`params`は、シェルでは読まれません。ホスティングはパターンに合うURLならどれにもシェルを返すので、シェルは`/posts/abc`にも答えます。記事はURLの綴りのまま`String(post.id) === match.id`で探し、見つからなければ`notFound()`を呼びます。一方でレイアウトの`params`は、シェルが埋めたパラメータを読みます。そのためロケールの宣言は、ページでなくレイアウトに置きます。',
                en: 'A page’s `params` is not read for a shell. The host answers every URL that fits the pattern with the shell, `/posts/abc` as much as `/posts/3`, so look the post up by the URL’s spelling, `String(post.id) === match.id`, and call `notFound()` when there is none. A layout’s `params` is read, over the parameters the shell fills, which is why the locale’s declaration belongs on a layout rather than a page.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="shell-paths"
          title={text({ ja: 'シェルの場所', en: 'Where shells go' })}
        >
          <CodeBlock code={SHELL_TREE} lang="text" />
          <p>
            <Rich>
              {text({
                ja: 'ビルドは、上の`paths.ts`が返す値ごとにシェルを書きます。この例では`[locale]/paths.ts`が`ja`と`en`を返すので、シェルは`/ja/posts/:id`と`/en/posts/:id`の2つです。`/fr/posts/1`にはどのシェルも答えません。',
                en: 'The build writes one shell per value the `paths.ts` files above return. Here `[locale]/paths.ts` returns `ja` and `en`, so there are two shells, at `/ja/posts/:id` and `/en/posts/:id`. No shell answers `/fr/posts/1`.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`fallback.tsx`と同じディレクトリに`paths.ts`も置けます。返した値はページとして書き出され、それ以外の値にシェルが答えます。`paths.ts`を置かなければ、どの値にもシェルが答えます。',
                en: 'A `paths.ts` may sit in the same directory as the `fallback.tsx`. The values it returns are written as pages, and the shell answers the rest. Without it, the shell answers every value.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '上にパラメータが無ければ、シェルは1つです。ビルドがパターンから作り、`/posts/!fallback/`に書きます。',
                en: 'With no parameter above, there is one shell. The build makes it from the pattern and writes it at `/posts/!fallback/`.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`[locale]/layout.tsx`のようにパラメータを受け取るレイアウトが上にあると、シェルでもその値が要ります。レイアウトをHTMLとして書くためです。そのパラメータのディレクトリに`paths.ts`が無いと、ビルドできません。',
                en: 'When a layout above, such as `[locale]/layout.tsx`, receives a parameter, the shell needs that value too, since the layout is written as HTML. Without a `paths.ts` in that parameter’s directory, the build stops.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`fallback.tsx`が答えるのは、横の`page.tsx`のURLだけです。`/posts/:id/comments`のように下にあるルートは、`posts/[id]/paths.ts`が返した値の分だけ書き出されます。下のページにも`fallback.tsx`を置けば、そのページのシェルが書かれます。',
                en: 'A `fallback.tsx` answers only for the `page.tsx` beside it. A route below it, such as `/posts/:id/comments`, is written for the values `posts/[id]/paths.ts` returns and no others, unless it is a page with a `fallback.tsx` of its own.',
              })}
            </Rich>
          </p>
          <Note>
            <p>
              <Rich>
                {text({
                  ja: '`vite dev`も、ビルドしたサイトと同じように答えます。どの`paths.ts`も返さなかった値には、`fallback.tsx`があればシェルで、無ければ404で答えます。知らない値のリクエストを受け取ると`paths.ts`を呼び直すので、データに増えた値は再起動しなくても描画されます。',
                  en: '`vite dev` answers as the built site will. A value no `paths.ts` returned gets the shell where there is a `fallback.tsx`, and a 404 otherwise. A request for a value it does not know makes it call the `paths.ts` files again, so a value added to the data renders without a restart.',
                })}
              </Rich>
            </p>
          </Note>
        </DocSubsection>
        <DocSubsection
          id="shell-not-found"
          title={text({
            ja: 'シェルでの`notFound()`',
            en: '`notFound()` in a shell',
          })}
        >
          <p>
            <Rich>
              {text({
                ja: 'シェルの中のClient Componentが描画中に`notFound()`を呼ぶと、いちばん近い`not-found.tsx`がページの代わりに描かれます。URLはそのままです。その`not-found.tsx`はビルドがシェルと一緒に描いているので、新たなリクエストはしません。どの値にも同じものを出すので、シェルがブラウザに任せるパラメータを受け取る`not-found.tsx`は使いません。`fallback.tsx`の横のものなどは飛ばして、その上でいちばん近いものを使います。受け取る`pathname`もシェルのもの（`/ja/posts/!fallback`）なので、訪問者のURLを出すときはClient Componentで読みます。',
                en: 'When a Client Component in the shell calls `notFound()` while it renders, the nearest `not-found.tsx` renders in the page’s place, and the URL stays. The build rendered that `not-found.tsx` along with the shell, so nothing more is requested. Since it is the same for every value, a `not-found.tsx` that would receive a parameter the shell leaves to the browser, such as one beside the `fallback.tsx`, is passed over for the nearest one above it. It also receives the shell’s `pathname` (`/ja/posts/!fallback`), so read the visitor’s URL in a Client Component when it shows it.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'ただし、ホスティングはシェルを`200`で返しています。データに無い値でも、ステータスは`200`のままです。また`notFound()`が効くのは、描画の中で呼んだときだけです。effectやイベントハンドラーから呼んでも、どの境界も受け止めません。',
                en: 'The host has already answered with the shell under a `200`, though, so a value your data does not have still gets a `200`. And `notFound()` works only during render: called from an effect or an event handler, no boundary sees it.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="shell-errors"
          title={text({ ja: 'シェルのエラー', en: 'Shell errors' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'シェルの場所か描画に誤りがあると、ビルドできません。',
                en: 'The build stops when a shell’s location or its render goes wrong:',
              })}
            </Rich>
          </p>
          <Items
            items={[
              text({
                ja: '上のレイアウトが受け取るパラメータに`paths.ts`が無いシェル：`these shells leave out a parameter a layout above their fallback.tsx receives, so its directory needs a paths.ts: /:locale/posts/:id (…)`',
                en: 'A shell under a parameter that a layout above receives and no `paths.ts` gives values for: `these shells leave out a parameter a layout above their fallback.tsx receives, so its directory needs a paths.ts: /:locale/posts/:id (…)`',
              }),
              text({
                ja: 'レイアウトの宣言が拒んだ値の下のシェル：`the shells stand where a params declaration refuses the values above them: /xx/posts/:id`',
                en: 'A shell below a value a layout’s declaration refuses: `the shells stand where a params declaration refuses the values above them: /xx/posts/:id`',
              }),
              text({
                ja: '先に宣言したルートのURLにも答えるシェル：`the shell for /ja/posts/:id ([locale]/posts/[id]/fallback.tsx) would also answer …`',
                en: 'A shell that would also answer URLs a route declared earlier is for: `the shell for /ja/posts/:id ([locale]/posts/[id]/fallback.tsx) would also answer …`',
              }),
              text({
                ja: 'ビルドの描画で`notFound()`を呼んだシェル：`the shell for /ja/posts/:id called notFound() while it rendered, …`',
                en: 'A shell that calls `notFound()` while the build renders it: `the shell for /ja/posts/:id called notFound() while it rendered, …`',
              }),
              text({
                ja: '別のルートが答えたシェル：`the shell for /ja/posts/:id (…) was answered by …`',
                en: 'A shell another route answered: `the shell for /ja/posts/:id (…) was answered by …`',
              }),
            ]}
          />
          <p>
            <Rich>
              {text({
                ja: 'それぞれの直し方は',
                en: 'How to fix each is covered in ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/troubleshooting" />
            <Rich>{see}</Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="shell-costs"
          title={text({ ja: 'シェルの制約', en: 'What a shell gives up' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'シェルが答える値には、書き出したページと比べて次の制約があります。',
                en: 'Compared with a page the build wrote, a value the shell answers gives up the following.',
              })}
            </Rich>
          </p>
          <Items
            items={[
              text({
                ja: '本文はブラウザで描きます。値ごとの本文を、Server Componentでは描けません。',
                en: 'The body is rendered in the browser. No Server Component renders it per value.',
              }),
              text({
                ja: '最初のHTMLには本文がありません。値ごとの`<title>`やOGPも無いので、JavaScriptを動かさないクローラーには読めません。',
                en: 'The first HTML has no body, and no per-value `<title>` or OGP either, so a crawler that runs no JavaScript sees none of it.',
              }),
              text({
                ja: 'データに無い値にも、ホスティングは`200`で答えます。`not-found.tsx`で`<meta name="robots" content="noindex">`を描くと、検索結果に載りません。',
                en: 'A value your data does not have is still answered with a `200`. Render `<meta name="robots" content="noindex">` in `not-found.tsx` to keep it out of search results.',
              }),
              text({
                ja: 'データは、ブラウザから読めるAPIに置きます。`csp`で`connect-src`を足しているなら、そこにAPIのoriginも足します。',
                en: 'The data has to be on an API the browser can reach. If `csp` adds `connect-src`, add the API’s origin there too.',
              }),
              text({
                ja: 'レイアウトは、`pathname`としてシェルのURL（`/posts/!fallback`）を受け取ります。canonicalや`hreflang`のようにURLから作るものは、Client Componentで描きます。HTMLに`!fallback`が残ると、ビルドが警告します。',
                en: 'Layouts receive the shell’s URL, `/posts/!fallback`, as `pathname`. Render anything made from the URL, such as a canonical link or `hreflang`, in a Client Component. The build warns when `!fallback` is left in the HTML.',
              }),
              text({
                ja: '書き換えのルールを読めないホスティングでは使えません。GitHub Pagesでは、ビルドしていない値に`404.html`が返ります。',
                en: 'It needs a host that rewrites. On GitHub Pages, a value the build did not write gets `404.html`.',
              }),
            ]}
          />
        </DocSubsection>
      </DocSection>

      <DocSection
        id="search"
        title={text({ ja: 'クエリの読み取り', en: 'Reading the query' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: 'このページが読むクエリの宣言',
              en: 'The query declaration this page reads',
            }),
            12: text({
              ja: '読んだ値でデータを取得する',
              en: 'Fetches by the values read',
            }),
          }}
          code={SEARCH}
          lang="tsx"
          marks={{ 7: 'highlight', 10: 'highlight', 12: 'highlight' }}
          title="src/routes/products/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'serverモードだけで使えます。ページが読むクエリは、`search`のexportで宣言します。宣言したページは、読んだ値を`search`として受け取ります。レイアウトと、`search`を宣言していないページはクエリを受け取りません。',
              en: 'Server mode only. A page declares the query it reads by exporting its declaration as `search`, and receives the values read as `search`. A layout, and a page that does not declare `search`, never receives the query.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '欠けたパラメータには既定値が入り、宣言に合わない値はそのフィールドだけが既定値に戻ります。`search`としてexportするのは、`@k8ordo/state`の`definePageState`で定義した`url`の宣言です。アプリの依存に`@k8ordo/state`が要ります。定義の仕方は',
              en: 'A missing parameter takes its default, and a value its field refuses resets that field alone to its default. The `search` export is the `url` declaration of a `definePageState` from `@k8ordo/state`, so the application depends on `@k8ordo/state`. Defining one is described on ',
            })}
          </Rich>
          <PageLink path="/:locale/state/url" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '受け取った値は、データの取得に使います。Client Componentには渡しません。フレームワークはどのページでも、リクエストのクエリを状態に渡します。そのため`useAppState(listState)`は、サーバーでの描画からURLの値を返します。クエリが変わる遷移では、そのページがその場で読み込み直されます。再マウントもスクロールの移動も起きません。戻ると進むでは、読み込み直したページが出てから、そのエントリを離れたときの位置に戻ります。',
              en: 'Use the values to fetch, and pass nothing on to a Client Component. The framework seeds every page’s states with the request’s query, so `useAppState(listState)` returns the URL’s values from the server render on. A navigation that changes the query loads that page again in place; nothing remounts, and the scroll position stays. On back and forward, the scroll position returns to where that entry was left once the page loaded again is on screen.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
