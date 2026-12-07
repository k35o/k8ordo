import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { MatchDemo } from '../../../../demos/router/location/match-demo';

const PATHNAME = `import { usePathname } from '@k8ordo/router';

export function CurrentPath() {
  const pathname = usePathname();
  return <p>You are at {pathname}</p>;
}`;

const MATCH = `import { href, useMatch } from '@k8ordo/router';

export function ProductsLink() {
  const isCurrent = useMatch('/products') !== null;

  return (
    <a
      aria-current={isCurrent ? 'page' : undefined}
      href={href('/products')}
    >
      Products
    </a>
  );
}`;

const SECTION = `matchPath('/products/*', '/products/42'); // {}
matchPath('/products/*', '/products'); // null
matchPath('/products/*', '/products', { inclusive: true }); // {}`;

const PENDING = `import { usePendingPathname } from '@k8ordo/router';

export function Progress() {
  const pending = usePendingPathname();
  if (pending === null) return null;

  return <p role="status">Loading {pending}…</p>;
}`;

const PAGE_VIEW = `import { usePageView } from '@k8ordo/router';

export function ViewCounter({ slug }: { slug: string }) {
  usePageView(() => {
    void fetch(\`/api/posts/\${slug}/views\`, {
      method: 'POST',
      keepalive: true,
    });
  });
  return null;
}`;

const PARAMS = `import { useParams } from '@k8ordo/router';

export function ProductPage() {
  const { id } = useParams('/products/:id');
  return <h1>Product {id}</h1>;
}`;

const PARAMS_ERROR =
  'useParams: asked for the params of "/products/:id" under a page of "/products"';

const SHARED = "const product = useMatch('/products/:id');";

