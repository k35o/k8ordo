import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const HREF = `<a href={href('/products/:id', { id: product.id })}>{product.name}</a>
<a href={href('/')}>Home</a>`;

const BIND = `import { bindParams } from '@k8ordo/router';

import { locales } from './i18n';

export const href = bindParams(() => ({ locale: locales.getLocale() }));`;

const BOUND = `<a href={href('/:locale/products/:id', { id: '42' })}>Product</a>`;

const CURRENT = `import { href, useMatch } from '@k8ordo/router';

export function ProductsLink() {
  const here = useMatch('/products') !== null;
  const below = useMatch('/products/*') !== null;
  return (
    <a
      aria-current={here ? 'page' : below ? 'true' : undefined}
      href={href('/products')}
    >
      Products
    </a>
  );
}`;

const PENDING = `import { usePendingPathname } from '@k8ordo/router';

export function Progress() {
  const pending = usePendingPathname();
  if (pending === null) return null;
  return <progress aria-label={\`Loading \${pending}\`} />;
}`;

const BASE = `import { href, withBase } from '@k8ordo/router';

const products = href('/products');
const logo = withBase('/logo.svg');`;

export default function RouterLinksPage() {
  const hrefText = text({ ja: '`href`', en: '`href`' });
  const sharedParam = text({ ja: '共通のパラメータ', en: 'A shared param' });
  const currentPage = text({ ja: '現在のページ', en: 'The current page' });
  const pageLoading = text({
    ja: '読み込み中のページ',
    en: 'The page loading',
  });
  const basePath = text({ ja: 'ベースのパス', en: 'The base path' });
  return (
    <LearnPage
      introduction={text({
        ja: 'パターンからリンクを作り、現在のページに印を付けます。',
        en: 'Build links from patterns, and mark the page the visitor is on.',
      })}
      path="/:locale/router/links"
    >
      <LearnSection id="href" title={hrefText}>
        <CodeCard code={HREF} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '`href`は、パターンとパラメータからURLを作ります。パラメータの無いパターンには、2つ目の引数を渡しません。',
              en: '`href` builds a URL from a pattern and its params. A pattern without params takes no second argument.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値は`encodeURIComponent`でエスケープします。数や真偽値も、そのまま渡せます。',
              en: 'Each value is escaped with `encodeURIComponent`. Numbers and booleans go in as they are.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'コードからページを切り替えるときは、`href(…)`で作ったURLを`navigation.navigate()`に渡します。',
              en: 'To change the page from code, pass the URL `href(…)` builds to `navigation.navigate()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<a href="/products">`のように文字列で書いたパスは、型で確かめられません。',
              en: 'A path written as a string, such as `<a href="/products">`, is checked by no type. ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/lint">
            <InlineCode>@k8ordo/lint</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の`router`プリセットが、lintのエラーにします。',
              en: '’s `router` preset reports it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="bind" title={sharedParam}>
        <CodeCard code={BIND} lang="ts" marks={[5]} title="src/links.ts" />
        <CodeCard code={BOUND} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '`bindParams`は、どのリンクにも入るパラメータを省ける`href`を作ります。例では、`:locale`を書かずにリンクを作れます。',
              en: '`bindParams` makes an `href` that leaves out a param every link shares. Here, a link needs no `:locale`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`bindParams`に渡した関数は、`href`を呼ぶたびに呼ばれるので、その時点のロケールが入ります。`href`に渡した値は、関数が返す値より優先します。',
              en: 'The function given to `bindParams` runs at every `href` call, so the current locale goes in. A value passed to `href` wins over the function’s.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '例の`locales`は、',
              en: 'The `locales` here is the locale set defined with ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/i18n">
            <InlineCode>@k8ordo/i18n</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'で定義したロケールの一覧です。',
              en: '.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="current" title={currentPage}>
        <CodeCard
          code={CURRENT}
          lang="tsx"
          marks={[4, 5, 8]}
          title="src/components/products-link.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useMatch`は、現在のパスがパターンに合うとパラメータを、合わないと`null`を返します。',
              en: '`useMatch` returns the params when the current path matches the pattern, and `null` when it does not.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/*`を足したパターンは、その下のページに合います。`{ inclusive: true }`を渡すと、そのページ自身にも合います。',
              en: 'A pattern with `/*` added matches the pages below it. With `{ inclusive: true }`, it matches the page itself too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useMatch`はフックなので、Server Componentでは`matchPath(pattern, pathname)`に現在のパスを渡して使います。',
              en: '`useMatch` is a hook, so a Server Component passes the current path to `matchPath(pattern, pathname)` instead.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`usePathname`は、ベースのパスと末尾の`/`を除いた現在のパスを返します。クエリと`#`の後ろは含みません。',
              en: '`usePathname` returns the current path without the base and trailing slashes. It never includes the search or the `#` part.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '現在のページかどうかを、`usePathname() === href(…)`のように比べないでください。ベースのパスや末尾の`/`で食い違います。',
              en: 'Never tell the current page by comparing `usePathname() === href(…)`: the base path and trailing slashes would differ.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="pending" title={pageLoading}>
        <CodeCard
          code={PENDING}
          lang="tsx"
          marks={[4]}
          title="src/components/progress.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`usePathname`は、URLが変わった時点で変わります。次のページが画面に出るのは、その後です。',
              en: '`usePathname` changes when the URL changes. The next page reaches the screen after that.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`usePendingPathname`は、読み込み中のページのパスを返します。次のページが画面に出ると、`null`に戻ります。',
              en: '`usePendingPathname` returns the path of the page loading. It goes back to `null` once that page is on screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Providerで囲む必要は無く、どのコンポーネントから読んでも同じ値です。パスが変わらないナビゲーションでは、`null`のままです。',
              en: 'It needs no provider, and every component reads the same value. A navigation that keeps the path leaves it `null`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="base" title={basePath}>
        <CodeCard code={BASE} lang="ts" marks={[3, 4]} />
        <p>
          <Rich>
            {text({
              ja: "Viteの`base`を`/docs/`にすると、`href('/products')`は`/docs/products`を返します。",
              en: "With Vite’s `base` set to `/docs/`, `href('/products')` returns `/docs/products`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '表にはベースを書きません。`usePathname`が返すパスにも、表と照らし合わせるパスにも、ベースは入りません。',
              en: 'The table never spells the base. `usePathname` and the matching both read the path without it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`public/`のファイルのような表の外のパスには、`withBase`を使います。',
              en: 'For a path outside the table, such as a file in `public/`, use `withBase`.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
