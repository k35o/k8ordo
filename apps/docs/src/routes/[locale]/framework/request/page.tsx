import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const LAYOUT = `import type { LayoutProps } from '@k8ordo/framework';
import { cookies } from '@k8ordo/framework/server';

import { Header } from '../components/header';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const session = cookies().get('session');
  return (
    <html lang="en">
      <body>
        <Header signedIn={session !== undefined} />
        {children}
      </body>
    </html>
  );
}`;

const SIGN_IN = `'use server';

import { href } from '@k8ordo/framework';
import { cookies, redirect } from '@k8ordo/framework/server';

import { startSession } from './sessions.server';

export type SignInState = { error?: string };

export async function signIn(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const session = await startSession(formData);
  if (session === null) return { error: 'Wrong password' };
  cookies().set('session', session.token, {
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(href('/account'));
}`;

const REPORT = `'use server';

import { requestHeaders } from '@k8ordo/framework/server';

import { saveReport } from './reports.server';

export async function report(formData: FormData): Promise<void> {
  const agent = requestHeaders().get('user-agent') ?? 'unknown';
  await saveReport(formData.get('body'), agent);
}`;

const CHAT = `import type { RouteContext } from '@k8ordo/framework';
import { waitUntil } from '@k8ordo/framework/server';

import { saveChat } from '../../../lib/chats.server';
import { generate } from '../../../lib/generate.server';

export async function POST({ request }: RouteContext<'/api/chat'>) {
  const generation = await generate(await request.json());
  const [forVisitor, forStore] = generation.tee();
  waitUntil(saveChat(forStore));
  return new Response(forVisitor);
}`;

const OPTIONS = `cookies().set('session', token, { maxAge: 3600, sameSite: 'strict' });`;

const STATE_SHELL = `'use client';

import { useAppState } from '@k8ordo/state';
import type { ReactNode } from 'react';

import { density } from '../state';

export function Shell({ children }: { children: ReactNode }) {
  const [values] = useAppState(density);
  return <div data-density={values.density}>{children}</div>;
}`;

const STATE_ACTION = `'use server';

import { cookies } from '@k8ordo/framework/server';

import { density } from '../state';

export async function compact() {
  cookies().set(
    ...density.cookie({ density: 'compact' }, cookies()),
  );
}`;

const Items = ({ items }: { items: readonly string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>
        <Rich>{item}</Rich>
      </li>
    ))}
  </ul>
);