export default function RouterLocationPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'ブラウザが今開いているパスを読んで、現在のページへのリンクに`aria-current`を付けたり、読み込み中のページを表示したりします。表示されたページを数えることもできます。',
        en: 'Read the path the browser is on, to set `aria-current` on the link to the current page or show which page is loading. You can also count the pages shown.',
      })}
      path="/:locale/router/location"
    >
      <DocSection
        id="pathname"
        title={text({ ja: '今のパス', en: 'Current path' })}
      >
        <CodeBlock
          code={PATHNAME}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/current-path.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`usePathname`は、ブラウザが今開いているパスを返します。末尾のスラッシュは取り除いて返します。パスはデコードしないので、日本語のような文字はパーセントエンコードされたまま返ります。',
              en: '`usePathname` returns the path the browser is on, with any trailing slash dropped. The path is not decoded: characters such as Japanese come back percent-encoded.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '再描画されるのはパスが変わったときだけです。クエリは返さず、クエリが変わっても再描画されません。クエリは',
              en: 'It re-renders only when the path changes. The query string is not returned, and a change to it does not re-render. Read the query with ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/state/url">
            <Rich>
              {text({ ja: '`@k8ordo/state`', en: '`@k8ordo/state`' })}
            </Rich>
          </LocaleAnchor>
          <Rich>{text({ ja: 'で読みます。', en: '.' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ルート表は要らないので、`@k8ordo/framework`の下でも同じように使えます。',
              en: 'It needs no route table, so it works the same under `@k8ordo/framework`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="match"
        title={text({ ja: 'ページの判定', en: 'Current page match' })}
      >
        <CodeBlock
          code={MATCH}
          lang="tsx"
          marks={{ 4: 'highlight', 8: 'highlight' }}
          title="src/products-link.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useMatch`は、今のパスがパターンに合えばそのparamを返します。合わなければ`null`を返します。ナビゲーションのリンクに`aria-current`を付けるときに使います。',
              en: '`useMatch` returns the params when the current path matches the pattern, and `null` when it does not. Use it to set `aria-current` on a navigation link.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<Link>`のようなコンポーネントは無いので、`aria-current`はこのように自分で付けます。`useMatch`も、再描画されるのはパスが変わったときだけです。',
              en: 'There is no `<Link>` component, so you set `aria-current` yourself, as above. `useMatch` also re-renders only when the path changes.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="section"
        title={text({ ja: '`/*`のパターン', en: 'Patterns ending in `/*`' })}
      >
        <CodeBlock code={SECTION} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'パターンの後ろに`/*`を付けると、そのパターンより下のパスに合います。サイドバーのように、どの節を開いているかを知りたいときに使います。',
              en: 'A pattern followed by `/*` matches every path below it. Use it when a sidebar needs to know which section is open.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products/*`は、`/products`そのものには合いません。`/products`そのものにも合わせるときは、`{ inclusive: true }`を渡します。',
              en: '`/products/*` does not match `/products` itself. To match `/products` as well, pass `{ inclusive: true }`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`matchPath`は、渡したパスに対して`useMatch`と同じ判定をする関数です。`/*`を付けられるのは、ルート表にあるパターンの後ろだけです。`Register`を拡張していれば、表に無いパターンは型エラーになります。',
              en: '`matchPath` makes the same check as `useMatch` against a path you pass in. `/*` can only follow a pattern in the route table. With `Register` augmented, a pattern the table lacks is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '今のページへのリンクに印を付けるとき、Server Componentでは`matchPath(パターン, pathname)`を、Client Componentでは`useMatch(パターン)`を使います。`matchPath`はディレクティブの無いモジュールにあるので、フレームワークのレイアウトが受け取る`pathname`でそのまま呼べます。`pathname === href(…)`のように比べてはいけません。`pathname`はルート表の書き方で、`href`はViteの`base`を付けたURLなので、`base`の下では一致しません。',
              en: 'To mark the link to the current page, a Server Component asks `matchPath(pattern, pathname)` and a Client Component asks `useMatch(pattern)`. `matchPath` lives in a module with no directive, so a framework layout calls it with the `pathname` it receives. Never compare `pathname === href(…)`: `pathname` is in the route table’s terms and `href` returns a URL with Vite’s `base` in front, so under a `base` they never agree.',
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: 'このページで`usePathname`が返したパスから始めて、`matchPath`の結果を確かめます。',
          en: 'Starts from the path `usePathname` returns on this page and shows what `matchPath` answers.',
        })}
        id="demo"
        steps={[
          text({
            ja: "最初は、パターンが`/:locale/router/*`で、パスがこのページのパスです。結果は`{ locale: 'ja' }`で、`/*`に合った部分はparamに入りません。",
            en: "It starts with the pattern `/:locale/router/*` and this page’s path. The result is `{ locale: 'en' }`: what `/*` matched is not a param.",
          }),
          text({
            ja: 'パスを`/ja/router`に書き換えると、結果は`null`になります。`/*`は、パターン自身のページには合いません。',
            en: 'Change the path to `/en/router`. The result is `null`: `/*` does not match the pattern’s own page.',
          }),
          text({
            ja: "「inclusive」をオンにすると、結果が`{ locale: 'ja' }`に戻ります。",
            en: "Turn on “inclusive”. The result is `{ locale: 'en' }` again.",
          }),
          text({
            ja: 'パスの末尾に`/`を足しても、結果は変わりません。比べる前に末尾のスラッシュを取り除きます。',
            en: 'Add a `/` to the end of the path. The result does not change: the trailing slash is removed before comparing.',
          }),
        ]}
        title={text({ ja: '照合のデモ', en: 'Matching demo' })}
      >
        <MatchDemo />
      </Playground>

      <DocSection
        id="pending"
        title={text({ ja: '読み込み中のパス', en: 'Pending path' })}
      >
        <CodeBlock
          code={PENDING}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/progress.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`usePendingPathname`は、読み込み中のページのパスを返します。何も読み込んでいないときは`null`です。',
              en: '`usePendingPathname` returns the path of the page being loaded, or `null` when nothing is loading.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページを移るとき、URLが先に書き換わり、新しいページは準備ができてから画面に出ます。遅いナビゲーションでは、`usePathname`がもう新しいパスを返しているのに、画面には前のページが残っています。',
              en: 'On a page change the URL changes first, and the new page appears once it is ready. On a slow navigation, `usePathname` already returns the new path while the previous page is still on screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値はナビゲーションが始まった時点で入り、新しいページが画面に出ると`null`に戻ります。ナビゲーションの中断や読み込みの失敗でも`null`に戻ります。クエリだけを変える更新では、ページが読み込み直さない限り値は入りません。',
              en: 'It is set as the navigation starts and goes back to `null` once the new page is on screen, or when the navigation is abandoned or fails to load. An update that changes only the query does not set it, unless the page loads again for it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="page-view"
        title={text({ ja: 'ページの表示', en: 'Page views' })}
      >
        <CodeBlock
          code={PAGE_VIEW}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/view-counter.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`usePageView`は、DOMの`pageshow`イベントとは別のものです。`pageshow`は文書の読み込みとバックフォワードキャッシュからの復元でだけ発火し、ルーターが描くページの移動では発火しません。',
              en: '`usePageView` is not the DOM’s `pageshow` event. `pageshow` fires only when the document loads and when the back/forward cache brings it back, never for a page change the router renders.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`usePageView`は、そのコンポーネントを含むページが表示されるたびにcallbackを呼びます。ルートレイアウトに置けばすべてのページで呼ばれ、ページに置けばそのページだけで呼ばれます。',
              en: '`usePageView` calls the callback each time a page with the component on it is shown. In the root layout it is called for every page, and in a page only for that page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページが表示されるのは、文書を読み込んだとき、別のページへ移ったとき、バックフォワードキャッシュから文書が戻ったときです。別のページへの移動には、リンクと`navigation.navigate()`と戻る/進むが含まれます。クエリやフラグメントだけの変更と、読み込み中に取り消した移動では呼びません。',
              en: 'A page is shown when the document loads, when the visitor moves to another page, and when the back/forward cache brings the document back. Moving to another page includes a link, `navigation.navigate()`, and going back or forward. A change of only the query or the fragment does not call it, nor does a move called off while it loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '呼ぶのは新しいページを描画したあとで、`<title>`はもう新しいページのものです。1つのコンポーネントで、1回の表示につき1回だけ呼びます。ページが表示されたあとで現れたコンポーネントは、現れたときにそのページの分を1回呼びます。',
              en: 'It calls back after the new page is painted, with its `<title>` in place, and once per component for each page shown. A component that appears after its page was shown calls back for that page when it appears.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="params"
        title={text({ ja: 'paramの読み取り', en: 'Reading params' })}
      >
        <CodeBlock
          code={PARAMS}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/pages/product-page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`<Router>`が表示するページは、`useParams`に自分のパターンを渡してparamを読みます。型はパターンの文字列から推論され、値はいつも文字列です。',
              en: 'A page rendered by `<Router>` reads its params by passing `useParams` its own pattern. The type is inferred from the pattern string, and every value is a string.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '渡すパターンは、このコンポーネントがそのパターンのページとして表示されるという宣言でもあります。別のパターンのページの中で表示すると、次のエラーになります。',
              en: 'The pattern also declares that this component renders as the page at that pattern. Rendered under another pattern, it fails with this error:',
            })}
          </Rich>
        </p>
        <CodeBlock code={PARAMS_ERROR} lang="text" />
        <p>
          <Rich>
            {text({
              ja: '複数のページで使い回すコンポーネントは、`useMatch`にパターンを渡して、そのページが開いているときのparamを読みます。',
              en: 'A component shared by several pages passes a pattern to `useMatch` instead, and reads the params while that page is open.',
            })}
          </Rich>
        </p>
        <CodeBlock code={SHARED} lang="ts" />
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/framework`の下では`useParams`は使えず、ページは`params`をpropsで受け取ります（',
                en: 'Under `@k8ordo/framework`, `useParams` does not work; a page receives `params` as a prop (see ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/params" />
            <Rich>{text({ ja: '）。', en: ').' })}</Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
