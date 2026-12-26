import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const ACTION = `'use server';

import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

export async function createTalk(formData: FormData) {
  const talk = await saveTalk(formData);
  redirect(href('/talks/:id', { id: talk.id }));
}`;

const FORM = `import { createTalk } from '../../../lib/talk-actions';

export default function NewTalkPage() {
  return (
    <form action={createTalk}>
      <input name="title" />
      <button type="submit">Create</button>
    </form>
  );
}`;

const GUARD = `import { cookies } from '@k8ordo/framework/server';
import type { Guard } from '@k8ordo/framework/server';

const guard: Guard<'/members'> = () => {
  if (!cookies().has('session')) {
    return new Response('Sign in first.', { status: 401 });
  }
};

export default guard;`;

const COOKIES = `'use server';

import { cookies } from '@k8ordo/framework/server';

export async function chooseTheme(formData: FormData) {
  cookies().set('theme', String(formData.get('theme')), {
    maxAge: 60 * 60 * 24 * 365,
  });
}`;

const AFTER = `import type { RouteContext } from '@k8ordo/framework';
import { waitUntil } from '@k8ordo/framework/server';

export async function POST({ request }: RouteContext<'/events'>) {
  const event = await request.json();
  waitUntil(recordEvent(event));
  return new Response(null, { status: 202 });
}`;

const CACHED = `import { cached } from '@k8ordo/framework/server';

export const productOf = cached((id: number) => db.products.find(id), {
  maxAge: 60,
});`;

const FORGET = `'use server';

import { productOf } from './products';

export async function renameProduct(id: number, formData: FormData) {
  await db.products.rename(id, String(formData.get('name')));
  productOf.forget(id);
}`;

const SEARCH = `import type { PageProps } from '@k8ordo/framework';

export { listState as search } from '../../state';

export default async function ProductsPage({
  search: { q, page },
}: PageProps<'/products'>) {
  const products = await searchProducts(q, page);
  return <ProductList products={products} />;
}`;

