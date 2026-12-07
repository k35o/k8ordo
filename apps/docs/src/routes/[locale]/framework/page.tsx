import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';

import styles from '../../../styles/pages/framework.module.css';

const HERO_CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});`;

const HERO_PAGE = `export default function ProductsPage() {
  return <h1>Products</h1>;
}`;

const HERO_OUTPUT = `dist/client/
  products/index.html`;

const CLAIM_ROUTES = `src/routes/
  layout.tsx
  page.tsx
  not-found.tsx
  products/
    page.tsx
    [id]/page.tsx`;

const CLAIM_STATIC = `framework({ mode: 'static', site: 'https://example.com' });`;

const CLAIM_STATIC_RUN = `vite build`;

const CLAIM_SERVER = `framework({ mode: 'server' });`;

const CLAIM_SERVER_RUN = `vite build
node dist/server.js`;

export default function FrameworkPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock code={HERO_CONFIG} lang="ts" title="vite.config.ts" />
            <CodeBlock
              code={HERO_PAGE}
              lang="tsx"
              title="src/routes/products/page.tsx"
            />
            <CodeBlock code={HERO_OUTPUT} lang="text" title="vite build" />
          </>
        }
        directory="framework"
        install="-D @k8ordo/framework @k8ordo/router @k8ordo/field"
        name="@k8ordo/framework"
        tagline={text({
          ja: '同じ書き方のまま、サーバーなしかサーバーありかを選べるReact Server Componentsのフレームワーク',
          en: 'A React Server Components framework that lets the same code run with or without a server',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`src/routes/`の下のディレクトリがURLの階層になり、`page.tsx`がそのURLのページになります。`[id]`はパラメータです。',
            en: 'Under `src/routes/`, a directory is a URL segment and `page.tsx` is the page at that URL. `[id]` is a parameter.',
          }),
          text({
            ja: 'ほかのルートが先に一致して表示されないページや、同じURLになるファイルが2つあると、ビルドできません。エラーにはファイル名が出ます。',
            en: 'A page another route always answers first, or two files for the same URL, fail the build, and the error names the files.',
          }),
        ]}
        title={text({
          ja: 'ディレクトリ構成で決まるURL',
          en: 'URLs from the directory tree',
        })}
      >
        <CodeBlock code={CLAIM_ROUTES} lang="text" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: "`mode: 'static'`はページをビルド時に描画し、サーバーなしで静的ホスティングに置けるアプリにします。`mode: 'server'`はリクエストごとにサーバーで描画し、Server ActionやCookieも使えるアプリにします。",
            en: "`mode: 'static'` renders the pages at build time, into an app that goes on a static host with no server. `mode: 'server'` renders on a server per request, into an app that can also use Server Actions and cookies.",
          }),
          text({
            ja: 'ページやレイアウトの書き方は、どちらのモードでも同じです。',
            en: 'Pages and layouts are written the same way in both modes.',
          }),
        ]}
        title={text({
          ja: 'アプリごとに選ぶ2つのモード',
          en: 'Two modes, chosen per app',
        })}
      >
        <div className={styles.codes}>
          <CodeBlock code={CLAIM_STATIC} lang="ts" title="vite.config.ts" />
          <CodeBlock code={CLAIM_STATIC_RUN} lang="bash" title="Terminal" />
          <CodeBlock code={CLAIM_SERVER} lang="ts" title="vite.config.ts" />
          <CodeBlock code={CLAIM_SERVER_RUN} lang="bash" title="Terminal" />
        </div>
      </LandingClaim>
    </div>
  );
}
