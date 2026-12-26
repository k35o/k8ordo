import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const OUTPUT = `dist/client/
  index.html
  index.rsc
  products/1/index.html
  products/1/index.rsc
  404.html
  sitemap.xml`;

const PATHS = `import type { Paths } from '@k8ordo/framework';

import { postsOf } from '../../../../lib/posts';

const paths: Paths<'/:locale/posts/:slug'> = async ({ locale }) =>
  (await postsOf(locale)).map((post) => post.slug);

export default paths;`;

const FALLBACK = `import { Suspense } from 'react';

import { ProductFromUrl } from '../../../components/product-from-url';

export default function ProductFallback() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <ProductFromUrl />
    </Suspense>
  );
}`;

const ROUTE = `import type { RouteContext } from '@k8ordo/framework';

import { feedOf } from '../../lib/feed';

export function GET({ request }: RouteContext<'/feed.xml'>) {
  return new Response(feedOf(new URL(request.url).origin), {
    headers: { 'Content-Type': 'application/rss+xml' },
  });
}`;

const REFUSED = `framework: static build cannot run guard.ts — a file has no request to guard,
and these are guards:
  src/routes/members/guard.ts
this application wants mode: 'server'`;

export default function FrameworkStaticPage() {
  const whatIsWritten = text({ ja: '書き出すもの', en: 'What is written' });
  const paramSValues = text({ ja: 'パラメータの値', en: 'A param’s values' });
  const valuesNotWritten = text({
    ja: '書き出さない値',
    en: 'Values not written',
  });
  const filesOtherThanPages = text({
    ja: 'ページ以外のファイル',
    en: 'Files other than pages',
  });
  const whatIsRefused = text({ ja: '使えないもの', en: 'What is refused' });
  return (
    <LearnPage
      introduction={text({
        ja: "`mode: 'static'`で、どのページもファイルに書き出します。",
        en: "With `mode: 'static'`, every page is written into a file.",
      })}
      path="/:locale/framework/static"
    >
      <LearnSection id="output" title={whatIsWritten}>
        <CodeCard code={OUTPUT} lang="text" />
        <p>
          <Rich>
            {text({
              ja: 'ビルドは、ページごとに`index.html`と`index.rsc`を書きます。`index.rsc`は、ほかのページから画面遷移するときに読み込まれます。',
              en: 'The build writes an `index.html` and an `index.rsc` per page. The `index.rsc` payload is what a client navigation to the page loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`404.html`は、`not-found.tsx`をレンダーしたものです。`sitemap.xml`には、ページが`site`のオリジンのURLで並びます。',
              en: '`404.html` is the `not-found.tsx` rendered. `sitemap.xml` lists the pages at `site`’s origin.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`sitemap.xml`は、ページのHTMLに合わせて書かれます。robotsの`<meta>`が`noindex`のページは載りません。`article:modified_time`の`<meta>`は、最終更新日になります。`[locale]`の下のページには、ほかのロケールのURLも付きます。',
              en: '`sitemap.xml` follows each page’s own HTML. A page whose robots `<meta>` says `noindex` is left out, an `article:modified_time` `<meta>` becomes its last modification, and a page below `[locale]` names its URL in the other locales.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="paths" title={paramSValues}>
        <CodeCard
          code={PATHS}
          lang="ts"
          marks={[5, 6]}
          title="src/routes/[locale]/posts/[slug]/paths.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`paths.ts`はパラメータのディレクトリに置くファイルで、そのパラメータの値を返します。例では、`[slug]`の値として記事の`slug`を返します。',
              en: 'A `paths.ts` sits in a param’s directory and returns that param’s values. Here it returns each post’s `slug` as the values of `[slug]`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`paths.ts`は、上にあるパラメータの値ごとに呼ばれます。例では`[locale]`の値ごとに1回呼ばれ、引数の`locale`でその値を受け取ります。',
              en: 'A `paths.ts` is called once per value of the params above it. This one is called once per `[locale]`, and receives it as `locale`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="fallback" title={valuesNotWritten}>
        <CodeCard
          code={FALLBACK}
          lang="tsx"
          marks={[5, 7, 8]}
          title="src/routes/products/[id]/fallback.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`page.tsx`の隣に置いた`fallback.tsx`は、ビルドが書き出さなかった値のURLに、ホストが返すページです。同じディレクトリに`paths.ts`もあれば、返した値だけがページとして書き出されます。',
              en: 'A `fallback.tsx` beside `page.tsx` is the page the host answers with for a value the build did not write. With a `paths.ts` there too, the values it returns are still written as pages.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ビルドは`/products/!fallback`のページを書き、ほかの値のURLにそのページを返す規則を`_redirects`に書きます。',
              en: 'The build writes it as the page of `/products/!fallback`, with a `_redirects` rule that sends every other value there.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`fallback.tsx`はpropを受け取らず、ブラウザでレンダーされます。URLを読むコンポーネントは、`<Suspense>`で囲みます。',
              en: '`fallback.tsx` takes no props and renders in the browser. Wrap a component that reads the URL in `<Suspense>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'パラメータのあるページに`paths.ts`も`fallback.tsx`も無いと、ビルドが止まります。`vite dev`でも、`paths.ts`が返さない値のURLには、ビルドしたサイトと同じく404か`fallback.tsx`のページで答えます。',
              en: 'A page with a param and neither a `paths.ts` nor a `fallback.tsx` stops the build. `vite dev` answers a value no `paths.ts` returns as the built site would, with a 404 or the `fallback.tsx` page.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="route" title={filesOtherThanPages}>
        <CodeCard
          code={ROUTE}
          lang="ts"
          marks={[5, 6]}
          title="src/routes/feed.xml/route.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ビルドは`route.ts`の`GET`を呼び、返した本文を`dist/client/feed.xml`に書きます。`GET`は、200で答える必要があります。',
              en: 'The build calls the `GET` of a `route.ts` and writes the body to `dist/client/feed.xml`. `GET` has to answer 200.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ビルドのときの`request.url`のオリジンは、`site`に書いたオリジンです。',
              en: 'During the build, `request.url` has `site`’s origin.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`src/routes/sitemap.xml/route.ts`を置くと、ビルドが書く`sitemap.xml`の代わりになります。',
              en: 'A `src/routes/sitemap.xml/route.ts` replaces the `sitemap.xml` the build writes.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="refused" title={whatIsRefused}>
        <CodeCard code={REFUSED} lang="text" />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、リクエストが要るものを使えません。使うと、ビルドがエラーになります。使えないのは、次のものです。',
              en: 'Static mode refuses at build time whatever needs a request:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            () => text({ ja: 'Server Action', en: 'Server Actions' }),
            () => text({ ja: '`guard.ts`', en: '`guard.ts`' }),
            () =>
              text({
                ja: '`[...name]`のディレクトリ',
                en: '`[...name]` directories',
              }),
            () =>
              text({
                ja: 'ページの`search`のexport',
                en: 'A page’s `search` export',
              }),
            () =>
              text({
                ja: '`@k8ordo/framework/server`のimport',
                en: 'Imports of `@k8ordo/framework/server`',
              }),
            () =>
              text({
                ja: '`route.ts`の`GET`以外のメソッド',
                en: 'Methods other than `GET` in a `route.ts`',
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
              ja: "エラーは当てはまるファイルをすべて挙げ、`this application wants mode: 'server'`で終わります。`vite dev`も、モジュールをコンパイルした時点で同じエラーを出します。",
              en: "The error names every such file and ends with `this application wants mode: 'server'`. `vite dev` throws the same the moment it compiles the module.",
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
