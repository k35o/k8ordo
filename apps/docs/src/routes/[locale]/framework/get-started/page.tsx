import { text } from '@k8ordo/i18n';

import { Caution, TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { codeLines } from '../../../../components/code-tokens';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';
import { FRAMEWORK_CODES } from '../../../../demos/framework/framework-code';
import { FrameworkDemo } from '../../../../demos/framework/framework-demo';

const TSCONFIG = `{
  "compilerOptions": { "moduleResolution": "bundler", "jsx": "react-jsx" },
  "include": ["src/**/*.ts", "src/**/*.tsx", ".k8ordo/**/*.ts", "*.ts"]
}`;

const CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});`;

const LAYOUT = `import type { LayoutProps } from '@k8ordo/framework';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
      </head>
      <body>{children}</body>
    </html>
  );
}`;

const PAGE = `import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

export const params = field.object({ id: field.integer({ min: 1 }) });

export default function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  return <h1>Product {id}</h1>;
}`;

const PATHS = `import type { Paths } from '@k8ordo/framework';

const paths: Paths<'/products/:id'> = () => [1, 2, 3];
export default paths;`;

const BUILD = `pnpm exec vite dev
pnpm exec vite build`;

export default async function FrameworkGetStartedPage() {
  const codes = {
    static: await codeLines(FRAMEWORK_CODES.static),
    server: await codeLines(FRAMEWORK_CODES.server),
  };
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/framework')}
      path="/:locale/framework/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall dev name="@k8ordo/framework" />
        <p>
          <LocaleAnchor path="/:locale/router">
            <InlineCode>@k8ordo/router</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'を入れるのは、アプリとフレームワークが同じコピーを使うためです。`href`などの`@k8ordo/router`の関数は、`@k8ordo/framework`からimportします。',
              en: ' is installed so the application and the framework share one copy. Import its names, such as `href`, from `@k8ordo/framework`.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/field">
            <InlineCode>@k8ordo/field</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、パラメータと環境変数の宣言に使います。',
              en: ' declares params and environment variables.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どのパッケージも、開発時の依存として入れます。staticモードのビルドはファイルだけになり、serverモードのビルドは依存をすべて`dist/`に含めるためです。',
              en: 'All of them are dev dependencies: a static build is only files, and a server build bundles every dependency into `dist/`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="tsconfig"
        title={text({ ja: 'TypeScriptの設定', en: 'TypeScript' })}
      >
        <CodeCard
          code={TSCONFIG}
          lang="json"
          marks={[2, 3]}
          title="tsconfig.json"
        />
        <p>
          <Rich>
            {text({
              ja: '`moduleResolution`は`bundler`にして、`include`に`.k8ordo/`を入れます。',
              en: 'Set `moduleResolution` to `bundler`, and include `.k8ordo/`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`.k8ordo/`には、`vite dev`と`vite build`が、URLとページの対応表とその型を書き出します。',
              en: '`vite dev` and `vite build` write the route table and its types into `.k8ordo/`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="config"
        title={text({ ja: 'モードを選ぶ', en: 'Pick a mode' })}
      >
        <CodeCard code={CONFIG} lang="ts" marks={[5]} title="vite.config.ts" />
        <p>
          <Rich>
            {text({
              ja: '`framework()`の`mode`で、2つのモードから1つを選びます。staticモードはビルドでどのページもファイルに書き出し、serverモードはリクエストのたびにページをレンダーします。',
              en: '`framework()`’s `mode` picks one of two modes. Static mode writes every page into a file at build time, and server mode renders a page per request.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、サイトを配信するオリジンを`site`に書きます。`sitemap.xml`のURLは、このオリジンから始まります。',
              en: 'Static mode needs `site`, the origin the site is served from. The URLs in `sitemap.xml` are written at that origin.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`framework()`は、ReactのViteプラグインとRSCのプラグインも含みます。アプリでは、この2つを足しません。',
              en: '`framework()` includes React’s Vite plugin and the RSC plugin, so the application adds neither.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="layout"
        title={text({
          ja: '一番外側のレイアウト',
          en: 'The root layout',
        })}
      >
        <CodeCard
          code={LAYOUT}
          lang="tsx"
          marks={[5, 7]}
          title="src/routes/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`src/routes/layout.tsx`は、`<html>`からページ全体をレンダーします。HTMLのテンプレートはありません。',
              en: '`src/routes/layout.tsx` renders the whole page, from `<html>` down. There is no HTML template.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<meta charSet="utf-8" />`は、`<head>`の最初に書きます。',
              en: 'Write `<meta charSet="utf-8" />` first in `<head>`.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: '静的なホストは、文字コードを付けずにHTMLを送ることがあります。ほかの文字コードで読まれたページは、CSPのハッシュが合わず、ハイドレーションされません。',
                en: 'A static host may send HTML without a charset. A page read in another encoding fails its CSP hashes and never hydrates.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection
        id="page"
        title={text({ ja: 'ページを書く', en: 'Write a page' })}
      >
        <CodeCard
          code={PAGE}
          lang="tsx"
          marks={[4, 7]}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`[id]`のディレクトリは、URLのパラメータ`:id`になります。このページは、`/products/:id`に答えます。',
              en: 'An `[id]` directory is the URL param `:id`. This page answers `/products/:id`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`params`の宣言は、`:id`を1以上の整数として読みます。`/products/3`では、`id`は文字列ではなく数の`3`です。',
              en: 'The `params` declaration reads `:id` as an integer of at least 1. On `/products/3`, `id` is the number `3`, not a string.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products/abc`のように宣言に合わないURLは、404になります。',
              en: 'A URL the declaration refuses, such as `/products/abc`, is a 404.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="paths"
        title={text({
          ja: '書き出す値を返す',
          en: 'Return the values to write',
        })}
      >
        <CodeCard
          code={PATHS}
          lang="ts"
          marks={[3]}
          title="src/routes/products/[id]/paths.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、パラメータのディレクトリに`paths.ts`を置き、書き出す値を返します。例のビルドは、`/products/1`から`/products/3`までの3ページを書き出します。',
              en: 'In static mode, a param’s directory holds a `paths.ts` that returns the values to write. Here the build writes three pages, `/products/1` to `/products/3`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products/7`のように`paths.ts`が返さない値には、ホストが404を返します。serverモードは`paths.ts`を読まず、どの`id`もリクエストのたびにレンダーします。',
              en: 'Any other value, such as `/products/7`, gets the host’s 404. Server mode never reads `paths.ts`, and renders any `id` per request.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="build"
        title={text({ ja: 'ビルドする', en: 'Build it' })}
      >
        <CodeCard code={BUILD} lang="bash" />
        <p>
          <Rich>
            {text({
              ja: '`vite dev`で開発用のサーバーを起動し、`vite build`でビルドします。',
              en: 'Start the development server with `vite dev`, and build with `vite build`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードのビルドは、`dist/client/`にページごとの`index.html`を書きます。例では、`dist/client/products/1/index.html`のように3ページ分を書きます。',
              en: 'A static build writes an `index.html` per page into `dist/client/`. Here that is three pages, such as `dist/client/products/1/index.html`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードのビルドは`dist/`を書きます。サーバーは`node dist/server.js`で起動します。',
              en: 'A server build writes `dist/`, which starts with `node dist/server.js`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: 'URLを選ぶと、そのURLに答えるファイルが`src/routes/`の一覧で選ばれます。',
            en: 'Pick a URL. The file in `src/routes/` that answers it is selected.',
          }),
          text({
            ja: '`/products/7`を選んでモードを切り替えると、staticモードでは404、serverモードではページになります。',
            en: 'Pick `/products/7` and switch modes. Static mode answers 404, and server mode renders the page.',
          }),
          text({
            ja: '`/products/abc`は`params`の宣言に合わないので、どちらのモードでも404です。',
            en: '`/products/abc` is a 404 in both modes, since the `params` declaration refuses it.',
          }),
        ]}
        title={text({
          ja: 'モードごとの答え方',
          en: 'How each mode answers',
        })}
      >
        <FrameworkDemo codes={codes} />
      </TryIt>
    </LearnPage>
  );
}
