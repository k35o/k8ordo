import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const TREE = `src/routes/
  guard.ts
  layout.tsx
  page.tsx
  admin/
    guard.ts
    page.tsx
    [id]/
      page.tsx`;

const ADMIN = `import { href } from '@k8ordo/framework';
import { cookies, redirect } from '@k8ordo/framework/server';
import type { Guard } from '@k8ordo/framework/server';

import { sessionOf } from '../../lib/session.server';

const guard: Guard<'/admin'> = async () => {
  const session = await sessionOf(cookies().get('session'));
  if (session === null) redirect(href('/login'));
  if (!session.admin) return new Response('admins only', { status: 403 });
};

export default guard;`;

const ROOT = `import { responseHeaders } from '@k8ordo/framework/server';

export default function guard() {
  responseHeaders().set('x-content-type-options', 'nosniff');
}`;

export default function FrameworkGuardsPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'serverモードだけで使えます。`guard.ts`で、ページを描画する前にリクエストを止めてログインのページへ送ったり、応答にヘッダーを足したりできます。',
        en: 'Server mode only. A `guard.ts` can stop a request before the page renders, send the visitor to the sign-in page, or add headers to the response.',
      })}
      path="/:locale/framework/guards"
    >
      <DocSection id="place" title={text({ ja: '置き場所', en: 'Placement' })}>
        <CodeBlock code={TREE} lang="text" />
        <p>
          <Rich>
            {text({
              ja: '`guard.ts`はどの階層のディレクトリにも置けます。そのディレクトリより下のURLへのリクエストを処理する前に実行されます。URLに沿って複数あれば、外側から1つずつ順に実行されます。',
              en: 'A `guard.ts` can sit in a directory at any level. It runs before a request for any URL below that directory is handled. When several lie along a URL, they run outer first, one at a time.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'この構成で`/admin/42`を開くと、ルートの`guard.ts`、`admin/guard.ts`の順に実行されます。どちらも通したときだけ、ページが描画されます。',
              en: 'Opening `/admin/42` with this layout runs the root `guard.ts`, then `admin/guard.ts`. The page renders only when both let the request through.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'グループに置いた`guard.ts`は、そのグループの中のルートでだけ実行されます。`/`だけをロケールのURLへリダイレクトする例は',
              en: 'A `guard.ts` in a group runs only for the routes inside that group. For one that redirects `/` alone to a locale’s URL, see ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection id="end" title={text({ ja: '戻り値', en: 'Return value' })}>
        <CodeBlock
          callouts={{
            9: text({
              ja: '`redirect()`で303を返して打ち切る。`href()`がViteの`base`を付ける',
              en: '`redirect()` ends it with a 303; `href()` adds Vite’s `base`',
            }),
            10: text({
              ja: '返した`Response`が、そのまま応答になる',
              en: 'A returned `Response` is the response',
            }),
            11: text({
              ja: '何も返さないと、リクエストを通す',
              en: 'Returning nothing lets the request through',
            }),
          }}
          code={ADMIN}
          lang="ts"
          marks={{ 9: 'highlight', 10: 'highlight' }}
          title="src/routes/admin/guard.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'guardがリクエストを打ち切る方法は3つです。`redirect(url)`は、そのURLへの`303`で応答します。`notFound()`は、いちばん近い`not-found.tsx`を404で返します。どちらも例外を投げるので、後の行は実行されません。`401`や`403`のようにリダイレクトでない応答は、`Response`を返します。どの方法でも内側のguardもページも実行されず、guardが先に書いたcookieとヘッダーは応答に付きます。',
              en: 'A guard ends a request three ways. `redirect(url)` answers with a `303` to that URL. `notFound()` answers with the nearest `not-found.tsx` under a 404. Both throw, so the lines after them never run. An answer that is not a redirect, such as a `401` or a `403`, is a returned `Response`. Whichever way, guards further in and the page do not run, and the cookies and headers the guard wrote first go out with the answer.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`redirect()`にはURLを渡します。`redirect.ts`の行き先のようなルート表のパターンではないので、リンクと同じく`href()`で作ります。`href()`の結果にはViteの`base`が付いています。ページの描画中に`redirect()`を呼ぶと、`redirect: it ends what answers the request`で始まるエラーになります。',
              en: '`redirect()` takes a URL, not a pattern in the route table’s terms like a `redirect.ts` target, so build it with `href()`, as a link does; the result carries Vite’s `base`. Called while a page renders, `redirect()` fails with an error that starts `redirect: it ends what answers the request`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'guardは`{ request, params }`を受け取ります。`request`はページへの`Request`です。クライアント側の遷移でペイロードを取りに来たリクエストも、ページのURL（クエリも含む）に直して渡すので、`new URL(request.url).pathname`はどちらでもページのパスです。`params`はそのディレクトリのパターンのパラメータで、値は宣言が読む前のURLの文字列です。',
              en: 'A guard receives `{ request, params }`. `request` is the `Request` for the page: a client navigation’s payload request is handed over under the page’s URL, query included, so `new URL(request.url).pathname` is the page’s path either way. `params` are the parameters of the directory’s pattern, still the raw strings from the URL.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '型は`@k8ordo/framework/server`の`Guard`です。型引数には、そのディレクトリのパターンを渡します。生成されたルート表も、それぞれの`guard.ts`をディレクトリのパターンで検査します。',
              en: 'The type is `Guard` from `@k8ordo/framework/server`, with the directory’s pattern as its type argument. The generated route table checks every `guard.ts` against that pattern as well.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`Response`でも`undefined`でもない値を返すと、エラーになります。エラー文は`guard.ts: a guard ends the request with redirect() or notFound(), or by returning a Response, and returns nothing to let it through`です。',
                en: 'Returning anything but a `Response` or `undefined` is an error: `guard.ts: a guard ends the request with redirect() or notFound(), or by returning a Response, and returns nothing to let it through`.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="headers"
        title={text({ ja: '応答のヘッダー', en: 'Response headers' })}
      >
        <CodeBlock
          code={ROOT}
          lang="ts"
          marks={{ 4: 'highlight' }}
          title="src/routes/guard.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`responseHeaders()`は、最終的な応答に付く`Headers`を返します。リクエストを通したときも、この`Headers`に足したヘッダーは応答に付きます。ページでもペイロードでも、not-foundでも、内側のguardが返した`Response`でも同じです。同じ名前のヘッダーがすでにあれば、この値に置き換わります。',
              en: '`responseHeaders()` returns the `Headers` of the final response. Headers set on it are added even when the guard lets the request through, whether the response is the page, its payload, the not-found, or a `Response` a guard further in returned. A header with the same name is replaced.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`responseHeaders()`を呼べるのは、`guard.ts`と`route.ts`とServer Actionの中だけです。ページの描画中に呼ぶと、`responseHeaders() belongs to what answers the request`で始まるエラーになります。リクエストの外で呼ぶと、`responseHeaders() needs a request`で始まるエラーになります。',
              en: '`responseHeaders()` can be called only inside a `guard.ts`, a `route.ts` or a Server Action. Called in a page render, it fails with an error that starts `responseHeaders() belongs to what answers the request`. Called outside a request, the error starts `responseHeaders() needs a request`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Content-Security-Policy`はフレームワークが書くので、`guard.ts`では書きません。`responseHeaders()`で書くとエラーになります。ソースを足す方法は',
              en: 'The framework writes the `Content-Security-Policy`, so a `guard.ts` does not: `responseHeaders()` refuses it. Adding sources to it is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/csp" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="no-next"
        title={text({
          ja: '描画後の書き換え',
          en: 'Rewriting after the render',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ページを実行して応答を受け取り、書き換えてから返す`next()`はありません。ページはストリーミングで返るので、本文を書き終える前にヘッダーが送られます。guardが決められるのは、ページの描画が始まる前だけです。',
              en: 'There is no `next()` that runs the page and hands its answer back to be rewritten. A page streams, and its headers are sent before its body is finished. A guard decides before the page starts rendering.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="covers"
        title={text({ ja: '対象のリクエスト', en: 'Covered requests' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'そのディレクトリより下にある、次のリクエストが対象です。',
              en: 'These requests below its directory are covered:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: 'ページと、クライアント側の遷移で取得するそのペイロード',
              en: 'a page, and its payload fetched by a client navigation',
            }),
            text({ ja: 'そのページへの`HEAD`', en: 'a `HEAD` for that page' }),
            text({
              ja: 'そのページへ送られたServer Action',
              en: 'a Server Action posted to that page',
            }),
            text({
              ja: '下にある`route.ts`と`not-found.tsx`',
              en: 'a `route.ts` or a `not-found.tsx` below it',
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
              ja: 'ルートの`guard.ts`は、どのルートにも当たらなかったURLでも実行されます。',
              en: 'The root `guard.ts` also runs for a URL no route matched.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'guardが守るのは、Server Actionそのものではありません。アクションはどのページからでも呼べる関数で、呼んだページのURLへ送られます。アクションに必要な確認は、アクションの中でも行ってください。',
                en: 'A guard does not protect a Server Action itself. An action is a function any page can call, and it is posted to the URL of the page that calls it. Check what the action needs inside the action as well.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="order"
        title={text({ ja: '実行の順序', en: 'Execution order' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'guardは、`params`の宣言がパラメータを読んだあと、Server Actionと描画の前に実行されます。`redirect.ts`はどのguardよりも先に応答を返します。`[locale]`の下のguardでは、URLが示すロケールがすでに決まっています。guardが書いたCookieは、そのあとのServer Actionで読めます。',
              en: 'A guard runs after the `params` declarations have read the params, and before the Server Action and the render. A `redirect.ts` answers before any guard. A guard under `[locale]` already has the locale the URL names, and a Server Action after it can read the cookies the guard wrote.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
