import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const SHAPE = `mode: 'static'
  vite build → handler(/products/1)           → index.html
             → handler(/products/1/index.rsc) → index.rsc

mode: 'server'
  request    → handler(request)               → Response`;

const PAYLOAD = `/products/1            → HTML
/products/1/index.rsc  → RSC payload`;

const REFUSAL = `static build cannot run guard.ts — a file has no request to guard, and these are guards:
  src/routes/admin/guard.ts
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

export default function FrameworkHowItWorksPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/framework`がページの描画とリクエストへの応答をいつ、どこで行うかと、保証することとしないことが分かります。',
        en: 'When and where `@k8ordo/framework` renders pages and answers requests, and what it does and does not guarantee.',
      })}
      path="/:locale/framework/how-it-works"
    >
      <DocSection
        id="handler"
        title={text({ ja: 'ハンドラの呼ばれ方', en: 'Handler calls' })}
      >
        <CodeBlock code={SHAPE} lang="text" />
        <p>
          <Rich>
            {text({
              ja: 'どちらのモードでも、`vite build`は`dist/rsc/index.js`にリクエストハンドラを書き出します。`Request`を受け取って`Response`を返す関数です。',
              en: 'Under either mode, `vite build` writes a request handler to `dist/rsc/index.js`: a function that takes a `Request` and returns a `Response`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、ビルドの最後にページごとにハンドラを1回呼び、返ったHTMLを`index.html`に、そのHTMLを描いたペイロードを`index.rsc`に書き出します。リダイレクトするページは`index.html`だけ、`route.ts`は`GET`の`Response`を1つのファイルに書き出します。serverモードでは、リクエストのたびにハンドラを呼び、その`Response`を返します。',
              en: 'Under static mode the build calls the handler once per page at its end, and writes the HTML it answered to `index.html` and the payload that HTML was rendered from to `index.rsc`. A page that redirects gets only `index.html`, and a `route.ts` is written as the one file its `GET` answers. Under server mode the handler is called for every request, and its response is returned.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vite dev`は、どちらのモードでもリクエストのたびにハンドラを呼び、ファイルを書きません。開発中とビルドの違いは',
              en: '`vite dev` calls the handler for every request under either mode, and writes no files. For how development differs from the build, see ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/troubleshooting" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="payload"
        title={text({ ja: 'HTMLとペイロード', en: 'HTML and the payload' })}
      >
        <CodeBlock code={PAYLOAD} lang="text" />
        <p>
          <Rich>
            {text({
              ja: 'どちらのモードでも、ページにはHTMLとRSCペイロードの2つの形があります。ペイロードは、ページのパスに`/index.rsc`を付けたURLにあります。ヘッダーやクエリでなくパスに置くのは、静的ホスティングがそのどちらでも応答を変えないためです。',
              en: 'Under either mode a page has two forms: HTML and an RSC payload. The payload’s URL is the page’s path with `/index.rsc` appended. It sits at a path rather than behind a header or a query because a static host varies its answer on neither.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'クライアント側の遷移では、このペイロードを取得します。最初に開いたページでは、描画に使ったペイロードがHTMLに埋め込まれています。ハイドレーションはそれを読むので、同じページを2回取得しません。',
              en: 'A client navigation fetches that payload. The first page opened carries the payload it was rendered from inside its HTML. Hydration reads that, so the same page is never fetched twice.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`page.tsx`・`not-found.tsx`・`route.ts`・`fallback.tsx`は、リクエストがそのファイルに届いたときに読みます。そのファイルが描くClient Componentと、importしたCSS（Server ComponentのCSS Modulesも）は、そのファイルを描くページを開いたときに読みます。Client Componentは、そのページへのリンクを先読みしたときにも読みます。`layout.tsx`・`error.tsx`・`loading.tsx`がimportしたものは、その下のどのページも読みます。',
              en: '`page.tsx`, `not-found.tsx`, `route.ts` and `fallback.tsx` are read when a request reaches them. The Client Components such a file renders and the CSS it imports, its Server Components’ CSS Modules included, are loaded when a page that renders it is opened. The Client Components are loaded as well when a link to such a page is fetched ahead. What a `layout.tsx`, `error.tsx` or `loading.tsx` imports, every page below it loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どのページも読むものは、多くても2つのファイルにまとまります。1つは入口のファイルで、Reactとルーターとフレームワークが入ります。もう1つは枠のファイルで、`layout.tsx`と`error.tsx`と`loading.tsx`のClient Componentと、フレームワークの境界が入ります。ページがこの2つと分け合うモジュールも、どちらかに入ります。ページどうしだけが分け合うものは、別のファイルのままです。',
              en: 'What every page loads comes in at most two files. One is the entry’s, with React, the router and the framework. The other is the frame’s, with the Client Components of every `layout.tsx`, `error.tsx` and `loading.tsx` and the framework’s own boundaries. A module a page shares with either goes into it. What pages share only among themselves stays in files of their own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'そのために、フレームワークがクライアントのビルドの`codeSplitting`を決めます。アプリがクライアントの環境に書いた`manualChunks`は効きません。アプリの`codeSplitting`のgroupは、`priority`を`2`より大きくしたときだけ、この2つのファイルのモジュールを取れます。',
              en: 'The framework sets the client build’s `codeSplitting` to do this. A `manualChunks` the application writes for the client environment has no effect, and a `codeSplitting` group of its own takes a module from those two files only with a `priority` above `2`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '最初に開いたページは、描くクライアントコンポーネントを読み終えてからハイドレーションします。遷移も、行き先のクライアントコンポーネントを読み終えてから画面を替えます。',
              en: 'The first page opened hydrates once the client components it renders have loaded. A client navigation, too, changes the screen once the next page’s client components have loaded.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="static-refuses"
        title={text({
          ja: 'staticモードでの拒否',
          en: 'Refusals under static mode',
        })}
      >
        <CodeBlock code={REFUSAL} lang="text" title="vite build" />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでも、`@k8ordo/framework`にはサーバー用の機能が含まれています。ビルドで書くファイルにはリクエストが無いので、staticモードでそれを使うとビルドがエラーになります。',
              en: 'A static mode application still has the server features installed. A file the build writes has no request behind it, so using one under static mode fails the build.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vite dev`はリクエストを受け取るサーバーで、`guard.ts`もServer Actionも動かせます。それでもビルドと同じエラーにするのは、開発中だけ動いて本番で何もしないコードを残さないためです。',
              en: '`vite dev` is a server that receives requests, and could run a `guard.ts` or a Server Action. It reports the same error as the build anyway, so that no code works in development and does nothing in production.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '拒まれるものの一覧と、エラーになる時点は',
              en: 'What is refused, and when the build reports it, is listed on ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/modes" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="server-refuses"
        title={text({
          ja: 'serverモードでの拒否',
          en: 'Refusals under server mode',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'serverモードのサーバーは、どこからでもリクエストを受け取ります。ハンドラは、アプリが応答すべきでないリクエストを`guard.ts`より前に拒みます。拒んだリクエストでは、guardもServer Actionも実行されません。',
              en: 'Under server mode, the server takes requests from anywhere. The handler turns away the ones the application should not answer before any `guard.ts` runs, so neither a guard nor a Server Action runs for them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Server Actionは、`POST`を送れるなら別のサイトのフォームからも呼べます。`Origin`が別のホストを指す`POST`を拒むのは、訪問者のCookie付きでアクションを呼ばせないためです。',
              en: 'A Server Action can be called by anything that can send a `POST`, another site’s form included. A `POST` whose `Origin` names another host is turned away so that no such form calls an action with the visitor’s cookies.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="guarantees"
        title={text({ ja: '保証すること', en: 'Guarantees' })}
      >
        <Items
          items={[
            text({
              ja: "どちらのモードでも、同じハンドラが同じ`routes/`を描画します。`routes/`の書き方と`'use client'`の境界は、モードを切り替えても変わりません。",
              en: "Under either mode the same handler renders the same `routes/`. The `routes/` conventions and the `'use client'` boundary do not change with the mode.",
            }),
            text({
              ja: 'ペイロードが今のタブのスクリプトと合わないときは描画せず、そのURLを文書として読み込み直します。',
              en: 'A payload that does not match the script the tab is running is not rendered: the URL is loaded again as a document.',
            }),
            text({
              ja: "staticモードのビルドは、ページを1つも書き出す前に`guard.ts`と`'use server'`を拒みます。アプリ自身のモジュールにある`@k8ordo/framework/server`のimportも同じです。",
              en: "Under static mode, the build refuses a `guard.ts`, a `'use server'` module and an import of `@k8ordo/framework/server` in the application’s own modules before any page is written.",
            }),
            text({
              ja: 'staticモードでは、Server Componentがエラーになったページを書き出さず、そのURLを挙げてビルドを止めます。',
              en: 'Under static mode, a page whose Server Component throws is not written, and the build stops, naming its URL.',
            }),
            text({
              ja: 'serverモードでは、ページのURLへの`POST`のうち、`Origin`が無いものと別のホストを指すものは`403`になります。',
              en: 'Under server mode, a `POST` to a page’s URL gets a `403` when it has no `Origin` header, or when that header names another host.',
            }),
            text({
              ja: 'serverモードでは、ページへの`GET`と`HEAD`と`POST`以外のメソッドは、その3つを`Allow`に並べた`405`になります。Viteの`base`の外のURLは`404`になります。',
              en: 'Under server mode, a method other than `GET`, `HEAD` and `POST` gets a `405` whose `Allow` lists those three. A URL outside Vite’s `base` gets a `404`.',
            }),
            text({
              ja: '`src/routes/[locale]/layout.tsx`が`@k8ordo/i18n`の`params`をexportし、`not-found.tsx`も`[locale]`の下にあれば、同じURLのページはサーバーでもブラウザでも同じロケールで描画されます。',
              en: 'With `@k8ordo/i18n`’s `params` exported from `src/routes/[locale]/layout.tsx`, and `not-found.tsx` placed under `[locale]` too, a URL renders in the same locale on the server and in the browser.',
            }),
            text({
              ja: '描画に設定するロケールは、そのURLから`params`が受け付けたものだけです。拒まれたパターンで受け付けたロケールも、同じビルドで先に描画したページのロケールも引き継ぎません。',
              en: 'The only locale a render is given is the one `params` accepted from its URL. A locale accepted for a pattern that was then refused does not carry over, and neither does the locale of a page the same build rendered earlier.',
            }),
            text({
              ja: '`<head>`では、Server ComponentのCSSがClient ComponentのCSSより前に並び、その先頭はルートレイアウトのCSSです。文書として開いたときも、クライアント側の遷移で移ったときも、serverモードでシェルのあとに流れる部分でも同じです。',
              en: 'In `<head>`, the Server Components’ CSS comes before the Client Components’ CSS, the root layout’s first. That holds for a page loaded as a document, one reached by a client navigation, and what streams after the shell under server mode.',
            }),
            text({
              ja: '`<head>`に書いたインラインスクリプトのうち`src`も`type`も無いものは、そこのどのスタイルシートよりも前に移します。書いた順は変えません。どちらのモードでも、`vite dev`でも同じです。',
              en: 'An inline script written in `<head>` with no `src` and no `type` is moved ahead of every stylesheet there, in the order it was written. That holds under either mode and under `vite dev`.',
            }),
            text({
              ja: 'ブラウザで動くJavaScriptとCSSは、Baseline newly availableの機能にすべて対応したブラウザ向けにビルドします。CSSの`light-dark()`と`:dir()`は、書いたまま残ります。アプリが書いた`build.target`と`build.cssTarget`と`css.lightningcss.targets`は、そのまま使います。',
              en: 'The JavaScript and CSS the browser runs are built for the browsers that support every Baseline newly available feature, so `light-dark()` and `:dir()` in the CSS stay as written. A `build.target`, `build.cssTarget` or `css.lightningcss.targets` the application sets is used as set.',
            }),
          ]}
        />
      </DocSection>

      <DocSection
        id="non-guarantees"
        title={text({ ja: '保証しないこと', en: 'Not guaranteed' })}
      >
        <Items
          items={[
            text({
              ja: 'staticモードでも、`vite dev`の結果はビルドと同じではありません。`redirect.ts`には`307`か`308`で答え、Server Componentのエラーには`500`を返します。',
              en: 'Under static mode too, `vite dev` does not give what the build gives. A `redirect.ts` is answered with a `307` or a `308`, and a Server Component that throws gets a `500`.',
            }),
            text({
              ja: '`node_modules`の依存が`@k8ordo/framework/server`をimportしていても、staticモードのビルドはその名前を挙げません。依存が`cookies()`などを呼んだ時点でエラーになります。',
              en: 'A dependency in `node_modules` that imports `@k8ordo/framework/server` is not named by a static build. It fails once the dependency calls `cookies()` or the like.',
            }),
            text({
              ja: 'staticモードのビルドは、応答のステータスを書けません。`404.html`に404を付けるかはホスティングの設定で決まり、`redirect.ts`は行き先へ送るページになります。',
              en: 'A static build cannot write a status. Whether `404.html` is served with a 404 is the host’s setting, and a `redirect.ts` becomes a page that sends the visitor on.',
            }),
            text({
              ja: '`route.ts`への`POST`は、`Origin`を確かめません。必要な確認は`route.ts`の中で行います。',
              en: 'A `POST` to a `route.ts` has its `Origin` unchecked. Whatever it needs checked, the `route.ts` checks itself.',
            }),
            text({
              ja: 'ハンドラは、`X-Forwarded-Host`のような転送用のヘッダーを読みません。`Origin`と比べるのは、受け取った`Request`のURLのホストです。',
              en: 'The handler reads no forwarding header such as `X-Forwarded-Host`. It compares `Origin` with the host of the URL of the `Request` it is handed.',
            }),
            text({
              ja: 'staticモードの`404.html`は、`not-found.tsx`を`[locale]`の下に置いても既定のロケールで書かれます。JavaScriptが動かない訪問者には、URLのロケールに関係なくその文言が出ます。',
              en: 'Under static mode, `404.html` is written in the default locale even when `not-found.tsx` sits under `[locale]`. A visitor without JavaScript sees that text whatever locale the URL names.',
            }),
            text({
              ja: 'serverモードでは、propsの`Map`・`Set`・Promise・イテレーター・非同期イテラブル・`ReadableStream`に入れただけで描かないクライアントコンポーネントのCSSとJSは、そのプロセスで最初にそのモジュールを読んだ要求のHTMLにしか書かれません。',
              en: 'Under server mode, the CSS and JS of a client component that is only held in a prop’s `Map`, `Set`, promise, iterator, async iterable or `ReadableStream`, and never rendered, are written only into the HTML of the request that first loads its module in the process.',
            }),
            text({
              ja: 'Client ComponentのCSS同士の順は保証しません。staticモードのファイルはRSCの描画が名指した順に、クライアント側の遷移は読み終えた順に並べます。',
              en: 'The order among the Client Components’ CSS is not guaranteed. A static file lists it in the order the RSC render named it, and a client navigation adds each as it loads.',
            }),
            text({
              ja: '一度読んだCSSは外しません。前のページで読んだCSSも、リンクの先読みで読んだClient ComponentのCSSも、そのタブで移った先のページに当たります。',
              en: 'CSS once loaded is never taken out. What an earlier page loaded, and the Client Components’ CSS a link fetched ahead loaded, apply to every page the tab moves to.',
            }),
          ]}
        />
      </DocSection>
    </DocPage>
  );
}
