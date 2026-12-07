import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../components/api-entry';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';
const SERVER = '@k8ordo/framework/server';

const CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    framework({
      mode: 'static',
      site: 'https://example.com',
    }),
  ],
});`;

const SCRIPT_HASH = `import { framework, scriptHash } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

import { densityScript } from './src/lib/density-script';

export default defineConfig({
  plugins: [
    framework({
      mode: 'static',
      site: 'https://example.com',
      csp: {
        'script-src': [await scriptHash(densityScript)],
      },
    }),
  ],
});`;

const ROOT = `import {
  bindParams,
  href,
  isNotFound,
  matchPath,
  normalizePathname,
  notFound,
  useMatch,
  usePathname,
  usePendingPathname,
  withBase,
} from '@k8ordo/framework';
import type {
  BoundParams,
  ErrorProps,
  LayoutProps,
  MatchablePattern,
  MatchOptions,
  PageProps,
  Paths,
  RedirectTarget,
  RegisteredNavigablePattern,
  RegisteredPageParams,
  RegisteredParams,
  RegisteredPattern,
  RouteContext,
} from '@k8ordo/framework';`;

const COOKIES = `cookies().get('session');
cookies().set('session', token, { maxAge: 60 * 60 * 24 });
cookies().delete('session');`;

const SERVE = `import { serve } from '@k8ordo/framework/serve';

const server = await serve({ port: 3000 });
console.log(server.url);`;

const VERCEL = `import { framework } from '@k8ordo/framework/vite';
import { vercel } from '@k8ordo/framework/vercel';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [framework({ mode: 'server' }), vercel()],
});`;

type RouteFile = { id: string; name: string; items: readonly string[] };

/** A file name in code font, the same in every locale. */
const named = (name: string): string => `\`${name}\``;

