import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import {
  InstallCommand,
  Requirements,
  agentDocs,
} from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});`;

const TSCONFIG = `{
  "include": [
    // ...
    ".k8ordo/**/*.ts"
  ]
}`;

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

const PAGE = `export default function HomePage() {
  return (
    <>
      <title>Home</title>
      <h1>Hello</h1>
    </>
  );
}`;

const RUN = `vite dev
vite build`;

const LOG = 'k8ordo: wrote 1 routes';

export default function FrameworkGetStartedPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/framework`で最初のページを作り、サーバーなしで動くアプリとして`vite build`でビルドするまでを進めます。',
        en: 'Build a first page with `@k8ordo/framework` and build it with `vite build` as an app that runs with no server.',
      })}
      path="/:locale/framework/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <InstallCommand packages="react react-dom server-only" />
        <InstallCommand packages="-D @k8ordo/framework @k8ordo/router @k8ordo/field vite typescript @types/node @types/react @types/react-dom" />
        <Requirements name="@k8ordo/framework" />
        <p>
          <Rich>{agentDocs('@k8ordo/framework')}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="config"
        title={text({ ja: 'Viteの設定', en: 'Vite config' })}
      >
        <CodeBlock
          callouts={{
            5: text({
              ja: "'static'：サーバーなしで動かす",
              en: "'static': runs with no server",
            }),
          }}
          code={CONFIG}
          lang="ts"
          marks={{ 1: 'highlight', 5: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`framework()`が返すプラグインには、ReactのプラグインとRSCのパイプラインが入っています。`@vitejs/plugin-react`を自分で足す必要はありません。',
              en: 'The plugins `framework()` returns include React’s plugin and the RSC pipeline. You don’t need to add `@vitejs/plugin-react` yourself.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`site`には、サイトを配信するoriginをパスなしで渡します。staticモードでは必須で、ビルドはこのoriginでページを頼み、`sitemap.xml`も書きます。',
              en: '`site` is the origin the site is served from, with no path. Static mode requires it: the build asks for the pages under this origin and writes `sitemap.xml` too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`mode`は省略できません。ここでは`'static'`モードから始めます。サーバーありで動かす`'server'`モードとの違いと選び方は",
              en: "`mode` is required. This guide starts with `'static'`. How it differs from `'server'`, which runs with a server, and how to choose is covered in ",
            })}
          </Rich>
          <PageLink path="/:locale/framework/modes" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="tsconfig"
        title={text({ ja: '生成される型', en: 'Generated types' })}
      >
        <CodeBlock
          code={TSCONFIG}
          lang="json"
          marks={{ 4: 'highlight' }}
          title="tsconfig.json"
        />
        <p>
          <Rich>
            {text({
              ja: 'フレームワークは、`src/routes/`から作ったルート表と型を`.k8ordo/`に書き出します。`include`に足すと、`href()`に渡すパスとページの`params`に型が付きます。',
              en: 'The framework writes a route table and its types, derived from `src/routes/`, into `.k8ordo/`. Add it to `include`, and the paths `href()` takes and a page’s `params` become typed.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="layout"
        title={text({ ja: 'ルートレイアウト', en: 'Root layout' })}
      >
        <CodeBlock code={LAYOUT} lang="tsx" title="src/routes/layout.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`src/routes/layout.tsx`は、すべてのページを包むレイアウトです。フレームワークはHTMLのテンプレートを持たないので、`<html>`と`<body>`、`<html>`の`lang`属性もこのファイルで書きます。',
              en: '`src/routes/layout.tsx` is the layout around every page. The framework has no HTML template, so this file renders `<html>` and `<body>` too, and sets the `lang` of `<html>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '文字コードの宣言もこのファイルに書きます。静的ホストには`Content-Type`にcharsetを付けないものがあり、ブラウザがUTF-8以外で読むとASCII以外の文字が化けます。ページのポリシーはスクリプトをハッシュで許すので、ペイロードのスクリプトがハッシュと合わなくなって拒否され、ハイドレーションされません。ポリシーについては',
              en: 'This file declares the encoding as well. Some static hosts send no charset in `Content-Type`, and a browser that reads the page as anything but UTF-8 garbles the text outside ASCII. The page’s policy allows scripts by hash, so the payload script then no longer matches it and is refused, and the page never hydrates. The policy is described in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/csp" />
          <Rich>{see}</Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'ルートレイアウトが描画した文書は、まるごとハイドレーションの対象です。HTMLを書き換えるCDNの機能を有効にしていると、ハイドレーションに失敗することがあります。原因と直し方は',
                en: 'The whole document the root layout renders is hydrated. A CDN feature that rewrites HTML can make hydration fail. The cause and the fix are in ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/troubleshooting" />
            <Rich>{see}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="page"
        title={text({ ja: '最初のページ', en: 'First page' })}
      >
        <CodeBlock code={PAGE} lang="tsx" title="src/routes/page.tsx" />
        <p>
          <Rich>
            {text({
              ja: "`page.tsx`を置いたディレクトリが、ページのURLになります。`src/routes/page.tsx`は`/`のページです。ディレクティブを書いていないファイルはServer Componentです。`'static'`モードではビルドのときに描画されます。",
              en: "A directory that holds a `page.tsx` is a URL, so `src/routes/page.tsx` is the page at `/`. A file with no directive is a Server Component; under `'static'` it renders at build time.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'タイトルは、ページの中で`<title>`を描画して付けます。',
              en: 'A page sets its title by rendering a `<title>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページ間のリンクには専用のコンポーネントが無く、素の`<a>`に`href()`の値を渡します。ページの足し方とファイル名の決まりは',
              en: 'There is no link component: a link between pages is a plain `<a>` whose `href` comes from `href()`. Adding pages and the file naming rules are covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="run"
        title={text({ ja: '開発サーバーとビルド', en: 'Dev server and build' })}
      >
        <CodeBlock code={RUN} lang="bash" />
        <CodeBlock code={LOG} lang="text" title="vite build" />
        <p>
          <Rich>
            {text({
              ja: '`vite dev`は、リクエストのたびにページを描画する開発サーバーです。Fast Refreshが効き、ファイルを保存すると表示がすぐに変わります。',
              en: '`vite dev` is a development server that renders a page per request, with Fast Refresh: save a file, and the change shows right away.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vite build`はすべてのページを描画して`dist/client/`に書き出し、最後に書き出したルートの数を表示します。`dist/client/`はどの静的ホスティングにも置けます。',
              en: '`vite build` renders every page into `dist/client/`, and ends by printing how many routes it wrote. `dist/client/` can go on any static host.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "ホスティングへの置き方と、`'server'`モードでの動かし方は",
              en: "Putting it on a host, and running it under `'server'`, are covered in ",
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
