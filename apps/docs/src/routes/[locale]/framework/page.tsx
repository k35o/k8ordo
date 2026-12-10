import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { Rich } from '../../../components/rich';

import styles from '../../../styles/pages/framework.module.css';

const PAGE = `export const params = field.object({ id: field.integer({ min: 1 }) });

export default async function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  const product = await productOf(id);
  if (product === undefined) notFound();
  return <h1>{product.name}</h1>;
}`;

const STATIC_CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    framework({ mode: 'static', site: 'https://example.com' }),
  ],
});`;

const SERVER_CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'server' })],
});`;

const MODES = [
  {
    id: 'static',
    name: () => 'static',
    body: () =>
      text({
        ja: 'ビルドがページをHTMLに書き出すので、ファイルを置くだけで配信できます。`[id]`の値は`paths.ts`で並べます。ほかの値は、`fallback.tsx`を置けばブラウザでレンダーします。Server\u00A0Actionは使えません。',
        en: 'The build writes each page as HTML, so any host that serves files can serve the site. `paths.ts` lists the `[id]` values to write, and a `fallback.tsx` renders any other value in the browser. Server Actions are not available.',
      }),
  },
  {
    id: 'server',
    name: () => 'server',
    body: () =>
      text({
        ja: 'リクエストのたびにページをレンダーするので、ページでCookieとヘッダーを読めます。Server\u00A0Actionも使えます。',
        en: 'Pages are rendered per request, so a page can read cookies and headers. Server Actions are available too.',
      }),
  },
];

export default function FrameworkPage() {
  const twoModes = text({ ja: '2つのモード', en: 'Two modes' });
  return (
    <PackageLanding
      install="pnpm add -D @k8ordo/framework @k8ordo/field @k8ordo/router"
      name="@k8ordo/framework"
      start="/:locale/framework/get-started"
      tagline={text({
        ja: 'Viteで動くReact Server Componentsのフレームワークです。同じ書き方のまま、サーバーなしかサーバーありかを選べます。',
        en: 'A React Server Components framework on Vite. The same code runs with or without a server.',
      })}
    >
      <LandingSection
        body={text({
          ja: '`src/routes/`の下のディレクトリがURLになり、`[id]`はパラメータになります。`id`は`params`で宣言した型でページに渡り、宣言に合わない値のURLは404になります。',
          en: 'The directories under `src/routes/` become URLs, and `[id]` becomes a param. `id` reaches the page as the type declared in `params`, and a URL whose value does not match the declaration is a 404.',
        })}
        title={text({
          ja: 'ルーティング',
          en: 'Routing',
        })}
      >
        <CodeCard
          code={PAGE}
          lang="tsx"
          notes={{
            PageProps: text({
              ja: '宣言からparamsの型が付く',
              en: 'The declaration types params',
            }),
            notFound: text({
              ja: '近くのnot-found.tsxを404で返す',
              en: 'The nearest not-found.tsx answers with 404',
            }),
          }}
          title="src/routes/products/[id]/page.tsx"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: 'モードは`framework()`の`mode`で選びます。',
          en: 'The mode is the `mode` option of `framework()`.',
        })}
        title={twoModes}
      >
        <CodeToggle
          defaultId="static"
          label={twoModes}
          options={[
            {
              id: 'static',
              label: 'static',
              content: (
                <CodeCard
                  code={STATIC_CONFIG}
                  lang="ts"
                  notes={{
                    site: text({
                      ja: 'sitemap.xmlなどのURLに使うオリジン',
                      en: 'The origin of the URLs the build writes, as in sitemap.xml',
                    }),
                  }}
                  title="vite.config.ts"
                />
              ),
            },
            {
              id: 'server',
              label: 'server',
              content: (
                <CodeCard
                  code={SERVER_CONFIG}
                  lang="ts"
                  title="vite.config.ts"
                />
              ),
            },
          ]}
        />
        <div className={styles.pair}>
          {MODES.map((mode) => (
            <article className={styles.card} key={mode.id}>
              <p className={styles.name}>{mode.name()}</p>
              <p className={styles.body}>
                <Rich>{mode.body()}</Rich>
              </p>
            </article>
          ))}
        </div>
      </LandingSection>
    </PackageLanding>
  );
}