export default function FrameworkServerPage() {
  const serverActions = text({ ja: 'Server Action', en: 'Server Actions' });
  const guards = text({ ja: 'ガード', en: 'Guards' });
  const cookiesAndHeaders = text({
    ja: 'Cookieとヘッダー',
    en: 'Cookies and headers',
  });
  const workAfterTheAnswer = text({
    ja: '応答の後の処理',
    en: 'Work after the answer',
  });
  const valuesKeptBetweenRequests = text({
    ja: '読み込んだ値の使い回し',
    en: 'Values kept between requests',
  });
  const pagesThatReadTheQuery = text({
    ja: 'クエリを読むページ',
    en: 'Pages that read the query',
  });
  return (
    <LearnPage
      introduction={text({
        ja: "`mode: 'server'`で、リクエストのたびにページをレンダーします。Server ActionやCookie、ガードも使えます。",
        en: "With `mode: 'server'`, pages render per request, and you handle form posts and the request.",
      })}
      path="/:locale/framework/server"
    >
      <LearnSection id="actions" title={serverActions}>
        <CodeCard
          code={ACTION}
          lang="ts"
          marks={[1, 8]}
          title="src/lib/talk-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "`'use server'`で始まるモジュールの関数は、Server Actionになります。このモジュールは、`src/lib/`に置きます。",
              en: "Each function of a module that starts with `'use server'` is a Server Action. Keep such a module in `src/lib/`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`redirect()`は、その行で処理を終えて別のページへ移ります。例では、`/talks/:id`のページへ移ります。',
              en: '`redirect()` ends the action there and moves to another page, here the page of `/talks/:id`.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={FORM}
          lang="tsx"
          marks={[5]}
          title="src/routes/talks/new/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページでは、Server Actionをフォームの`action`に渡します。JavaScriptが動く前でも、フォームは普通のHTMLのフォームとして送信され、ページが再レンダーされます。',
              en: 'The page passes the Server Action to a form’s `action`. Before JavaScript runs, the form posts as a plain HTML form, and the page renders again.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '本文が1MiBを超えるPOSTは、Server Actionが動く前に413になります。ファイルを受け取るフォームでは、`framework({ actionBodyLimit })`にバイト数を渡して上限を上げます。',
              en: 'A POST whose body is over 1 MiB gets 413 before the Server Action runs. For a form that takes files, raise the limit by passing a number of bytes to `framework({ actionBodyLimit })`.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: '`Origin`がリクエストのURLのホストと合わないPOSTは、ガードやServer Actionが動く前に403になります。間にプロキシを挟むときは、ユーザーが開いたホスト名をサーバーへ渡します。',
                en: 'A POST whose `Origin` is not the request URL’s host gets 403 before a guard or a Server Action runs. A proxy in front has to pass the public host.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection id="guard" title={guards}>
        <CodeCard
          code={GUARD}
          lang="ts"
          marks={[5, 6]}
          title="src/routes/members/guard.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`guard.ts`は、そのディレクトリから下のURLへのリクエストで動きます。ページと`route.ts`、Server Actionより先です。',
              en: '`guard.ts` runs on a request to any URL in or below its directory, before the page, the `route.ts` or the Server Action.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Response`を返すか、`redirect()`か`notFound()`を呼ぶと、そこでリクエストを終えます。何も返さなければ、そのまま通します。',
              en: 'Returning a `Response`, or calling `redirect()` or `notFound()`, ends the request there. Returning nothing lets it through.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '例のガードは、`session`のCookieが無いリクエストに401を返します。画面遷移でページのデータを読むときも、同じように動きます。',
              en: 'This guard answers 401 to a request without a `session` cookie. It runs the same when a client navigation loads the page.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="cookies" title={cookiesAndHeaders}>
        <CodeCard
          code={COOKIES}
          lang="ts"
          marks={[6, 7]}
          title="src/lib/theme-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`cookies().set`は、応答に`Set-Cookie`を書きます。例では、選んだテーマを1年間保存します。',
              en: '`cookies().set` writes a `Set-Cookie` into the answer. Here it keeps the chosen theme for a year.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'デフォルトでは`HttpOnly`と`Secure`、`SameSite=Lax`が付きます。`http`の`localhost`では、`Secure`を付けません。',
              en: 'A cookie defaults to `HttpOnly`, `Secure` and `SameSite=Lax`. Over plain `http` to `localhost`, it is not `Secure`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieを書けるのは、ガードと`route.ts`、Server Actionだけです。リクエストのCookieとヘッダーは、ページでも`cookies().get`と`requestHeaders()`で読めます。',
              en: 'Only a guard, a `route.ts` and a Server Action write. A page reads the request with `cookies().get` and `requestHeaders()`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="after" title={workAfterTheAnswer}>
        <CodeCard
          code={AFTER}
          lang="ts"
          marks={[6]}
          title="src/routes/events/route.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`waitUntil()`に渡したPromiseが終わるまで、応答を送った後もホストが動き続けます。',
              en: '`waitUntil()` keeps the host running after the answer is sent, until the promise settles.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`waitUntil()`は処理を始めません。`recordEvent(event)`を呼んだ時点で、処理は始まっています。',
              en: '`waitUntil()` starts nothing: the work began when `recordEvent(event)` was called.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`node dist/server.js`は、止まる前にそのPromiseを待ちます。Vercelでは、`@vercel/functions`が要ります。',
              en: '`node dist/server.js` waits for it before it stops. On Vercel, it needs `@vercel/functions` installed.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="cached" title={valuesKeptBetweenRequests}>
        <CodeCard
          code={CACHED}
          lang="ts"
          marks={[3]}
          title="src/lib/products.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`cached()`で包んだ関数は、同じ引数で呼ばれると、前に読み込んだ値を`maxAge`秒が過ぎるまで返します。',
              en: 'A function wrapped in `cached()` answers the same arguments with the value it loaded before, until `maxAge` seconds pass.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={FORGET}
          lang="ts"
          marks={[7]}
          title="src/lib/product-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '値を書き換えた後は、同じ引数で`forget()`を呼びます。Server Actionの後に再レンダーされるページには、新しい値が出ます。',
              en: 'After writing, call `forget()` with the same arguments. The page a Server Action renders again shows the new value.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値は、すべての訪問者で共有します。そのため、包んだ関数の中で`cookies()`や現在のロケールを読むと、エラーになります。訪問者ごとに変わる値は、引数で渡します。',
              en: 'Every visitor gets the same value, so reading `cookies()` or the current locale inside the function throws. Pass what differs between visitors as an argument.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値を持つのは、サーバーのプロセスごとのメモリです。サーバーが複数台あると、`forget()`はほかの台に届かず、ほかの台は`maxAge`秒が過ぎるまで古い値を返すことがあります。',
              en: 'The values are in each server process’s memory. With several instances, `forget()` does not reach the others, which may answer the old value until `maxAge` seconds pass.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="search" title={pagesThatReadTheQuery}>
        <CodeCard
          code={SEARCH}
          lang="tsx"
          marks={[3, 6]}
          title="src/routes/products/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページで`search`をexportすると、URLのクエリが宣言どおりの型で`search`のpropに入ります。',
              en: 'When a page exports `search`, the URL’s query arrives in its `search` prop, typed as declared.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`search`には、',
              en: 'Export a state defined with ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/state">
            <InlineCode>@k8ordo/state</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'で定義したstateを、定義のままexportします。',
              en: ' as `search`, the definition itself.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'クエリだけが変わる画面遷移でも、ページが再レンダーされます。',
              en: 'The page renders again on a navigation that changes only the query.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
