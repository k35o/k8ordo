import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'server' })],
});`;

const REFUSED = `static build cannot answer a request — a file is written once for every visitor, and these import @k8ordo/framework/server:
  src/lib/session.ts
this application wants mode: 'server'`;

const Items = ({ items }: { items: readonly string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>
        <Rich>{item}</Rich>
      </li>
    ))}
  </ul>
);

export default function FrameworkModesPage() {
  const see = text({ ja: 'を見てください。', en: '.' });
  // 2つの文を1つの段落に並べるときの区切り。英語だけ空白が要る
  const sentenceGap = text({ ja: '', en: ' ' });

  return (
    <DocPage
      introduction={text({
        ja: '`framework()`の`mode`で、アプリをサーバーなしで動かすか、サーバーありで動かすかを選びます。決め手は、アプリがリクエストを必要とするかどうかです。',
        en: 'The `mode` of `framework()` decides whether the application runs without a server or with one. The choice comes down to whether the application needs the request.',
      })}
      path="/:locale/framework/modes"
    >
      <DocSection id="choose" title={text({ ja: '選び方', en: 'Choosing' })}>
        <p>
          <Rich>
            {text({
              ja: "次のどれかに当てはまるなら、`mode: 'server'`を選びます。",
              en: "Pick `mode: 'server'` if any of these applies.",
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: 'フォームの送信をServer Actionで受け取る',
              en: 'Receiving a form submission in a Server Action',
            }),
            text({
              ja: '`guard.ts`で、ページを描画する前にリクエストを止める',
              en: 'Stopping a request in a `guard.ts` before the page renders',
            }),
            text({
              ja: 'リクエストのヘッダーやCookieを読む、または`cookies()`で書く',
              en: 'Reading the request’s headers or cookies, or writing cookies with `cookies()`',
            }),
            text({
              ja: 'ページが`search`をexportして、クエリを受け取る',
              en: 'Exporting `search` from a page to receive the query',
            }),
            text({
              ja: '前もって並べられない値のページを、サーバーで描く（利用者が作る記事のIDなど）',
              en: 'Rendering pages on the server for values that cannot be listed ahead of time, such as the IDs of posts users create',
            }),
            text({
              ja: '`route.ts`で`GET`以外のメソッドに応答する',
              en: 'Responding to a method other than `GET` from a `route.ts`',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: "どれにも当てはまらないなら、`mode: 'static'`を選びます。ページをビルドの時点で描画しておくので、サーバーなしで静的ホスティングに置けます。記事が増えるなど中身が変わったときは、ビルドし直します。ドキュメントやブログのように、訪問者によって中身が変わらないサイトに向いています。",
              en: "If none of them applies, pick `mode: 'static'`. Pages are rendered at build time, so the site goes on a static host with no server. When the content changes, such as a new post, you build again. It suits a site whose content is the same for every visitor, such as documentation or a blog.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでも、前もって並べられない値に答えることはできます。`page.tsx`の横に`fallback.tsx`を置くと、ビルドしていない値の本文をブラウザで描きます。最初のHTMLに本文が要らないページなら、staticモードのままで足ります。書き方は',
              en: 'Static mode can still answer values that cannot be listed ahead of time. With a `fallback.tsx` beside a `page.tsx`, a value the build did not write has its body rendered in the browser. A page that does not need its body in the first HTML can stay in static mode. How to write one is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "迷ったら`mode: 'static'`から始めます。あとでリクエストが要るものを書くと、ビルドか型チェックがエラーにします。",
              en: "When in doubt, start with `mode: 'static'`. Anything you write later that needs the request fails the build or the type check.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="differences"
        title={text({ ja: 'モードの違い', en: 'Mode differences' })}
      >
        <Items
          items={[
            text({
              ja: 'ビルドの出力：staticモードでは`dist/client/`のファイルで、serverモードではリクエストハンドラです。',
              en: 'Build output: files in `dist/client/` in static mode, a request handler in server mode.',
            }),
            text({
              ja: 'パラメータのあるルート：staticモードでは、パラメータのディレクトリの`paths.ts`が値を返します。返さなかった値には、`fallback.tsx`を置けばブラウザで描くシェルが答えます。serverモードではリクエストと一緒に受け取るので、値が増えてもビルドし直しません。',
              en: 'A route with parameters: in static mode a `paths.ts` in the parameter’s directory returns its values, and a `fallback.tsx` answers the rest with a shell rendered in the browser. In server mode they arrive with the request, so new values need no rebuild.',
            }),
            text({
              ja: 'どのルートにも当たらないURL：staticモードではホスティングが`404.html`を返し、serverモードではアプリが404のステータスで返します。',
              en: 'A URL no route matches: in static mode the host serves `404.html`, in server mode the application responds with a 404 status.',
            }),
            text({
              ja: '`redirect.ts`：staticモードでは行き先へ送るページとして書き出し、serverモードでは`307`か`308`を返します。',
              en: '`redirect.ts`: in static mode it is written as a page that sends the visitor on, in server mode it responds with `307` or `308`.',
            }),
            text({
              ja: '`route.ts`：staticモードでは`GET`の応答をファイルに書き、serverモードではexportしたメソッドすべてに応答します。',
              en: '`route.ts`: in static mode the response of its `GET` is written as a file, in server mode it responds to every method it exports.',
            }),
            text({
              ja: 'Content-Security-Policy：フレームワークが書きます。staticモードではハッシュで許す`<meta>`に、serverモードではnonceで許すヘッダーに書きます。',
              en: 'Content-Security-Policy: the framework writes it, into a `<meta>` that allows by hash in static mode, and as a header that allows by nonce in server mode.',
            }),
            text({
              ja: 'リクエストの読み取り：staticモードでは、`cookies()`と`requestHeaders()`を持つ`@k8ordo/framework/server`のimportをビルドがエラーにします。serverモードでは、ページでもヘッダーとCookieを読めます。',
              en: 'Reading the request: in static mode the build refuses importing `@k8ordo/framework/server`, where `cookies()` and `requestHeaders()` are. In server mode a page reads the headers and cookies through them.',
            }),
          ]}
        />
      </DocSection>

      <DocSection
        id="switch"
        title={text({ ja: '切り替え方', en: 'Switching' })}
      >
        <CodeBlock
          code={CONFIG}
          lang="ts"
          marks={{ 5: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`src/routes/`のファイルと`@k8ordo/framework`からのimportは、どちらのモードでもそのまま使えます。`fallback.tsx`もserverモードでは使われないだけなので、消す必要はありません。',
              en: 'The files under `src/routes/` and the imports from `@k8ordo/framework` work as they are in either mode. A `fallback.tsx` is simply unused under server mode, so there is no need to remove it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`site`は、staticモードだけのオプションです。`mode: 'server'`と一緒に書くと型エラーになり、設定を読み込んだ時点でもエラーになります。serverモードへ移るときは外します。",
              en: "`site` is an option of static mode only. Written beside `mode: 'server'` it is a type error, and `framework()` fails when the config loads, so drop it when moving to server mode.",
            })}
          </Rich>
          {sentenceGap}
          <Rich>
            {text({
              ja: 'serverモードのビルドの動かし方は',
              en: 'Running a server mode build is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードへ移るときは、`site`にサイトの配信元を渡し、パラメータのディレクトリに`paths.ts`を置いて値を返すか、ページの横に`fallback.tsx`を置きます。下の拒まれる書き方も消します。',
              en: 'When moving to static mode, give `site` the origin the site is served from, and give each parameter’s directory a `paths.ts` that returns its values, or give the page a `fallback.tsx`. Remove the refused code below too.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="refused"
        title={text({ ja: '拒まれる書き方', en: 'Refused code' })}
      >
        <CodeBlock code={REFUSED} lang="text" title="vite build" />
        <p>
          <Rich>
            {text({
              ja: "staticモードのビルドは、リクエストに応答する次のコードをエラーにします。見つけたファイルは、種類ごとにまとめて挙げます。`[...name]`のディレクトリと`guard.ts`、`search`、`route.ts`のメソッドは、コンパイルの前に調べます。`@k8ordo/framework/server`のimportと`'use server'`は、コンパイルの後に調べます。前の段階のエラーを直すと、次のビルドで後の段階のエラーが出ることがあります。",
              en: "A static mode build fails on the following code, which responds to a request. It lists the files it finds, one list per kind. A `[...name]` directory, a `guard.ts`, `search` and a `route.ts`'s methods are checked before compiling; imports of `@k8ordo/framework/server` and `'use server'` after it. Fixing the first can reveal the second on the next build.",
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '`@k8ordo/framework/server`から値をimportするモジュール',
              en: 'A module importing a value from `@k8ordo/framework/server`',
            }),
            text({
              ja: "`'use server'`のモジュール",
              en: "A `'use server'` module",
            }),
            text({ ja: '`guard.ts`', en: 'A `guard.ts`' }),
            text({
              ja: '`[...name]`のディレクトリ',
              en: 'A `[...name]` directory',
            }),
            text({
              ja: '`search`をexportするページ',
              en: 'A page exporting `search`',
            }),
            text({
              ja: '`GET`以外のメソッドをexportする`route.ts`',
              en: 'A `route.ts` exporting a method other than `GET`',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: "どのエラーも`this application wants mode: 'server'`の行で終わります。`vite dev`も、そのモジュールをコンパイルした時点で同じエラーにします。",
              en: "Each error ends with the line `this application wants mode: 'server'`. `vite dev` reports the same error the moment it compiles the module.",
            })}
          </Rich>
          {sentenceGap}
          <Rich>
            {text({
              ja: '`import type`はビルドの前に消えるので、エラーになりません。`Cookies`のような型は、staticモードでも`@k8ordo/framework/server`から読めます。`import { type Cookies }`と書くとエラーになります。`verbatimModuleSyntax`の設定では、モジュールを読み込むimportとして残るためです。',
              en: '`import type` is erased before the build sees it, so it passes. A type such as `Cookies` can be imported from `@k8ordo/framework/server` in static mode too. `import { type Cookies }` is refused, though: under `verbatimModuleSyntax` it stays behind as an import of the module.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ビルドが調べるのはアプリのモジュールだけです。`node_modules`の依存が`@k8ordo/framework/server`をimportしていても名前は挙がらず、`cookies()`などを呼んだ時点でエラーになります。`export *`で別のモジュールをexportする`route.ts`とページも、exportの名前を読めないのでエラーになります。',
              en: 'The build checks only the application’s own modules. A dependency in `node_modules` that imports `@k8ordo/framework/server` is not named; calling `cookies()` or the like from it fails instead. A `route.ts` or page that re-exports another module with `export *` fails too, since the build cannot read the names it exports.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
