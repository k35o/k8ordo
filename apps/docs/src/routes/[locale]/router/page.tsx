import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';

import styles from '../../../styles/pages/router.module.css';

const HERO_ROUTES = `export const routes = defineRoutes({
  '/': Home,
  '/products': ProductList,
  '/products/:id': ProductPage,
});`;

const HERO_APP = `export const App = () => <Router routes={routes} />;`;

const HERO_LINK = `<a href={href('/products/:id', { id: product.id })}>
  {product.name}
</a>`;

const CLAIM_ANCHOR = `export function ProductsLink({ children }: PropsWithChildren) {
  const onProducts = useMatch('/products');
  const inProducts = useMatch('/products/*', { inclusive: true });

  return (
    <a
      aria-current={onProducts ? 'page' : inProducts ? 'true' : undefined}
      href={href('/products')}
    >
      {children}
    </a>
  );
}`;

const CLAIM_TYPES_REGISTER = `declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}`;

const CLAIM_TYPES_HREF = `href('/products/:id', { id: '42' });
// '/products/42'

href('/prodcuts/:id', { id: '42' });
href('/products/:id');`;

const CLAIM_NAVIGATION_WAIT = `const [isPending, startTransition] = useTransition();

startTransition(async () => {
  await navigation.navigate(href('/products/:id', { id })).finished;
});`;

const CLAIM_NAVIGATION_ANIMATE = `<ViewTransition
  default="none"
  update={{ navigation: 'auto', default: 'none' }}
>
  <Outlet />
</ViewTransition>`;

export default function RouterPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock code={HERO_ROUTES} lang="ts" title="routes.ts" />
            <CodeBlock code={HERO_APP} lang="tsx" title="app.tsx" />
            <CodeBlock code={HERO_LINK} lang="tsx" title="product-card.tsx" />
          </>
        }
        directory="router"
        install="@k8ordo/router @k8ordo/field"
        name="@k8ordo/router"
        tagline={text({
          ja: 'Navigation APIと`<a>`で画面を切り替える、型の付いたReactのルーター',
          en: 'A typed React router that switches pages through the Navigation API and plain `<a>` links',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`<Router>`は`<a>`のクリックをNavigation APIで受け取り、ルート表にあるパスならページを読み込み直さずに画面を切り替えます。`<Link>`のような専用のコンポーネントはありません。',
            en: '`<Router>` receives clicks on `<a>` through the Navigation API. For a path in the route table, it changes the page without a full reload. There is no `<Link>` component.',
          }),
          text({
            ja: '表に無いパスや再読み込み、POSTの送信、ダウンロードはブラウザに任せます。今どのページにいるかは`useMatch`で調べます。',
            en: 'A path outside the table, a reload, a POST submission and a download are left to the browser. `useMatch` tells you which page is showing.',
          }),
        ]}
        title={text({ ja: '`<a>`のままのリンク', en: 'Links as plain `<a>`' })}
      >
        <CodeBlock code={CLAIM_ANCHOR} lang="tsx" title="products-link.tsx" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '`href`は、ルート表のパターンを文字列で受け取ります。`Register`にルート表を登録すると、表に無いパターンも足りないparamも型エラーになります。',
            en: '`href` takes a pattern from the route table as a string. Once the table is registered in `Register`, a pattern the table lacks and a missing param are both type errors.',
          }),
          text({
            ja: 'ページはルート表をimportせず、リンク先をパターンの文字列だけで書きます。ルート表とページが互いにimportし合う循環は起きません。',
            en: 'A page never imports the table. It names its links by pattern string alone, so the table and its pages never import each other.',
          }),
        ]}
        title={text({
          ja: 'ルート表で検査されるパス',
          en: 'Paths checked against the table',
        })}
      >
        <div className={styles.codes}>
          <CodeBlock
            code={CLAIM_TYPES_REGISTER}
            lang="ts"
            title="k8ordo-router.d.ts"
          />
          <CodeBlock
            callouts={{
              4: text({
                ja: '表に無いパターンなので型エラーになる',
                en: 'Not a pattern in the table: a type error',
              }),
              5: text({
                ja: ':idが無いので型エラーになる',
                en: 'Missing :id: a type error',
              }),
            }}
            code={CLAIM_TYPES_HREF}
            lang="ts"
            title="product-card.tsx"
          />
        </div>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '`navigation.navigate(href(…))`が返す`finished`は、新しいページが画面に表示されたときに解決します。`useTransition`の中で待てば、`isPending`は切り替えの間だけ`true`になります。',
            en: 'The `finished` promise from `navigation.navigate(href(…))` resolves once the new page is on screen. Await it inside `useTransition`, and `isPending` is `true` only while the page changes.',
          }),
          text({
            ja: "ページの切り替えには、Reactのトランジションの種類として`navigation`が付きます。`<ViewTransition>`の`update`で`navigation`だけを`'auto'`にすると、ページを切り替えるときだけアニメーションします。",
            en: "Every page change carries the React transition type `navigation`. Set `navigation` to `'auto'` in the `update` prop of `<ViewTransition>`, and only page changes animate.",
          }),
        ]}
        title={text({
          ja: 'ページの切り替えの待機とアニメーション',
          en: 'Awaiting and animating page changes',
        })}
      >
        <div className={styles.codes}>
          <CodeBlock
            code={CLAIM_NAVIGATION_WAIT}
            lang="tsx"
            title="open-product.tsx"
          />
          <CodeBlock
            code={CLAIM_NAVIGATION_ANIMATE}
            lang="tsx"
            title="layout.tsx"
          />
        </div>
      </LandingClaim>
    </div>
  );
}
