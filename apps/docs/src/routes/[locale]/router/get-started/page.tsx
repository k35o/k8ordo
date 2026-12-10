import { text } from '@k8ordo/i18n';

import { TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { codeLines } from '../../../../components/code-tokens';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';
import { LINKS_CODE } from '../../../../demos/router/links-code';
import { LinksWindow } from '../../../../demos/router/router-demo';

const TABLE = `import { defineRoutes } from '@k8ordo/router';

import { Home } from './pages/home';
import { NotFound } from './pages/not-found';
import { ProductPage } from './pages/product-page';

export const routes = defineRoutes({
  '/': Home,
  '/products/:id': ProductPage,
  '/*': NotFound,
});

declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}`;

const MAIN = `import { Router } from '@k8ordo/router';
import { createRoot } from 'react-dom/client';

import { routes } from './routes';

const root = document.querySelector('#root');
if (root === null) throw new Error('#root is missing');
createRoot(root).render(<Router routes={routes} />);`;

const PAGE = `import { href, useParams } from '@k8ordo/router';

export function ProductPage() {
  const { id } = useParams('/products/:id');
  return (
    <>
      <h1>Product {id}</h1>
      <a href={href('/')}>Home</a>
    </>
  );
}`;

export default async function RouterGetStartedPage() {
  const links = await codeLines(LINKS_CODE);
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/router')}
      path="/:locale/router/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/router" />
        <p>
          <Rich>
            {text({
              ja: 'Viteのアプリで使います。リンクを作るときもURLを照らし合わせるときも、Viteの`import.meta.env.BASE_URL`を読みます。',
              en: 'Use it in a Vite application. Building a link and matching a URL both read Vite’s `import.meta.env.BASE_URL`.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'を使うアプリでは、`src/routes/`のファイルからURLとページの対応表が作られます。そのため、対応表を書く手順とマウントする手順は要りません。`href`や`useParams`は`@k8ordo/framework`からimportします。',
              en: ' builds the table from your route files, so an application on it skips writing the table and mounting. Import `href`, `useParams` and the rest from `@k8ordo/framework`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="table"
        title={text({ ja: '対応表を書く', en: 'Write the table' })}
      >
        <CodeCard
          code={TABLE}
          lang="ts"
          marks={[8, 9, 10, 15]}
          title="src/routes.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'URLとページの対応表は、`defineRoutes`にパターンとページのコンポーネントを並べて書きます。パターンは書いた順に照らし合わせるので、どのパスにも合う`/*`は最後に置きます。',
              en: 'Write the table by listing each pattern with its page component in `defineRoutes`. Patterns are matched in the order written, so `/*`, which matches any path, goes last.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Register`に表を登録すると、`href`や`useParams`に表に無いパターンを渡したときに型エラーになります。',
              en: 'With the table registered in `Register`, passing `href` or `useParams` a pattern the table lacks is a type error.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="mount"
        title={text({ ja: 'マウントする', en: 'Mount it' })}
      >
        <CodeCard code={MAIN} lang="tsx" marks={[8]} title="src/main.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`<Router>`はブラウザでだけレンダーするので、`createRoot`でマウントします。',
              en: '`<Router>` renders in the browser only, so mount it with `createRoot`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '表にあるどのパスを開いても`index.html`が返るように、サーバーを設定します。Viteの開発サーバーと`vite preview`は、設定しなくても`index.html`を返します。',
              en: 'Set the server up to answer every path in the table with `index.html`. Vite’s dev server and `vite preview` already do.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="page"
        title={text({ ja: 'ページを書く', en: 'Write a page' })}
      >
        <CodeCard
          code={PAGE}
          lang="tsx"
          marks={[4, 8]}
          title="src/pages/product-page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`useParams`はパラメータを読み、`href`はパターンからURLを作ります。`/products/42`では、`id`は`'42'`です。",
              en: "`useParams` reads the params, and `href` builds a URL from a pattern. On `/products/42`, `id` is `'42'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どちらもパターンを文字列で受け取るので、ページのファイルで表をimportする必要はありません。',
              en: 'Both take the pattern as a string, so a page never imports the table.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リンク専用のコンポーネントは無く、ふつうの`<a>`をクリックすると、ページ全体を読み込み直さずに表示が切り替わります。',
              en: 'There is no link component. Clicking a plain `<a>` changes the page without loading a new document.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '商品を選ぶと、URLとページが変わります。',
            en: 'Pick a product, and the address and the page change.',
          }),
          text({
            ja: '`useMatch`は商品のページでだけパラメータを返し、ほかのページでは`null`を返します。',
            en: '`useMatch` returns the params on a product page alone, and `null` elsewhere.',
          }),
          text({
            ja: '無いページを開くと、`/*`のページになります。',
            en: 'Open the missing page, and the `/*` page renders.',
          }),
        ]}
        title={text({
          ja: 'リンクで切り替える',
          en: 'Changing pages by link',
        })}
      >
        <LinksWindow code={links} />
      </TryIt>
    </LearnPage>
  );
}
