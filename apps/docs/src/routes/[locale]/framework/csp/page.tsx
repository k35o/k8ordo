import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const SERVER_POLICY = `script-src 'nonce-…' 'strict-dynamic';
object-src 'none';
base-uri 'none'`;

const STATIC_POLICY = `script-src 'self' 'sha256-…';
object-src 'none';
base-uri 'none'`;

const ADD_CONFIG = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    framework({
      mode: 'server',
      csp: {
        'img-src': ["'self'", 'https://images.example.com'],
        'connect-src': ["'self'", 'https://api.example.com'],
      },
    }),
  ],
});`;

const PREPAINT_TEXT = `import { densityState } from '../state';

export const densityScript = \`(() => {
  const s = \${densityState.inlineRead()};
  if (s && s.density === 'compact') {
    document.documentElement.dataset.density = 'compact';
  }
})();\`;`;

const PREPAINT_COMPONENT = `'use client';

import { densityScript } from '../lib/density-script';

export function DensityScript({ nonce }: { nonce?: string }) {
  return <script nonce={nonce}>{densityScript}</script>;
}`;

const PREPAINT_HASH = `import { framework, scriptHash } from '@k8ordo/framework/vite';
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

export default function FrameworkCspPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'フレームワークが書くContent-Security-Policyに、アプリが必要なソースを足せるようになります。',
        en: 'Add the sources the application needs to the Content-Security-Policy the framework writes.',
      })}
      path="/:locale/framework/csp"
    >
      <DocSection
        id="signed"
        title={text({
          ja: 'フレームワークが書くもの',
          en: 'What the framework writes',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'フレームワークは、どちらのモードでもすべてのページにContent-Security-Policyを書きます。許すのは、フレームワークがHTMLに書くスクリプトだけです。ハイドレーションのためにHTMLへ埋め込むペイロードと、Reactのスクリプト、モジュールのスクリプトです。',
              en: 'The framework writes a Content-Security-Policy on every page, in either mode. It allows the scripts the framework writes into the HTML and nothing more: the payload embedded for hydration, React’s own script, and the module script.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スタイルは絞らないので、部品の`style`属性はそのまま効きます。フレームワークは`<head>`に中身の無い`<style>`も1つ書きます。Server ComponentのCSSを、Client ComponentのCSSより前に並べるためのものです。アプリが`csp`でスタイルを絞ったときは、この`<style>`をnonceかハッシュで許します。',
              en: 'Styles are left alone, so a component’s `style` attribute applies. The framework also writes one empty `<style>` into `<head>`, which keeps the Server Components’ CSS before the Client Components’; where `csp` restricts styles, the framework allows it by nonce or hash.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "プラグインは`object-src 'none'`で、`<base>`は`base-uri 'none'`で止めます。serverモードでは応答ごとのnonceで、staticモードではハッシュで許します。",
              en: "Plugins are stopped with `object-src 'none'` and `<base>` with `base-uri 'none'`. Server mode allows the framework’s own by each response’s nonce, static mode by hash.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="add"
        title={text({
          ja: 'アプリが足すもの',
          en: 'What the application adds',
        })}
      >
        <CodeBlock
          code={ADD_CONFIG}
          lang="ts"
          marks={{ 8: 'highlight', 9: 'highlight', 10: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`framework()`の`csp`に、ディレクティブごとにソースの配列を渡します。どちらのモードでも使えます。フレームワークのポリシーにディレクティブごとに重ね、同じソースは1つにまとめます。フレームワークが書かないディレクティブは、渡したまま書きます。',
              en: 'Give `csp` in `framework()` an array of sources per directive, in either mode. Each directive is laid over the framework’s policy, each source once, and a directive the framework does not write is written as given.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "ポリシーは足すことだけができ、フレームワークのソースは外せません。`'none'`は、ほかのソースを足さなかったディレクティブにだけ残ります。`guard.ts`で`responseHeaders().set('content-security-policy', …)`を呼ぶと、`framework({ csp })`を案内するエラーになります。",
              en: "The policy can only be added to: a source of the framework’s is never taken out, and `'none'` stays only where nothing is added. Calling `responseHeaders().set('content-security-policy', …)` in a `guard.ts` errors, pointing at `framework({ csp })`.",
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'ソースでない値（空白で区切った2つのソースや空文字列）と、ディレクティブ名でない名前は、設定を読んだ時点でエラーになります。エラー文は`framework() cannot add the "csp" it was given to the page\'s Content-Security-Policy:`で始まり、問題を1行ずつ挙げます。',
                en: 'A value that is not one source, such as two separated by a space or an empty string, and a name that is not a directive fail as the config loads, with an error that starts `framework() cannot add the "csp" it was given to the page\'s Content-Security-Policy:` and lists one problem per line.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="static"
        title={text({ ja: 'staticモード', en: 'Static mode' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、ポリシーを各ページの`<meta>`に書きます。静的なファイルはリクエストごとに変わらないので、nonceは使えません。',
              en: 'In static mode, the policy goes into each page’s `<meta>`. A static file is the same for every request, so a nonce cannot be used.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="meta"
          title={text({
            ja: '`<meta>`のポリシー',
            en: 'The policy in `<meta>`',
          })}
        >
          <CodeBlock code={STATIC_POLICY} lang="text" />
          <p>
            <Rich>
              {text({
                ja: '各ページの`<head>`には、先頭の`<meta charSet>`のすぐ後ろに`<meta http-equiv="Content-Security-Policy">`が書かれます。モジュールのスクリプトは`\'self\'`で許します。',
                en: 'Each page gets a `<meta http-equiv="Content-Security-Policy">` in its `<head>`, right after the `<meta charSet>` that opens it. The module script is allowed by `\'self\'`.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'ビルドは、フレームワークのインラインスクリプトのハッシュをページごとに`script-src`へ足します。`csp`で`script-src-elem`を足したときは、そちらにも足します。',
                en: 'The build adds the hashes of the framework’s inline scripts to `script-src`, page by page, and to `script-src-elem` when `csp` adds one.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: "`csp`でスタイルを絞ったときは、ビルドが`<style>`のハッシュも足します。足す先は`style-src-elem`か`style-src`で、どちらも無ければ`default-src`から`style-src`を作ります。`'unsafe-inline'`も足したときは、ハッシュを足しません。ハッシュと並べると`'unsafe-inline'`が無視され、`style`属性も止まるからです。",
                en: "Where `csp` restricts styles, the build adds the `<style>`’s hash too, to `style-src-elem` or `style-src`, making `style-src` from `default-src` when neither is given. Where `csp` also adds `'unsafe-inline'`, no hash is added: beside a hash, `'unsafe-inline'` is ignored, and `style` attributes stop working too.",
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'アプリ自身のインラインスクリプトは、ハッシュを`csp`に足して許します。ハッシュの無いインラインスクリプトは、すべてブロックされます。コンテンツに注入されたスクリプトも実行されません。',
                en: 'The application’s own inline scripts are allowed by adding their hashes in `csp`. Every inline script without its hash is blocked, so a script injected through the content does not run either.',
              })}
            </Rich>
          </p>
          <Note>
            <p>
              <Rich>
                {text({
                  ja: "`vite dev`はファイルを書かないので、serverモードと同じくnonceのポリシーをヘッダーで送ります。`'unsafe-eval'`も許します。",
                  en: "`vite dev` writes no file, so it sends the policy as a header with a nonce, as server mode does, allowing `'unsafe-eval'` too.",
                })}
              </Rich>
            </p>
          </Note>
        </DocSubsection>
        <DocSubsection
          id="refused"
          title={text({ ja: 'エラーになる`csp`', en: 'A `csp` that errors' })}
        >
          <p>
            <Rich>
              {text({
                ja: "フレームワークのモジュールのスクリプトは`'self'`で許します。`'strict-dynamic'`があるとブラウザは`'self'`を無視します。そのため`script-src`（無ければ`default-src`）か`script-src-elem`に`'strict-dynamic'`を足すとエラーになります。",
                en: "The framework’s module script is allowed by `'self'`. `'strict-dynamic'` makes browsers ignore `'self'`, so adding `'strict-dynamic'` to `script-src` (`default-src` without it) or `script-src-elem` is an error.",
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`frame-ancestors`と`report-uri`、`sandbox`もエラーになります。`<meta>`に書いても効かないディレクティブなので、ホスティングのヘッダーで設定してください。',
                en: '`frame-ancestors`, `report-uri` and `sandbox` are errors too. A `<meta>` ignores them, so set them as headers at the host.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`report-to`もエラーになります。送り先の名前とURLの対応は、`Reporting-Endpoints`レスポンスヘッダーでしか決められないからです。違反のレポートを受け取るポリシーは、ホスティングのヘッダーで設定してください。',
                en: '`report-to` is an error as well. The endpoint it names is defined only by a `Reporting-Endpoints` response header, so set a policy that reports as a header at the host.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: "ヘッダーのポリシーには、ビルドがページごとに足すハッシュが入りません。スクリプトが実行されるのは、ヘッダーと`<meta>`のどちらのポリシーも許したときだけです。ヘッダーの`script-src`（無ければ`default-src`）と`script-src-elem`には、`'self'`と`'unsafe-inline'`を書きます。ハッシュかnonceと並べると、`'unsafe-inline'`は無視されます。",
                en: "A header cannot carry the hashes the build adds page by page, and a script runs only when both the header’s policy and the `<meta>`’s allow it. Let the header’s `script-src` (`default-src` without it) and `script-src-elem` allow `'self'` and `'unsafe-inline'`. Beside a hash or a nonce, `'unsafe-inline'` is ignored.",
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: "`<style>`のハッシュは、どのページでも`'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='`です。スタイルを制限するヘッダーのポリシーにも書けます。",
                en: "The `<style>`’s hash is `'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='` on every page, so a header that restricts styles can name it.",
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="server"
        title={text({ ja: 'serverモード', en: 'Server mode' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、応答ごとに新しいnonceを作り、ページの応答にポリシーをヘッダーで付けます。',
              en: 'In server mode, every response gets a new nonce, and a page’s response carries the policy as a header.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="header"
          title={text({
            ja: 'ヘッダーのポリシー',
            en: 'The policy in the header',
          })}
        >
          <CodeBlock code={SERVER_POLICY} lang="text" />
          <p>
            <Rich>
              {text({
                ja: "nonceはモジュールのスクリプトにも付きます。`'strict-dynamic'`があるので、そのスクリプトが残りのクライアントのコードを読み込めます。",
                en: "The nonce is on the module script too, and with `'strict-dynamic'` that script loads the rest of the client code.",
              })}
            </Rich>
          </p>
          <Note>
            <p>
              <Rich>
                {text({
                  ja: "`vite dev`のときは、`script-src`に`'unsafe-eval'`を足します。Reactの開発ビルドが`eval()`を使うからです。`csp`でスタイルを絞ったときは、Viteが署名の無い`<style>`でCSSを足すので、nonceの代わりに`'unsafe-inline'`を足します。本番のビルドはどちらも許しません。",
                  en: "Under `vite dev`, `script-src` also allows `'unsafe-eval'`, since React’s development build calls `eval()`. Where `csp` restricts styles, `'unsafe-inline'` is added in place of the nonce, since Vite adds CSS as `<style>` elements nothing signs. A production build allows neither.",
                })}
              </Rich>
            </p>
          </Note>
          <p>
            <Rich>
              {text({
                ja: 'ポリシーが付くのはページのHTMLです。`route.ts`の応答とビルドのファイルには、`framework()`の`headers`で宣言したヘッダーが付きます。',
                en: 'The policy is on a page’s HTML. A `route.ts`’s response and the files of the build carry the headers `headers` in `framework()` declares.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="sign"
          title={text({
            ja: 'nonceを付けるスクリプト',
            en: 'Scripts that carry the nonce',
          })}
        >
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/framework/server`の`nonce()`が、その応答のnonceを返します。アプリ自身のインラインスクリプトにこのnonceを付ければ、何も足さずにポリシーが許します。',
                en: '`nonce()` from `@k8ordo/framework/server` returns the nonce of the response. Give the application’s own inline scripts that nonce, and the policy allows them with nothing added.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`href`と`precedence`を持つ`<style>`は、同じnonceが付いたものだけがHTMLに書かれます。Server Componentで描くものには`nonce={nonce()}`を渡します。Client Componentはnonceを読めないので、そこで描くものはHTMLに書かれません。',
                en: 'Of the `<style>` elements with `href` and `precedence`, only those carrying the same nonce are written into the HTML. Give one a Server Component renders `nonce={nonce()}`. A Client Component cannot read the nonce, so one it renders is not written into the HTML.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`nonce()`は、リクエストに応答している間ならどこで呼んでも同じ値を返します。描画の中でも呼べます。',
                en: '`nonce()` returns the same value anywhere while the request is being answered. It can be called during the render too.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'リクエストの外、たとえばモジュールのトップレベルで呼ぶと、`nonce() needs a request`で始まるエラーになります。',
                en: 'Called outside a request, at a module’s top level for example, it errors with a message that starts with `nonce() needs a request`.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="cache"
          title={text({ ja: 'nonceとキャッシュ', en: 'Nonces and caches' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'nonceを含む応答は、CDNなどの共有キャッシュに置かないでください。同じnonceを何度も配信すると、それを知った攻撃者がnonce付きのスクリプトを差し込めます。',
                en: 'Keep a response that carries a nonce out of shared caches such as a CDN. If the same nonce is served again and again, an attacker who learned it can inject a script that carries it.',
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="prepaint"
        title={text({
          ja: '最初の描画の前に動くスクリプト',
          en: 'A script that runs before the first paint',
        })}
      >
        <CodeBlock
          code={PREPAINT_TEXT}
          lang="ts"
          marks={{ 4: 'highlight' }}
          title="src/lib/density-script.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザだけが当てる設定は、最初の描画の前に`<html>`へ反映します。ルートレイアウトの`<head>`に、`@k8ordo/state`の`inlineRead()`で保存した値を読むインラインスクリプトを置きます。',
              en: 'A preference only the browser applies has to reach `<html>` before the first paint. An inline script in the root layout’s `<head>` reads the stored value with `@k8ordo/state`’s `inlineRead()`.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={PREPAINT_COMPONENT}
          lang="tsx"
          marks={{ 1: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/components/density-script.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "このスクリプトは`'use client'`のコンポーネントにします。Server Componentが描いた`<script>`は、本文がすべてのページのペイロードに入るからです。遷移で届いたスクリプトは実行されないので、本文はHTMLにあれば足ります。Client Componentなら、ペイロードに入るのはpropsだけです。",
              en: "Make that script a `'use client'` component. The text of a `<script>` a Server Component renders goes into every page’s payload, though a script that arrives with a navigation never runs. A Client Component’s payload carries only its props.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'nonceはpropsで受け取ります。serverモードでは、ルートレイアウトが`nonce()`を渡します。',
              en: 'Take the nonce as a prop. Under server mode, the root layout passes `nonce()`.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={PREPAINT_HASH}
          lang="ts"
          marks={{ 1: 'highlight', 12: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、同じ本文のハッシュを`csp`に足します。本文はディレクティブの無いモジュールからexportし、コンポーネントと`vite.config.ts`の両方で読みます。12行目で、その本文を`@k8ordo/framework/vite`の`scriptHash()`に渡します。',
              en: 'Under static mode, `csp` adds the hash of the same text. Export the text from a module without a directive, and read it from both the component and `vite.config.ts`. Line 12 passes that text to `scriptHash()` from `@k8ordo/framework/vite`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`scriptHash()`は本文をそのままハッシュにします。空白が1つ違っても別のスクリプトになり、ブロックされます。改行はブラウザと同じく、CR LFを1つのLFとして数えます。',
              en: '`scriptHash()` hashes the text as it is. A single space more or less makes another script, and it is blocked. A line break counts as the browser parses it, a CR LF as one LF.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スクリプトはReactより先に`<html>`を変えるので、`<html>`に`suppressHydrationWarning`を付けます。',
              en: 'The script changes `<html>` before React hydrates it, so `<html>` carries `suppressHydrationWarning`.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
