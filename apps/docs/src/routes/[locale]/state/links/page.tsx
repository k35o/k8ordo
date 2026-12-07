import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const HREF = `import { href } from '@k8ordo/router';

listState.href(href('/products'));
// '/products'

listState.href(href('/products'), { inStock: true, page: 2 });
// '/products?inStock=true&page=2'

listState.href('', { page: 2 });
// '?page=2'`;

const SHARED = `const url = campaignState.href(href('/products'), { ref: 'mail' });
// '/products?ref=mail'

listState.href(url, { page: 2 });
// '/products?ref=mail&page=2'

productState.href(href('/products/:id', { id: 42 }), {
  hash: 'reviews',
});
// '/products/42#reviews'`;

const BASE = `listState.href(href('/products'), { page: 2 });
// '/docs/products?page=2'`;

const NEXT = `import Link from 'next/link';

<Link href={listState.href('/products', { page: 2 })}>next</Link>;`;

export default function StateLinksPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'ルーターが作ったURLに、定義の状態を載せたリンクを作れるようになります。クエリは既定値を省いた形にそろいます。',
        en: 'Build links that put a definition’s state on the URL the router built. The query leaves defaults out.',
      })}
      path="/:locale/state/links"
    >
      <DocSection id="href" title={text({ ja: '`href`', en: '`href`' })}>
        <CodeBlock code={HREF} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`href(url, values?)`は、渡したURLに定義の状態を載せます。指定しなかったフィールドは既定値として扱い、既定値のままのフィールドはクエリから省きます。できるURLの形は',
              en: '`href(url, values?)` puts the definition’s state on the URL it is given. A field you leave out means its default, and a field at its default is left out of the query. The shape of the URL it builds is described on ',
            })}
          </Rich>
          <PageLink path="/:locale/state/url" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`url`には、`@k8ordo/router`の`href`が返したURLか、Next.jsの`Route`を渡します。`''`を渡すと、`?page=2`のような今のページへの相対リンクになります。ブラウザはこれをページのクエリ全体の置き換えとして読むので、表示や、ほかのクエリを残さないリンクに使います。",
              en: "Pass `url` a URL `href` of `@k8ordo/router` returned, or a Next.js `Route`. Given `''`, it returns a link relative to the page, such as `?page=2`. The browser reads that as replacing the page’s whole query, so use it for display or for a link that keeps nothing else of the query.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '返り値の型は、渡したURLをリテラルのまま残します。渡したURLがすでにこの定義のパラメーターやフラグメントを持つときは、そこを書き換え、クエリをフラグメントの前に入れるので、型は近似になります。`entry`だけの定義は、渡したURLをそのまま返します。フィールドの種類で書けない値を渡すと、`cannot write to a URL`か`cannot write to a fragment`を含むエラーになります。',
              en: 'The return type keeps the URL you passed as a literal. When that URL already carries the definition’s params or a fragment, the type is an approximation: those params are rewritten, and the query goes in before the fragment. An `entry`-only definition returns the URL as given. A value the field’s kind cannot write throws an error containing `cannot write to a URL` or `cannot write to a fragment`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページへのリンクやコードからの遷移など、URLを扱う操作ごとの書き方の一覧は、',
              en: 'For the one way to write every other URL, from a link to a page to a page change from code, see ',
            })}
          </Rich>
          <PageLink path="/:locale/router/links" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="shared"
        title={text({ ja: 'ほかのパラメーター', en: 'Other params' })}
      >
        <CodeBlock code={SHARED} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '書き換えるのは、この定義の`url`のパラメーターだけです。渡したURLのほかのパラメーターは、例の`ref`のように別の定義が載せたものも、綴りを変えずに残します。この定義のパラメーターはその後ろに並べます。`update()`がURLを書き換えるときと同じ決まりです。',
              en: 'Only the definition’s own `url` params are rewritten. The URL’s other params, such as the `ref` another definition put there in the example, stay as they are spelled, and the definition’s params follow them. It is the same rule `update()` follows when it writes the URL.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`hash`を持つ定義は、フラグメントを`values.hash`の値にします。既定値ならフラグメントを外します。`hash`を持たない定義は、渡したURLのフラグメントを残します。',
              en: 'A definition with a `hash` slot sets the fragment to the value of `values.hash`, and drops it at the default. A definition without one keeps the URL’s own fragment.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="base"
        title={text({ ja: 'Viteの`base`', en: 'Vite’s `base`' })}
      >
        <CodeBlock code={BASE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: "`href`はパスに何も足しません。`@k8ordo/router`の`href`がすでにViteの`base`を付けているので、`base`が`'/docs/'`なら`'/docs/products?page=2'`になります。Next.jsの`basePath`は、そのフレームワークの`<Link>`が付けます。",
              en: "`href` adds nothing to the path. `href` of `@k8ordo/router` has already put Vite’s `base` in front, so under `base: '/docs/'` the link is `'/docs/products?page=2'`. Next.js’s own `<Link>` adds its `basePath`.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="typed"
        title={text({ ja: 'パスの型検査', en: 'Typed paths' })}
      >
        <CodeBlock code={NEXT} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'パターンの型検査は、URLを作る`@k8ordo/router`の`href`が行います。表に無いパターンやparamの渡し忘れは、そこで型エラーになります。このパッケージに登録するものはありません。書き方は',
              en: 'The pattern is type-checked by `href` of `@k8ordo/router`, which builds the URL. A pattern missing from the table, or a missing param, is a type error there, and there is nothing to register with this package. See ',
            })}
          </Rich>
          <PageLink path="/:locale/router/typed-paths" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Next.jsでは、`Route`のパスをそのまま渡します。返り値の型は渡したパスを残すので、`<Link>`の型検査がそのまま効きます。',
              en: 'In Next.js, pass the `Route` path as it is. The return type keeps that path, so `<Link>`’s typed-route check still applies.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
