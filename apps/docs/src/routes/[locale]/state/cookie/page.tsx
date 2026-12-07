import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const DEFINE = `import { field } from '@k8ordo/field';
import { defineCookieState } from '@k8ordo/state';

export const density = defineCookieState('density', {
  fields: {
    density: field.enum(['comfortable', 'compact'], {
      default: 'comfortable',
    }),
  },
});`;

export default function StateCookiePage() {
  return (
    <DocPage
      introduction={text({
        ja: '表示密度のような好みをCookieに置く定義と、ブラウザが書くCookieの属性がわかります。Cookieはリクエストのたびにサーバーへ送られます。',
        en: 'How to define a preference such as display density as cookie state, and which attributes the browser writes. A cookie travels with every request to the server.',
      })}
      path="/:locale/state/cookie"
    >
      <DocSection
        id="define"
        title={text({
          ja: 'Cookieの状態の定義',
          en: 'Defining a cookie state',
        })}
      >
        <CodeBlock code={DEFINE} lang="ts" title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '`defineCookieState`にキーと`fields`を渡します。書き方は`defineLocalState`と同じで、フィールドの決まりは',
              en: 'Hand `defineCookieState` a key and its `fields`. It is written like `defineLocalState`, and the fields follow the rules on ',
            })}
          </Rich>
          <PageLink path="/:locale/state/storage" />
          <Rich>{text({ ja: 'のページにあります。', en: '.' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieに置くのは、サーバーが値で応答を変える設定です。上の密度は見た目を変えるだけですが、JavaScriptの無いフォームで変えるので、そのフォームを受けたServer ActionがCookieに書きます。ブラウザだけで当てる見た目の設定はlocalStorageに、言語の選択は素のCookieに置きます。どの設定をどこに置くかは',
              en: 'A cookie is for a preference the server answers by. The density above only changes the look, but a form without JavaScript sets it, so the Server Action receiving that form writes it as a cookie. One the browser alone applies to the look goes in localStorage, and the language choice in a plain cookie. Which preference goes where is set out in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/request" />
          <Rich>
            {text({
              ja: 'の「設定の置き場所」を見てください。',
              en: ', under “Where a preference is kept”.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値は`k8ordo-state.density`という1つのCookieに、宣言したフィールドのJSONとして保存されます。この名前は、定義の`cookieName`で読めます。',
              en: 'The values are kept in one cookie named `k8ordo-state.density`, as the JSON of the declared fields. The definition exposes the name as `cookieName`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieの名前はHTTPのtokenなので、キーに使えるのは英数字と一部の記号だけです。空白や`:`、`;`を含むキーは、モジュールの読み込み時に`cannot name a cookie`を含む`TypeError`になります。',
              en: 'A cookie name is an HTTP token, so a key may hold only letters, digits and a few symbols. A key with a space, a `:` or a `;` throws a `TypeError` saying `cannot name a cookie` as the module loads.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="attributes"
        title={text({
          ja: 'ブラウザの書き込み',
          en: 'Writes from the browser',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`update()`は、Cookie Store APIでCookieを書きます。属性は次の4つで、書き込むたびに付け直します。',
              en: '`update()` writes the cookie with the Cookie Store API. It sets these four attributes, again on every write.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`Path=/`：サイトのどのパスへのリクエストにも付きます。',
              en: '`Path=/`: it goes with a request to any path on the site.',
            }),
            text({
              ja: '`SameSite=Lax`：ほかのサイトのリンクから来た最初のリクエストにも付きます。APIの既定の`Strict`では、そのリクエストでサーバーが既定値を描画します。',
              en: '`SameSite=Lax`: it goes with the first request arriving from a link on another site. Under the API’s default `Strict`, the server would render the defaults on that request.',
            }),
            text({
              ja: '`Max-Age`：400日です。ブラウザがCookieを保てる上限で、書くたびに延びます。',
              en: '`Max-Age`: 400 days, the longest a browser keeps a cookie, renewed by every write.',
            }),
            text({
              ja: '`Secure`：APIが必ず付けるので、ページはHTTPSで配信します。ChromiumとFirefoxは`http://localhost`でも保存しますが、Safariは保存しません。Safariで確かめるなら、開発中もHTTPSで配信してください。',
              en: '`Secure`: the API always sets it, so serve the page over HTTPS. Chromium and Firefox keep the cookie on `http://localhost`, but Safari does not store it, so develop over HTTPS to check in Safari.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '読み取りは、`document.cookie`から同期的に行います。描画の途中ではAPIのPromiseを待てないからです。ほかのタブの書き込みと、サーバーの応答が設定したCookieは、APIの`change`イベントで受け取ります。',
              en: 'Reads go through `document.cookie`, synchronously, because a render cannot wait for the API’s promise. Writes from other tabs, and cookies a server response set, come in through the API’s `change` event.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieはリクエストのたびに送られるので、小さく保ってください。名前と値を合わせて4KBを超えると、ブラウザが書き込みを拒みます。`update()`のハンドルはAPIの`TypeError`でrejectされ、描画した値はそのまま残ります。',
              en: 'The cookie goes with every request, so keep it small. Over 4 KB, name and value together, the browser refuses the write: the `update()` handle rejects with the API’s `TypeError`, and the rendered value stays.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="secret" title={text({ ja: '秘密の扱い', en: 'Secrets' })}>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザが書くCookieは、`HttpOnly`にできません。ページ上のどのスクリプトもこのCookieを読み書きでき、訪問者もURLと同じように書き換えられます。',
              en: 'A cookie the browser writes can never be `HttpOnly`. Any script on the page can read and rewrite it, and a visitor can edit it as freely as a URL.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'セッションやトークンのように、漏れたり偽造されたりすると困るものは置かないでください。そうしたCookieはサーバーが`HttpOnly`で書きます。このパッケージはそのCookieを読みません。',
                en: 'Keep out anything that must not leak or be forged, such as sessions and tokens. The server writes such cookies as `HttpOnly`, and this package never reads them.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