export default function FrameworkReferencePage() {
  const files: readonly RouteFile[] = [
    {
      id: 'page-tsx',
      name: 'page.tsx',
      items: [
        text({
          ja: 'default export：そのディレクトリのURLで表示するページのコンポーネントです。`params`と`pathname`を受け取ります。',
          en: 'Default export: the page component for the directory’s URL. It receives `params` and `pathname`.',
        }),
        text({
          ja: '`params`：パラメータを読む宣言です。`field.object({ … })`を渡します。省略できます。',
          en: '`params`: the declaration that reads the parameters, a `field.object({ … })`. Optional.',
        }),
        text({
          ja: '`search`：serverモードだけ。ページが読むクエリの宣言で、`@k8ordo/state`の定義の`url`を渡します。exportしたページは、読んだ値を`search`として受け取ります。',
          en: '`search`: server mode only. The declaration of the query the page reads, the `url` of a `@k8ordo/state` definition. A page that exports it receives the values read as `search`.',
        }),
      ],
    },
    {
      id: 'layout-tsx',
      name: 'layout.tsx',
      items: [
        text({
          ja: 'default export：その下に描画されるものを`children`として受け取って包むコンポーネントです。`params`と`pathname`も受け取ります。`params`の型は文字列のままです。',
          en: 'Default export: a component that wraps what renders below it, received as `children`. It also receives `params` and `pathname`. `params` stays typed as strings.',
        }),
        text({
          ja: '`params`：その下のすべてのページで、ページ自身の宣言より先に読まれます。',
          en: '`params`: read for every page below, before the page’s own declaration.',
        }),
      ],
    },
    {
      id: 'not-found-tsx',
      name: 'not-found.tsx',
      items: [
        text({
          ja: 'default export：その下でどのルートにも当たらなかったURLで表示するコンポーネントです。`params`と`pathname`を受け取ります。`params`の値は検証されていない文字列です。',
          en: 'Default export: the component rendered for a URL below the directory that no route matched. It receives `params` and `pathname`. The `params` are unvalidated strings.',
        }),
        text({
          ja: 'staticモードでは`404.html`として書き出されるので、アプリに1つだけ置けます。serverモードでは404のステータスで返し、ディレクトリごとに置けます。',
          en: 'In static mode, it is written as `404.html`, so an application may hold only one. In server mode, it answers with a 404 status, and each directory may hold its own.',
        }),
      ],
    },
    {
      id: 'error-tsx',
      name: 'error.tsx',
      items: [
        text({
          ja: "`'use client'`のファイルにします。",
          en: "A `'use client'` file.",
        }),
        text({
          ja: 'default export：`error`と`reset`を受け取るコンポーネントです。その下でエラーが起きたとき、代わりに描画されます。`params`は受け取りません。',
          en: 'Default export: a component that receives `error` and `reset`. It renders in place of what is below it when that throws. It receives no `params`.',
        }),
      ],
    },
    {
      id: 'loading-tsx',
      name: 'loading.tsx',
      items: [
        text({
          ja: 'default export：propsを受け取らないコンポーネントです。その下のページを待つ間、`<Suspense>`のfallbackとして描画されます。',
          en: 'Default export: a component with no props. It renders as the `<Suspense>` fallback while the page below it loads.',
        }),
      ],
    },
    {
      id: 'fallback-tsx',
      name: 'fallback.tsx',
      items: [
        text({
          ja: 'default export：propsを受け取らないコンポーネントです。staticモードで、どの`paths.ts`も返さなかった値のURLに、横の`page.tsx`の代わりに描かれます。',
          en: 'Default export: a component with no props. Under static mode it renders in place of the `page.tsx` beside it, for a URL whose value no `paths.ts` returned.',
        }),
        text({
          ja: 'パラメータを持つ`page.tsx`の横に置きます。同じディレクトリに`layout.tsx`は置けません。',
          en: 'It sits beside a `page.tsx` that has a parameter. Its directory may not hold a `layout.tsx`.',
        }),
        text({
          ja: 'serverモードでは使われず、`page.tsx`がどの値もリクエストごとに描きます。',
          en: 'Server mode does not use it: `page.tsx` renders every value per request.',
        }),
      ],
    },
    {
      id: 'paths-ts',
      name: 'paths.ts',
      items: [
        text({
          ja: "default export：そのディレクトリのパラメータの値を、配列かそのPromiseで返す関数です。値の型はリンクの`href()`が受け取る型と同じです。上のディレクトリのパラメータを、そのディレクトリより上にあるレイアウトの`params`が読んだ形で引数として受け取ります。型は`Paths<'/:locale/posts/:id'>`のように、そのディレクトリまでのパターンで付けます。",
          en: "Default export: a function that returns the values of its directory’s parameter, as an array or a promise of one, typed as a link’s `href()` takes them. It receives the parameters of the directories above it as the `params` exports of the layouts above its directory read them. Type it by the pattern down to its directory, as in `Paths<'/:locale/posts/:id'>`.",
        }),
        text({
          ja: '`[id]`のようなパラメータのディレクトリに置きます。値は、横のページとその下のページ、`route.ts`、`redirect.ts`のすべてに使われます。',
          en: 'It sits in a parameter’s directory, such as `[id]`. Its values apply to the page beside it and to every page, `route.ts` and `redirect.ts` below.',
        }),
        text({
          ja: 'staticモードのビルドと`vite dev`が呼びます。serverモードでは読まれません。',
          en: 'A static mode build and `vite dev` call it. Server mode does not read it.',
        }),
      ],
    },
    {
      id: 'redirect-ts',
      name: 'redirect.ts',
      items: [
        text({
          ja: 'default export：行き先の文字列か、`{ to, permanent }`です。`to`はルート表のパターンで書きます。`to`のパラメータには、リクエストのURLから取り出した値が入ります。',
          en: 'Default export: the target as a string, or `{ to, permanent }`. `to` is a pattern of the route table. Its parameters are filled with the matched values.',
        }),
        text({
          ja: 'staticモードでは、行き先へ送るページとして書き出されます。serverモードでは、`GET`と`HEAD`に`307`を返し、`permanent`なら`308`を返します。',
          en: 'In static mode, it is written as a page that sends the visitor to the target. In server mode, it answers `GET` and `HEAD` with a `307`, or a `308` when `permanent`.',
        }),
      ],
    },
    {
      id: 'route-ts',
      name: 'route.ts',
      items: [
        text({
          ja: '`GET`や`POST`などのメソッド名のexport：`{ request, params }`を受け取り、`Response`を返す関数です。',
          en: 'Exports named after methods, such as `GET` and `POST`: functions that receive `{ request, params }` and return a `Response`.',
        }),
        text({
          ja: '`params`：ページと同じく、パラメータを読む宣言です。',
          en: '`params`: a declaration that reads the parameters, as a page’s does.',
        }),
        text({
          ja: 'staticモードでは`GET`だけをexportでき、その応答がそのURLのファイルとして書き出されます。serverモードでは7つのメソッドのどれでもexportできます。',
          en: 'In static mode, only `GET` may be exported, and its response is written as the file at that URL. In server mode, any of the seven methods may be exported.',
        }),
      ],
    },
    {
      id: 'guard-ts',
      name: 'guard.ts',
      items: [
        text({
          ja: 'serverモードだけ。default export：`Guard`型の関数です。その下のURLに応答する前に実行されます。`Response`を返すとそこで応答し、何も返さなければページや`route.ts`の処理に進みます。',
          en: 'Server mode only. Default export: a function of type `Guard`. It runs before anything below the directory responds. Returning a `Response` answers the request there. Returning nothing goes on to the page or the `route.ts`.',
        }),
      ],
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: '`framework()`のオプションと、`src/routes/`に置けるファイル、`@k8ordo/framework`の各エントリポイントがexportするものの一覧です。それぞれの使い方は、ガイドの各ページにあります。',
        en: 'The options of `framework()`, the files `src/routes/` may hold, and what each entry point of `@k8ordo/framework` exports. How to use each is in the guide pages.',
      })}
      path="/:locale/framework/reference"
    >
      <DocSection
        id="entries"
        title={text({ ja: 'エントリポイント', en: 'Entry points' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`は、コードが動く場所ごとにエントリポイントを分けています。デプロイしたアプリが読み込むエントリポイントは、どれもViteを読み込みません。',
              en: '`@k8ordo/framework` splits its entry points by where the code runs. No entry point that a deployed application loads imports Vite.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`@k8ordo/framework`：アプリのコードがimportする型と関数です。`params`と`src/env.ts`を書く`field`は、`@k8ordo/field`からimportします。',
              en: '`@k8ordo/framework`: the types and functions the application’s code imports. The `field` a `params` and `src/env.ts` are written with comes from `@k8ordo/field`.',
            }),
            text({
              ja: '`@k8ordo/framework/vite`：`vite.config.ts`で使うプラグイン`framework()`と、インラインスクリプトのハッシュを作る`scriptHash()`です。Viteを読み込みます。',
              en: '`@k8ordo/framework/vite`: `framework()`, the plugin for `vite.config.ts`, and `scriptHash()`, which hashes an inline script. It loads Vite.',
            }),
            text({
              ja: '`@k8ordo/framework/server`：serverモードだけ。ハンドラの中で動くコードがimportする関数と型です。staticモードで値をimportするとビルドがエラーになります。Node.jsから使うのは`AsyncLocalStorage`だけなので、ハンドラが動くランタイムならどこでも動きます。',
              en: '`@k8ordo/framework/server`: server mode only. The functions and types that code inside the handler imports. In static mode, a module that imports a value from it fails the build. It needs nothing from Node.js but `AsyncLocalStorage`, so it runs wherever the handler does.',
            }),
            text({
              ja: '`@k8ordo/framework/env`：両モードで使えます。`src/env.ts`の`server`の宣言が読んだ、サーバーの環境変数`env`です。ハンドラが動かすコードから読みます。ブラウザが読み込むモジュールからimportすると、ビルドがエラーになります。',
              en: '`@k8ordo/framework/env`: either mode. `env`, the server’s environment as the `server` declaration in `src/env.ts` read it, for code the handler runs. A module the browser loads that imports it fails the build.',
            }),
            text({
              ja: '`@k8ordo/framework/serve`：ビルドをNode.jsで動かす`serve()`です。serverモードの`dist/server.js`が呼ぶ関数で、自前のサーバーからも使えます。staticモードのビルドは、静的ホスティングと同じように配信します。',
              en: '`@k8ordo/framework/serve`: `serve()`, which runs a build on Node.js. A server mode build’s `dist/server.js` calls it, and a server of your own can too. A static mode build it serves the way a static host does.',
            }),
            text({
              ja: '`@k8ordo/framework/vercel`：ビルドをVercel向けに書き出すプラグイン`vercel()`と、そのオプションの型`VercelOptions`と`VercelRoute`です。どちらのモードでも使えます。',
              en: '`@k8ordo/framework/vercel`: `vercel()`, the plugin that writes the build for Vercel, in either mode, and the types of its options, `VercelOptions` and `VercelRoute`.',
            }),
            text({
              ja: '`@k8ordo/framework/generated`：生成される`.k8ordo/`のファイルだけがimportする型と関数です。手で書くコードからはimportしません。',
              en: '`@k8ordo/framework/generated`: what the generated `.k8ordo/` files import. Code written by hand does not import it.',
            }),
            text({
              ja: '`@k8ordo/framework/testing`：テストで使う`resetFramework()`です。',
              en: '`@k8ordo/framework/testing`: `resetFramework()`, for tests.',
            }),
            text({
              ja: '`k8ordo generate`：パッケージのコマンドです。アプリのディレクトリで実行すると、Viteの設定から`.k8ordo/`を書き、ビルドはしません。',
              en: '`k8ordo generate`: the package’s command. Run in the application’s directory, it writes `.k8ordo/` from the Vite config and builds nothing.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <ApiEntry
        caveats={[
          text({
            ja: "`site`は、`mode: 'server'`と一緒に書くと型エラーになります。",
            en: "`site` written beside `mode: 'server'` is a type error.",
          }),
          text({
            ja: 'ルートのファイルは常に`src/routes/`に置きます。置き場を変えるオプションはありません。',
            en: 'The route files always live in `src/routes/`. No option moves them.',
          }),
          text({
            ja: "そのモードが受け取らないキーを渡すと、設定を読んだ時点で`framework() takes no routesDir — under mode: 'static' it takes mode, reactCompiler, headers, site, csp`のように、受け取るキーを挙げたエラーになります。",
            en: "A key the mode does not take fails when the config loads, naming the keys it does: `framework() takes no routesDir — under mode: 'static' it takes mode, reactCompiler, headers, site, csp`.",
          }),
          text({
            ja: '`reactCompiler: true`で`oxc-transform-react`が入っていないと、`vite dev`も`vite build`も設定を読んだ時点で、Reactのプラグインのエラー`React Compiler requires the optional …`で止まります。エラーが名指す`react({ compiler: true })`は、`framework()`が代わりに渡しているオプションです。',
            en: 'With `reactCompiler: true` and no `oxc-transform-react` installed, `vite dev` and `vite build` stop as soon as they read the config, with React’s plugin’s error `React Compiler requires the optional …`. The `react({ compiler: true })` it names is the option `framework()` passes for you.',
          }),
          text({
            ja: "`csp`に`<meta>`では効かないディレクティブか`'strict-dynamic'`を渡すと、`framework()`を呼んだ時点で`the \"csp\" option cannot go into a page's <meta> as it is`のエラーになります。",
            en: "When `csp` holds a directive that works only from a header, or `'strict-dynamic'`, `framework()` fails as soon as it is called, with the error `the \"csp\" option cannot go into a page's <meta> as it is`.",
          }),
        ]}
        from="@k8ordo/framework/vite"
        id="framework"
        name="framework"
        params={[
          {
            name: 'options.mode',
            type: "'static' | 'server'",
            description: text({
              ja: "`'static'`か`'server'`です。省略できません。`'static'`はページをビルド時に描画し、サーバーなしで動くアプリにします。`'server'`はページをリクエストごとに描画し、サーバーで動くアプリにします。",
              en: "`'static'` or `'server'`, with no default. `'static'` renders pages at build time, into an app that runs with no server. `'server'` renders pages per request, in an app that runs on a server.",
            }),
          },
          {
            name: 'options.reactCompiler',
            type: 'boolean',
            description: text({
              ja: '両モードで使えます。`true`にすると、クライアントコンポーネントをReact Compiler（Rust版。`@vitejs/plugin-react`の`compiler`）で変換します。アプリに`oxc-transform-react`を入れておく必要があります。Server Componentと、クライアントコンポーネントをサーバーで描くHTMLには掛かりません。既定は`false`です。',
              en: 'Either mode. With `true`, client components are compiled with React Compiler (the Rust one, through `@vitejs/plugin-react`’s `compiler`). The application needs `oxc-transform-react` installed. Server Components, and the HTML a client component renders on the server, are left as written. `false` by default.',
            }),
          },
          {
            name: 'options.headers',
            type: 'Readonly<Record<string, string>>',
            description: text({
              ja: '両モードで使えます。どの応答にも付けるヘッダーです。ページでもビルドのファイルでも、`404`でもリダイレクトでも付きます。`vite dev`、`vite preview`、`serve`が送り、serverモードではハンドラが自分の応答に足し、staticモードのビルドは`_headers`（`vercel()`ならそのルート）に書きます。`guard.ts`や`route.ts`が同じ名前で付けたヘッダーは、そちらが残ります。',
              en: 'Either mode. Headers every response carries, whether a page, a file of the build, a `404` or a redirect. `vite dev`, `vite preview` and `serve` send them, the handler adds them to its own answers under server mode, and a static build writes them into `_headers` (or `vercel()`’s routes). A header a `guard.ts` or a `route.ts` set under the same name stays.',
            }),
          },
          {
            name: 'options.site',
            type: 'string',
            description: text({
              ja: 'staticモードでは必須。サイトの配信元のoriginで、パスは含めません（`https://example.com`）。ビルドがページと`route.ts`に頼むリクエストのoriginになり、`route.ts`が受け取る`request.url`のoriginもこの値です。ビルドは書いたページをこのoriginで並べた`sitemap.xml`も書きます。`sitemap.xml`を書く`route.ts`があれば、ビルドはそちらを使います。',
              en: 'Required under static mode. The origin the site is served from, with no path, such as `https://example.com`. Every request the build makes to a page or a `route.ts` is under it, so it is the origin of the `request.url` a `route.ts` receives. The build also writes `sitemap.xml`, listing the pages it wrote at this origin; a `route.ts` that writes `sitemap.xml` is used instead.',
            }),
          },
          {
            name: 'options.csp',
            type: 'Readonly<Record<string, readonly string[]>>',
            description: text({
              ja: 'フレームワークが各ページに書くContent-Security-Policyに足すものです。ディレクティブごとにソースの配列を渡し、フレームワークのポリシーにディレクティブごとに重ねます。staticモードでは、アプリ自身のインラインスクリプトは、そのハッシュをここに足して許します。アプリが書いたスクリプトのハッシュは、`@k8ordo/framework/vite`の`scriptHash()`が返します。',
              en: 'What the application adds to the Content-Security-Policy the framework writes on every page, as an array of sources per directive, laid over the framework’s policy directive by directive. In static mode the application’s own inline scripts are allowed by adding their hashes here: `scriptHash()` from `@k8ordo/framework/vite` returns the hash of a script the application writes.',
            }),
          },
        ]}
        returns={{
          type: 'PluginOption[]',
          description: text({
            ja: 'Viteのプラグインの配列。',
            en: 'An array of Vite plugins.',
          }),
        }}
        signature="framework(options: FrameworkOptions): PluginOption[]"
        summary={text({
          ja: 'アプリをビルドするViteのプラグインです。ReactのプラグインとRSCのパイプラインを含む配列を返すので、`plugins`にそのまま渡します。',
          en: 'The Vite plugin that builds the application. It returns an array holding React’s plugin and the RSC pipeline, so pass it to `plugins` as it is.',
        })}
      >
        <CodeBlock code={CONFIG} lang="ts" title="vite.config.ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: '本文はそのままハッシュにします。空白が1つ違っても別のスクリプトになり、ブロックされます。',
            en: 'The text is hashed as it is. A single space more or less makes another script, and it is blocked.',
          }),
          text({
            ja: '改行はブラウザと同じく、CR LFを1つのLFとして数えます。CR LFのファイルから読んだ本文も、ページで動くスクリプトと同じハッシュになります。',
            en: 'A line break counts as the browser parses the page, a CR LF as one LF, so a text read from a file with CR LF hashes as the script that runs.',
          }),
        ]}
        from="@k8ordo/framework/vite"
        id="script-hash"
        name="scriptHash"
        params={[
          {
            name: 'text',
            type: 'string',
            description: text({
              ja: '`<script>`に渡している本文です。',
              en: 'The text the `<script>` is given.',
            }),
          },
        ]}
        returns={{
          type: 'Promise<string>',
          description: text({
            ja: "`'sha256-…'`のように、前後の引用符を含んだCSPのソースです。",
            en: "A CSP source such as `'sha256-…'`, quotes included.",
          }),
        }}
        signature="scriptHash(text: string): Promise<string>"
        summary={text({
          ja: "インラインスクリプトの本文のSHA-256を、CSPのソースの形（`'sha256-…'`）で返します。staticモードの`csp`に入れます。",
          en: "Resolves to the SHA-256 of an inline script’s text as a CSP source, `'sha256-…'`. Put it in static mode’s `csp`.",
        })}
      >
        <CodeBlock code={SCRIPT_HASH} lang="ts" title="vite.config.ts" />
      </ApiEntry>

      <DocSection
        id="files"
        title={text({ ja: 'ルートのファイル', en: 'Route files' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`src/routes/`の下に置けるファイルと、それぞれがexportするものと受け取るものの一覧です。これ以外のファイルは、部品なら`src/components/`に、それ以外のモジュールなら`src/lib/`に置きます。',
              en: 'The files a directory under `src/routes/` may hold, with what each exports and receives. Any other file lives outside `src/routes/`: components in `src/components/`, every other module in `src/lib/`.',
            })}
          </Rich>
        </p>
        {files.map((file) => (
          <DocSubsection id={file.id} key={file.id} title={named(file.name)}>
            <ul>
              {file.items.map((item) => (
                <li key={item}>
                  <Rich>{item}</Rich>
                </li>
              ))}
            </ul>
          </DocSubsection>
        ))}
      </DocSection>

      <DocSection
        id="root"
        title={text({ ja: 'アプリ向けのAPI', en: 'Application API' })}
      >
        <CodeBlock code={ROOT} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'ほとんどは`@k8ordo/router`のexportを、名前で再exportしたものです。フレームワーク自身のものは、`paths.ts`と`redirect.ts`のdefault exportの型`Paths`と`RedirectTarget`です。`useParams`は、フレームワークが描画しない`<Router>`を読むので含みません。ページは`params`をpropsで受け取ります。ルーターのものの説明は`@k8ordo/router`の',
              en: 'Most are exports of `@k8ordo/router`, re-exported by name. The framework’s own are `Paths` and `RedirectTarget`, the types of a `paths.ts`’s and a `redirect.ts`’s default export. `useParams` is not among them: it reads a `<Router>` the framework never renders. A page receives `params` as a prop instead. The router’s are described on the ',
            })}
          </Rich>
          <PageLink path="/:locale/router/reference" />
          <Rich>
            {text({ ja: 'にあります。', en: ' page of `@k8ordo/router`.' })}
          </Rich>
        </p>
      </DocSection>

      <ApiEntry
        from="@k8ordo/framework"
        id="redirect-target"
        name="RedirectTarget"
        signature={`type RedirectTarget =
  | RedirectTo
  | { readonly to: RedirectTo; readonly permanent?: boolean };

type RedirectTo =
  | PathFor<RegisteredNavigablePattern>
  | \`https://\${string}\`
  | \`http://\${string}\`;`}
        summary={text({
          ja: '`redirect.ts`がdefault exportする値の型です。行き先はルート表のパスか、別のoriginのURLです。`satisfies RedirectTarget`と書くと、表に無いパスは書いたその場で型エラーになります。`redirect.ts`はどちらのモードでも使うファイルなので、型も`@k8ordo/framework`からimportします。',
          en: 'The type of what a `redirect.ts` default-exports: a path of the route table, or a URL on another origin. Write `satisfies RedirectTarget`, and a path the table lacks is a type error where it is written. A `redirect.ts` works in either mode, so its type is imported from `@k8ordo/framework`.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '読み取りには、同じリクエストの中で先に書いた値が反映されます。書いていない名前は、リクエストのCookieの値を返します。',
            en: 'A read reflects what was written earlier in the same request. A name not written yet returns the value the request carried.',
          }),
          text({
            ja: '書いた値は、どの応答でも`Set-Cookie`ヘッダーでブラウザに送られます。',
            en: 'Every write goes to the browser as a `Set-Cookie` on the response, whatever the response is.',
          }),
          text({
            ja: 'ページの描画の中で`set`や`delete`を呼ぶと、`cookies().set: a page is a render`で始まるエラーになります。',
            en: 'Calling `set` or `delete` while a page renders fails with an error that starts `cookies().set: a page is a render`.',
          }),
        ]}
        fields={[
          {
            name: 'get',
            type: '(name: string) => string | undefined',
            description: text({
              ja: '名前で値を読みます。無ければ`undefined`です。',
              en: 'Reads a value by name. `undefined` when there is none.',
            }),
          },
          {
            name: 'has',
            type: '(name: string) => boolean',
            description: text({
              ja: 'その名前のCookieがあるかどうかを返します。',
              en: 'Whether a cookie of that name exists.',
            }),
          },
          {
            name: 'set',
            type: '(name: string, value: string, options?: CookieOptions) => void',
            description: text({
              ja: '値を書きます。3つ目の引数で`CookieOptions`の属性を渡します。',
              en: 'Writes a value. The third argument takes the attributes of `CookieOptions`.',
            }),
          },
          {
            name: 'delete',
            type: '(name: string, scope?: CookieScope) => void',
            description: text({
              ja: 'Cookieを消します。書いたときと同じ`path`と`domain`を渡します。',
              en: 'Deletes a cookie. Pass the `path` and `domain` it was written with.',
            }),
          },
        ]}
        from={SERVER}
        id="cookies"
        name="cookies"
        signature="cookies(): Cookies"
        summary={text({
          ja: 'serverモードだけ。リクエストのCookieを読み書きします。ページとレイアウトでは読むだけで、書くのは`guard.ts`と`route.ts`、Server Actionの中です。',
          en: 'Server mode only. Reads and writes the request’s cookies. A page and a layout read them; a `guard.ts`, a `route.ts` and a Server Action write them too.',
        })}
      >
        <CodeBlock code={COOKIES} lang="ts" />
      </ApiEntry>

      <ApiEntry
        fields={[
          {
            name: 'path',
            type: 'string',
            description: text({ ja: '既定は`/`です。', en: '`/` by default.' }),
          },
          {
            name: 'domain',
            type: 'string',
            description: text({
              ja: '既定では付けません。',
              en: 'Not set by default.',
            }),
          },
          {
            name: 'maxAge',
            type: 'number',
            description: text({
              ja: '有効期間を秒で渡します。`0`を渡すと、すぐに切れます。',
              en: 'The lifetime in seconds. `0` expires it at once.',
            }),
          },
          {
            name: 'expires',
            type: 'Date',
            description: text({
              ja: '期限を`Date`で渡します。',
              en: 'The expiry, as a `Date`.',
            }),
          },
          {
            name: 'httpOnly',
            type: 'boolean',
            description: text({
              ja: '既定は`true`で、ページのスクリプトからは読めません。',
              en: '`true` by default, so a page’s script cannot read it.',
            }),
          },
          {
            name: 'secure',
            type: 'boolean',
            description: text({
              ja: '既定は`true`で、HTTPSでしか送られません。`localhost`と`127.0.0.1`、`[::1]`へのHTTPのリクエストでは、既定が`false`になります。',
              en: '`true` by default, so it is sent over HTTPS only. For an HTTP request to `localhost`, `127.0.0.1` or `[::1]`, the default is `false`.',
            }),
          },
          {
            name: 'sameSite',
            type: "'strict' | 'lax' | 'none'",
            description: text({
              ja: "既定は`'lax'`です。`'none'`は常に`secure`で、既定でもそうなります。`secure: false`と一緒に渡すとエラーになります。",
              en: "`'lax'` by default. `'none'` is always `secure`, by default too. Passing it with `secure: false` is an error.",
            }),
          },
        ]}
        from={SERVER}
        id="cookie-options"
        name="CookieOptions"
        signature={`type CookieOptions = {
  readonly path?: string;
  readonly domain?: string;
  readonly maxAge?: number;
  readonly expires?: Date;
  readonly httpOnly?: boolean;
  readonly secure?: boolean;
  readonly sameSite?: 'strict' | 'lax' | 'none';
};`}
        summary={text({
          ja: '`cookies().set()`の3つ目の引数で渡すCookieの属性です。既定値は、セッションのCookieに向いた値です。',
          en: 'The cookie attributes passed to `cookies().set()` as its third argument. The defaults suit a session cookie.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'ここに書いたヘッダーは、ページのHTMLとRSCのペイロード、`guard.ts`が返した`Response`のどれにも付きます。応答がすでに持っているヘッダーは置き換えます。',
            en: 'A header set here goes on the response, whether that is a page’s HTML, its RSC payload or a `Response` a `guard.ts` returned. A header the response already carries is replaced.',
          }),
          text({
            ja: 'リクエストの外で呼ぶと`responseHeaders() needs a request`、ページの描画の中で呼ぶと`responseHeaders() belongs to what answers the request`のエラーになります。',
            en: 'Outside a request it fails with `responseHeaders() needs a request`, and inside a page render with `responseHeaders() belongs to what answers the request`.',
          }),
        ]}
        from={SERVER}
        id="response-headers"
        name="responseHeaders"
        signature="responseHeaders(): Headers"
        summary={text({
          ja: 'serverモードだけ。最終的な応答が持つ`Headers`を返します。`guard.ts`と`route.ts`、Server Actionの中で呼びます。',
          en: 'Server mode only. Returns the `Headers` the final response will carry. Call it from a `guard.ts`, a `route.ts` or a Server Action.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'リクエストの外で呼ぶと`requestHeaders() needs a request`のエラーになります。',
            en: 'Outside a request it fails with `requestHeaders() needs a request`.',
          }),
        ]}
        from={SERVER}
        id="request-headers"
        name="requestHeaders"
        signature="requestHeaders(): Headers"
        summary={text({
          ja: 'serverモードだけ。リクエストのヘッダーを返します。ページとレイアウト、`guard.ts`、`route.ts`、Server Actionの中で呼びます。',
          en: 'Server mode only. Returns the headers the request arrived with. Call it from a page, a layout, a `guard.ts`, a `route.ts` or a Server Action.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '内部で例外を使って処理を終えるので、`try`の中では呼びません。',
            en: 'It ends by throwing, so do not call it inside a `try`.',
          }),
          text({
            ja: 'JavaScriptが読み込まれる前に送られたフォームには`303`を返します。クライアントのランタイムからの呼び出しには、ルーターに行き先を伝えるペイロードを返します。',
            en: 'A form posted before JavaScript loaded gets a `303`. A call from the client runtime gets a payload that tells the router where to go.',
          }),
          text({
            ja: '`guard.ts`と`route.ts`では、`303`と`location`の応答を返します。',
            en: 'In a `guard.ts` or a `route.ts`, it answers with a `303` and a `location`.',
          }),
        ]}
        from={SERVER}
        id="redirect"
        name="redirect"
        params={[
          {
            name: 'to',
            type: 'string',
            description: text({
              ja: '行き先のURLです。書いたまま送られるので、`href()`で作ります。',
              en: 'The target URL. It is sent as written, so build it with `href()`.',
            }),
          },
        ]}
        returns={{
          type: 'never',
          description: text({
            ja: '値を返しません。呼んだ行より後は実行されません。',
            en: 'Never returns. The lines after it never run.',
          }),
        }}
        signature="redirect(to: string): never"
        summary={text({
          ja: 'serverモードだけ。Server Action、`guard.ts`、`route.ts`を終え、別のURLへリダイレクトします。',
          en: 'Server mode only. Ends a Server Action, a `guard.ts` or a `route.ts` and redirects to another URL.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'リクエストを処理している間なら、描画の中でも同じ値を返します。',
            en: 'While the request is being handled, the render included, it returns the same value.',
          }),
          text({
            ja: 'リクエストの外で呼ぶと、`nonce() needs a request`のエラーになります。',
            en: 'Outside a request it fails with `nonce() needs a request`.',
          }),
        ]}
        from={SERVER}
        id="nonce"
        name="nonce"
        signature="nonce(): string"
        summary={text({
          ja: 'serverモードだけ。この応答のインラインスクリプトに付けるnonceを返します。リクエストごとに新しい値です。',
          en: 'Server mode only. Returns the nonce this response’s inline scripts carry. It is new for every request.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'リクエストを処理している間なら、描画の中でも呼べます。',
            en: 'It can be called while the request is being handled, the render included.',
          }),
          text({
            ja: 'rejectしたPromiseのエラーは、ハンドラが1度だけログに出します。未処理のrejectionにはなりません。',
            en: 'The handler logs the error of a promise that rejects, once. It does not become an unhandled rejection.',
          }),
          text({
            ja: 'リクエストの外で呼ぶと、`waitUntil() needs a request`のエラーになります。',
            en: 'Outside a request it fails with `waitUntil() needs a request`.',
          }),
          text({
            ja: 'Vercelでは`@vercel/functions`のインストールが要ります。',
            en: 'On Vercel it needs `@vercel/functions` installed.',
          }),
        ]}
        from={SERVER}
        id="wait-until"
        name="waitUntil"
        params={[
          {
            name: 'promise',
            type: 'Promise<unknown>',
            description: text({
              ja: 'すでに始まっている処理のPromiseです。',
              en: 'The promise of work that has already started.',
            }),
          },
        ]}
        signature="waitUntil(promise: Promise<unknown>): void"
        summary={text({
          ja: 'serverモードだけ。渡したPromiseが決着するまで、ホストがプロセスや関数を止めないようにします。応答を返したあとも続く処理に使います。',
          en: 'Server mode only. Keeps the host from stopping the process or the function until the promise settles. Use it for work that goes on after the response is sent.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'waitUntil',
            type: '(promise: Promise<unknown>) => void',
            description: text({
              ja: 'アプリが`waitUntil()`に渡したPromiseごとに、ハンドラが呼びます。受け取るPromiseはrejectしません。',
              en: 'The handler calls it for every promise the application passed to `waitUntil()`. The promise it receives never rejects.',
            }),
          },
        ]}
        from={SERVER}
        id="handler-context"
        name="HandlerContext"
        signature={`type HandlerContext = {
  readonly waitUntil?: (promise: Promise<unknown>) => void;
};`}
        summary={text({
          ja: 'serverモードだけ。ビルドされたハンドラが第2引数で受け取る値の型です。ハンドラを自分で呼ぶランタイムが、自分の`waitUntil`を渡します。',
          en: 'Server mode only. The type of the second argument the built handler takes. A runtime that calls the handler itself passes its own `waitUntil`.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'request',
            type: 'Request',
            description: text({
              ja: '受け取ったままの`Request`です。',
              en: 'The `Request` as it arrived.',
            }),
          },
          {
            name: 'params',
            type: 'ParamsOf<P>',
            description: text({
              ja: 'そのディレクトリのパターンのパラメータで、URLの文字列のままです。`guard.ts`はどのレイアウトよりも上で動くので、宣言の型は付きません。',
              en: 'The parameters of the directory’s pattern, as the URL’s strings: a `guard.ts` runs above every layout, where no declaration has typed them.',
            }),
          },
        ]}
        from={SERVER}
        id="guard"
        name="Guard"
        signature={`type Guard<P extends string = string> = (
  context: GuardContext<P>,
) => Response | void | Promise<Response | void>;`}
        summary={text({
          ja: 'serverモードだけ。`guard.ts`がdefault exportする関数の型です。そのディレクトリのパターンを型引数に渡します。',
          en: 'Server mode only. The type of what a `guard.ts` default-exports. Pass its directory’s pattern as the type argument.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '自前のサーバーから呼ぶときは、`@k8ordo/framework`を`dependencies`に入れ、実行時にもインストールします。serverモードのビルドが書く`dist/server.js`は、この関数をバンドル済みで持っています。',
            en: 'To call it from a server of your own, put `@k8ordo/framework` in `dependencies` and install it for run time as well. The `dist/server.js` a server mode build writes has it bundled in.',
          }),
          text({
            ja: 'serverモードのビルドでは、`GET`と`HEAD`のうち、`dist/client/`の中のファイルを指すものにはそのファイルを返します。それ以外はハンドラに渡します。',
            en: 'For a server mode build, a `GET` or `HEAD` that names a file in `dist/client/` gets that file. Everything else goes to the handler.',
          }),
          text({
            ja: 'ハンドラでエラーが起きたときは、`500`と本文`internal error`だけを返し、内容はサーバーのログに出します。',
            en: 'When the handler throws, it responds with a `500` and the body `internal error` and logs what was thrown.',
          }),
          text({
            ja: 'staticモードのビルドでは、ハンドラを呼びません。ファイルと`_redirects`の書き換え、`404.html`の順に探して返します。`GET`と`HEAD`のほかには`405`を返します。',
            en: 'For a static mode build, the handler is never called. It looks for the file, then a rewrite in `_redirects`, then `404.html`, and answers any method but `GET` and `HEAD` with a `405`.',
          }),
        ]}
        fields={[
          {
            name: 'port',
            type: 'number',
            description: text({
              ja: '実際に待ち受けているポートです。',
              en: 'The port it actually listens on.',
            }),
          },
          {
            name: 'url',
            type: 'string',
            description: text({
              ja: '`http://<host>:<port>`の形のURLです。',
              en: 'Its URL, in the form `http://<host>:<port>`.',
            }),
          },
          {
            name: 'close',
            type: '() => Promise<void>',
            description: text({
              ja: 'サーバーを止めます。止まると解決するPromiseを返します。',
              en: 'Stops the server. The promise resolves once it has stopped.',
            }),
          },
        ]}
        from="@k8ordo/framework/serve"
        id="serve"
        name="serve"
        params={[
          {
            name: 'options.dist',
            type: 'string',
            description: text({
              ja: 'ビルドの出力ディレクトリです。既定は`dist`で、今の作業ディレクトリから解決します。',
              en: 'The build output directory. `dist` by default, resolved from the working directory.',
            }),
          },
          {
            name: 'options.port',
            type: 'number',
            description: text({
              ja: '待ち受けるポートです。既定は`3000`で、`0`を渡すと空いているポートをシステムが選びます。',
              en: 'The port to listen on. `3000` by default. `0` lets the system pick a free one.',
            }),
          },
          {
            name: 'options.host',
            type: 'string',
            description: text({
              ja: '待ち受けるホストです。既定の`localhost`には同じマシンからしか接続できないので、コンテナの中などでは`0.0.0.0`を渡します。',
              en: 'The host to listen on. The default, `localhost`, is reachable from the same machine only, so pass `0.0.0.0` inside a container.',
            }),
          },
        ]}
        returns={{
          type: 'Promise<Server>',
          description: text({
            ja: '待ち受けを始めたサーバー。',
            en: 'The server, once it is listening.',
          }),
        }}
        signature="serve(options?: ServeOptions): Promise<Server>"
        summary={text({
          ja: 'ビルドをNode.jsのHTTPサーバーで動かします。待ち受けを始めると、URLと止める関数を返します。',
          en: 'Runs the build on a Node.js HTTP server. Once it is listening, it returns its URL and a function to stop it.',
        })}
      >
        <CodeBlock code={SERVE} lang="ts" title="serve.js" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'serverモードでは、依存をすべてバンドルしたハンドラが関数になります。`resolve.external`でバンドルから外した依存は関数に入らないので、Vercelでは動きません。',
            en: 'Under server mode the function is the handler, with every dependency bundled in. A dependency left out with `resolve.external` is not in the function, and does not work on Vercel.',
          }),
          text({
            ja: 'staticモードでは関数を作りません。書き出したファイルと、ビルドしていない値をシェルに書き換えるルートだけを書きます。Vercelは`_redirects`を読みません。`route.ts`が書いたファイルは、`GET`が返した`Content-Type`で配ります。',
            en: 'Under static mode there is no function: only the written files, and routes that rewrite a value the build did not write to its shell. Vercel does not read `_redirects`. A file a `route.ts` wrote is served with the `Content-Type` its `GET` returned.',
          }),
          text({
            ja: '`beforeFiles`と`beforeNotFound`のルートを当てるのはVercelだけです。`vite dev`と`vite preview`、`serve()`には当てません。serverモードで渡すと、ビルドがエラーになります。',
            en: 'Only Vercel applies the routes in `beforeFiles` and `beforeNotFound`: `vite dev`, `vite preview` and `serve()` do not. Under server mode, the build refuses them.',
          }),
          text({
            ja: 'Vercelは`src`をパス名の全体に当てます。`^/posts/`は`/posts/first`に当たらないので、`^/posts/.+$`と書きます。',
            en: 'Vercel matches `src` against the whole pathname: `^/posts/` does not match `/posts/first`, so write `^/posts/.+$`.',
          }),
          text({
            ja: 'ルートは検査しないので、間違いはデプロイして初めて分かります。',
            en: 'Nothing in the routes is checked, so a mistake shows once deployed.',
          }),
        ]}
        from="@k8ordo/framework/vercel"
        id="vercel"
        name="vercel"
        params={[
          {
            name: 'options.beforeFiles',
            type: 'readonly VercelRoute[]',
            description: text({
              ja: 'staticモードだけ。どのファイルよりも先に当てる、アプリのルートです。VercelのBuild Output APIのルートを渡したまま書きます。使えるのは`src`と`dest`、`status`、`headers`、`continue`、`check`、`caseSensitive`、`has`です。全ページのヘッダーや、ファイルより先に当てたいリダイレクトと書き換えに使います。',
              en: 'Static mode only. Routes of the application’s own, tried before any file: routes of Vercel’s Build Output API (`src`, `dest`, `status`, `headers`, `continue`, `check`, `caseSensitive`, `has`), written as given. For headers on every page, and a redirect or a rewrite that has to win over a file.',
            }),
          },
          {
            name: 'options.beforeNotFound',
            type: 'readonly VercelRoute[]',
            description: text({
              ja: 'staticモードだけ。ファイルにもシェルにも当たらなかったURLに、`404.html`より先に当てるアプリのルートです。形は`beforeFiles`と同じです。外のオリジンへの中継や、本文の違う404に使います。',
              en: 'Static mode only. Routes of the application’s own, tried once neither a file nor a shell answered, before `404.html`, in the same shape as `beforeFiles`. For a proxy to another origin, or a 404 of another body.',
            }),
          },
        ]}
        returns={{
          type: 'Plugin',
          description: text({ ja: 'Viteのプラグイン。', en: 'A Vite plugin.' }),
        }}
        signature="vercel(options?: VercelOptions): Plugin"
        summary={text({
          ja: '`vite build`に、VercelのBuild Output API（v3）の形で`.vercel/output/`も書かせるプラグインです。`framework()`の隣に置きます。どちらのモードでも使えます。',
          en: 'A plugin that has `vite build` also write `.vercel/output/` in the shape of Vercel’s Build Output API (v3). Put it beside `framework()`, in either mode.',
        })}
      >
        <CodeBlock code={VERCEL} lang="ts" title="vite.config.ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'dev serverや静的ビルドをテストのプロセスの中で動かしたときに、止めてから呼びます。動いているdev serverは、渡された値で答え続けます。',
            en: 'Call it after a test that ran a dev server or a static build in its own process, once that has stopped: a dev server still running keeps answering with what it was handed.',
          }),
        ]}
        from="@k8ordo/framework/testing"
        id="reset-framework"
        name="resetFramework"
        signature="resetFramework(): void"
        summary={text({
          ja: 'フレームワークが`globalThis`に置く2つの値を消します。`vite dev`と静的ビルドがハンドラに渡す環境変数と、別のURLのために描いたHTMLをhydrateしている間に`@k8ordo/i18n`の`text`が読むpathnameです。',
          en: 'Forgets the two values the framework keeps on `globalThis`: the environment `vite dev` and a static build hand the handler, and the pathname `@k8ordo/i18n`’s `text` reads while HTML rendered for another URL is hydrated.',
        })}
      />
    </DocPage>
  );
}