export default function FrameworkRequestPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'serverモードだけで使えます。ページでリクエストのヘッダーとCookieを読み、`guard.ts`と`route.ts`、Server ActionでCookieを書けるようになります。',
        en: 'Server mode only. Read the request’s headers and cookies from a page, and write cookies from a `guard.ts`, a `route.ts` or a Server Action.',
      })}
      path="/:locale/framework/request"
    >
      <DocSection
        id="read"
        title={text({ ja: 'リクエストの読み取り', en: 'Reading the request' })}
      >
        <CodeBlock
          callouts={{
            7: text({ ja: 'Cookieを名前で読む', en: 'Reads a cookie by name' }),
          }}
          code={LAYOUT}
          lang="tsx"
          marks={{ 2: 'highlight', 7: 'highlight' }}
          title="src/routes/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページとレイアウト、`not-found.tsx`は、`guard.ts`やServer Actionと同じく、`@k8ordo/framework/server`の2つの関数でリクエストを読みます。',
              en: 'A page, a layout and a `not-found.tsx` read the request as a `guard.ts` and a Server Action do, with two functions from `@k8ordo/framework/server`.',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '`requestHeaders()`：リクエストのヘッダーを持つ`Headers`です。',
              en: '`requestHeaders()`: the request’s headers, as `Headers`.',
            }),
            text({
              ja: '`cookies()`：Cookieを名前で読む`get`と`has`を持ちます。`Cookie`ヘッダーに、同じリクエストの中でguardやServer Actionが書いた値を重ねたものです。同じ名前が2つあれば最初の値を使います。値は、囲む引用符を外してパーセントデコードした文字列です。届いたままのヘッダーは`requestHeaders().get("cookie")`で読めます。',
              en: '`cookies()`: `get` and `has` read the cookies by name: the `Cookie` header with what a guard or a Server Action wrote in the same request laid over it. The first of a repeated name wins. Surrounding quotes are removed and the value is percent-decoded. The header as it arrived is `requestHeaders().get("cookie")`.',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードには読むリクエストがありません。`@k8ordo/framework/server`をimportするモジュールは、ビルドがエラーにします。',
              en: 'Static mode has no request to read. The build refuses a module that imports `@k8ordo/framework/server`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どちらもServer Componentで呼びます。Client Componentには、読んだ値のうち要るものだけをpropsで渡します。Client Componentのpropsはページに書き込まれるためです。',
              en: 'Call both in a Server Component, and give a Client Component only the values it needs as props: a Client Component’s props are written into the page.',
            })}
          </Rich>
          {text({ ja: '', en: ' ' })}
          <Rich>
            {text({
              ja: 'クエリは`requestHeaders()`でも`cookies()`でも読みません。ページが読むクエリは`search`のexportで宣言します。宣言の仕方は',
              en: 'The query is read through neither of them. A page declares the query it reads by exporting `search`, as described on ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="cookies"
        title={text({
          ja: '`cookies()`での読み書き',
          en: 'Reading and writing with `cookies()`',
        })}
      >
        <CodeBlock
          callouts={{
            16: text({
              ja: '`Set-Cookie`として応答に付く',
              en: 'Sent as `Set-Cookie` on the response',
            }),
          }}
          code={SIGN_IN}
          lang="ts"
          marks={{ 16: 'highlight', 17: 'highlight', 18: 'highlight' }}
          title="src/lib/sign-in.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`guard.ts`と`route.ts`、Server Actionの中では、`@k8ordo/framework/server`の`cookies()`でCookieを書くこともできます。上の例は、ログインに成功したらセッションのCookieを書き、`/account`へリダイレクトするServer Actionです。',
              en: 'Inside a `guard.ts`, a `route.ts` or a Server Action, `cookies()` from `@k8ordo/framework/server` writes cookies too. The action above writes a session cookie after a successful sign-in, then redirects to `/account`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`get`は、同じリクエストの中で先に`set`や`delete`した結果を反映した値を返します。`guard.ts`が書いた値を、そのあとに動くServer Actionが読めます。`set`した値は、どの応答にも`Set-Cookie`として付きます。アクションのあとに再描画したページと`redirect()`の`303`、クライアントのランタイムが受け取るペイロードです。',
              en: 'A `get` reflects whatever was `set` or deleted earlier in the same request, so a Server Action reads what a `guard.ts` before it wrote. Every `set` goes out as a `Set-Cookie` on whichever response answers: the page re-rendered after an action, the `303` of a `redirect()`, or the payload the client runtime applies.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値は`Set-Cookie`に書くときにパーセントエンコードされ、次のリクエストで読むときにデコードされます。`set`にはエンコードしていない文字列を渡します。エンコード済みの値を渡すと、二重にエンコードされます。',
              en: 'A value is percent-encoded when written to `Set-Cookie` and decoded when the next request brings it back. Pass `set` the raw string. An already encoded value is encoded twice.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'アクションのあとに再描画したページの`cookies()`は、アクションが書いた値を返します。JavaScriptの無いフォームで設定を変えても、その答えのページが新しい値で描かれます。',
                en: 'In the page re-rendered after an action, `cookies()` returns what the action wrote, so a setting changed by a form posted without JavaScript is drawn with its new value in that very answer.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="options"
        title={text({ ja: 'Cookieの属性', en: 'Cookie attributes' })}
      >
        <CodeBlock code={OPTIONS} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`set`の3つ目の引数でCookieの属性を渡します。省略した属性は、ログインのセッションを保つCookieに合った既定値になります。',
              en: 'Pass the cookie’s attributes as the third argument of `set`. An attribute left out takes a default suited to a sign-in session cookie.',
            })}
          </Rich>
        </p>
        <Items
          items={[
            text({
              ja: '`path`：既定は`/`です。',
              en: '`path`: `/` by default.',
            }),
            text({
              ja: '`domain`：既定では付きません。',
              en: '`domain`: not set by default.',
            }),
            text({
              ja: '`maxAge`：有効期間を秒で渡します。`0`を渡すとすぐに切れます。',
              en: '`maxAge`: the lifetime in seconds. `0` expires the cookie at once.',
            }),
            text({
              ja: '`expires`：期限を`Date`で渡します。',
              en: '`expires`: the expiry, as a `Date`.',
            }),
            text({
              ja: '`httpOnly`：既定は`true`です。ページのスクリプトからは読めません。',
              en: '`httpOnly`: `true` by default, so page scripts cannot read the cookie.',
            }),
            text({
              ja: '`secure`：既定は`true`です。HTTPSでしか送られません。',
              en: '`secure`: `true` by default, so the cookie is sent over HTTPS only.',
            }),
            text({
              ja: "`sameSite`：`'strict'`か`'lax'`、`'none'`のどれかです。既定は`'lax'`です。`'none'`では`localhost`でも`secure`の既定が`true`になり、`secure: false`と組み合わせると`cookies().set: a cookie with sameSite \"none\" has to be secure`のエラーになります。",
              en: "`sameSite`: `'strict'`, `'lax'` or `'none'`, `'lax'` by default. With `'none'`, `secure` defaults to `true` even on `localhost`. Combining it with `secure: false` fails with `cookies().set: a cookie with sameSite \"none\" has to be secure`.",
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: '`localhost`と`127.0.0.1`、`[::1]`へのHTTPのリクエストだけは、`secure`の既定が`false`です。ChromiumとFirefoxはそこでも`Secure`のCookieを保存しますが、Safariは保存しないためです。ほかのホストをHTTPで配信するなら、`secure: false`を渡します。',
              en: 'Only for a request over plain HTTP to `localhost`, `127.0.0.1` or `[::1]` does `secure` default to `false`: Chromium and Firefox keep a `Secure` cookie there, but Safari does not. To serve any other host over plain HTTP, pass `secure: false`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`delete`には、書いたときの`path`と`domain`を渡します。ブラウザはこの2つでCookieを区別します。',
              en: 'Pass `delete` the `path` and `domain` the cookie was written with. A browser tells cookies apart by those two.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="preferences"
        title={text({ ja: '設定の置き場所', en: 'Where a preference is kept' })}
      >
        <p>
          <Rich>
            {text({
              ja: '訪問者の設定をどこに置くかは、その値で誰が動くかで決まります。',
              en: 'Where a visitor’s preference is kept follows from who acts on it.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '見た目だけを変える設定（配色や、縦書きか横書きか）は、`@k8ordo/state`の`defineLocalState`に置きます。最初の描画の前に、`inlineRead()`で読むインラインスクリプトが`<html>`に反映します。staticモードでもserverモードでも、同じコードで動きます。',
              en: 'A preference that only changes how the page looks, such as a colour scheme or a writing mode, goes in `@k8ordo/state`’s `defineLocalState`. An inline script that reads it with `inlineRead()` puts it on `<html>` before the first paint. The same code runs under both modes.',
            }),
            text({
              ja: 'サーバーの応答を変える設定は、serverモードで`defineCookieState`に置きます。guardやJavaScriptの無いフォーム、HTMLそのものが値で変わるときです。次の節で読み書きする密度は、見た目を変えるだけですが、JavaScriptの無いフォームで変えます。そのフォームを受けるServer ActionはlocalStorageに書けず、Cookieに書くので、ここに入ります。',
              en: 'A preference the server answers by goes in `defineCookieState`, under server mode: a guard, a form without JavaScript, or HTML that differs with it. The density the next section reads and writes only changes the look, but a form without JavaScript sets it, and the Server Action receiving that form can write a cookie, not localStorage, so it belongs here.',
            }),
            text({
              ja: '言語の選択は、アプリが名前を決めた素のCookieに置きます。言語の切り替えが`cookieStore.set`で書き、`/`のguardが`negotiateRequest`の`chosen`に渡します。タグは集合と照らして確かめるので、宣言は要りません。',
              en: 'The language choice goes in a plain cookie the app names. The language switcher writes it with `cookieStore.set`, and the guard of `/` passes it to `negotiateRequest` as `chosen`. The tag is checked against the set, so it needs no declaration.',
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
              ja: '描く前に動くスクリプトの書き方は',
              en: 'Writing the script that runs before the first paint is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/csp" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '言語の選び方は',
              en: 'Choosing the language is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/negotiate" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="state"
        title={text({
          ja: 'stateのCookie',
          en: 'Cookie state from `@k8ordo/state`',
        })}
      >
        <CodeBlock
          callouts={{
            9: text({
              ja: 'サーバーでの描画から訪問者の値を返す',
              en: 'Returns the visitor’s values from the server render on',
            }),
          }}
          code={STATE_SHELL}
          lang="tsx"
          marks={{ 9: 'highlight' }}
          title="src/components/shell.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'フレームワークは、リクエストのCookieのうち`@k8ordo/state`のCookieの状態が書いたものを、どのページの状態にも渡します。そのため`useAppState(density)`は、サーバーでの描画から訪問者の値を返します。レイアウトで読んでpropsで渡す必要はありません。セッションのようなほかのCookieは、ページに含まれません。',
              en: 'The framework seeds every page’s states with the request’s cookies that a `@k8ordo/state` cookie state wrote, so `useAppState(density)` returns the visitor’s values from the server render on, with nothing read in a layout and passed down as a prop. Other cookies, such as a session, never go into the page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーで値を読むときは、定義の`parseCookies`に`cookies()`を渡します。ページでも、`guard.ts`と`route.ts`、Server Actionでも同じです。定義の仕方は',
              en: 'To read the values on the server, pass `cookies()` to the definition’s `parseCookies`, in a page as in a `guard.ts`, a `route.ts` or a Server Action. Defining the state is described on ',
            })}
          </Rich>
          <PageLink path="/:locale/state/cookie" />
          <Rich>{see}</Rich>
        </p>
        <CodeBlock
          callouts={{
            9: text({
              ja: '今の値に重ね、ブラウザと同じ属性で書く',
              en: 'Over the current values, with the browser’s attributes',
            }),
          }}
          code={STATE_ACTION}
          lang="ts"
          marks={{ 9: 'highlight' }}
          title="src/lib/compact.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '同じCookieを`cookies()`で書くときは、定義の`cookie()`が返す名前と値と属性を`set`に展開します。`cookie()`は1つ目の引数を、2つ目の引数から読んだ今の値に重ねてから宣言で読み直します。渡さなかったフィールドは、訪問者が保存した値のままです。',
              en: 'To write the same cookie with `cookies()`, spread the name, value and attributes the definition’s `cookie()` returns into `set`. `cookie()` lays its first argument over the values it reads from the second, then reads them through the declaration again. A field you leave out keeps what the visitor saved.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '属性は、ブラウザが書くときと同じ`Path=/`と`SameSite=Lax`、400日の`Max-Age`です。`HttpOnly`は付けません。`HttpOnly`のCookieはスクリプトから読めず、ブラウザの`useAppState`がその値を読めなくなるためです。',
              en: 'The attributes are the ones the browser writes: `Path=/`, `SameSite=Lax` and a `Max-Age` of 400 days. It is not `HttpOnly`, because a script cannot read an `HttpOnly` cookie, and `useAppState` in the browser would no longer see the value.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'すべてのフィールドを既定値に戻すときは、`cookies().delete(density.cookieName)`でCookieを消します。',
              en: 'To put every field back to its default, delete the cookie with `cookies().delete(density.cookieName)`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="headers"
        title={text({ ja: '`requestHeaders()`', en: '`requestHeaders()`' })}
      >
        <CodeBlock
          callouts={{
            8: text({
              ja: 'リクエストのヘッダーを読む',
              en: 'Reads the request’s headers',
            }),
          }}
          code={REPORT}
          lang="ts"
          marks={{ 8: 'highlight' }}
          title="src/lib/report.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server Actionが受け取るのは引数だけで、リクエストは受け取りません。ヘッダーは`requestHeaders()`で読みます。',
              en: 'A Server Action receives only its arguments, not the request. Read the headers with `requestHeaders()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`requestHeaders()`は`cookies()`と同じく、リクエストに答えている間ならどこでも使えます。`guard.ts`と`route.ts`は引数でリクエストの`Request`を受け取るので、ヘッダーはふつう`request.headers`で読みます。',
              en: 'Like `cookies()`, `requestHeaders()` works wherever the request is being answered. A `guard.ts` and a `route.ts` receive the `Request` itself, so they usually read `request.headers` instead.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="wait-until"
        title={text({ ja: '`waitUntil()`', en: '`waitUntil()`' })}
      >
        <CodeBlock
          callouts={{
            10: text({
              ja: '保存が終わるまでホストは止めない',
              en: 'The host keeps running until the save ends',
            }),
          }}
          code={CHAT}
          lang="ts"
          marks={{ 10: 'highlight' }}
          title="src/routes/api/chat/route.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`waitUntil()`に渡したPromiseが決着するまで、ホストはプロセスや関数を止めません。応答を返したあとも続く処理に使います。',
              en: 'The host does not stop the process or the function until the promise passed to `waitUntil()` settles. Use it for work that goes on after the response is sent.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '処理は`waitUntil()`を呼んだ時点ですでに始まっています。フレームワークが渡された処理をあとから実行することはありません。',
              en: 'The work has already started when `waitUntil()` is called. The framework never runs it later.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`guard.ts`と`route.ts`、Server Actionのほか、ページやレイアウトの描画の中でも呼べます。`route.ts`が返したストリームの中からも呼べます。リクエストの外で呼ぶと、`waitUntil() needs a request`で始まるエラーになります。',
              en: 'It can be called from a `guard.ts`, a `route.ts` or a Server Action, and while a page or a layout renders. A stream a `route.ts` returned can call it too. Called outside a request, it fails with an error that starts `waitUntil() needs a request`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '渡したPromiseがrejectしても、未処理のrejectionにはなりません。ハンドラが`k8ordo: waitUntil() of POST /api/chat failed`の形で、エラーを1度だけログに出します。',
              en: 'A promise that rejects does not become an unhandled rejection. The handler logs the error once, as `k8ordo: waitUntil() of POST /api/chat failed`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`node dist/server.js`は終了の前に待ちます。Vercelでは`@vercel/functions`のインストールが要ります。ホストごとの違いは',
              en: '`node dist/server.js` waits before it exits, and Vercel needs `@vercel/functions` installed. What each host needs is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="page"
        title={text({ ja: '応答への書き込み', en: 'Writing to the response' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ページには、ステータスや`Set-Cookie`を書く手段がありません。書けるのは`guard.ts`と、`POST`で呼ばれたServer Actionです。どちらもページの描画より前に動きます。ページの描画中に`cookies().set`を呼ぶと`cookies().set: a page is a render`で始まるエラーに、`responseHeaders()`を呼ぶと`belongs to what answers the request`を含むエラーになります。',
              en: 'A page has no way to write a status or a `Set-Cookie`. Only a `guard.ts`, or the Server Action a `POST` called, can write them, and both run before the page renders. Calling `cookies().set` while a page renders fails with an error that starts `cookies().set: a page is a render`, and `responseHeaders()` with one containing `belongs to what answers the request`.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
