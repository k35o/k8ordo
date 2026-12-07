import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const ACTIONS = `'use server';

import { saveTalk } from './talks.server';

export type TalkState = { error?: string };

export async function createTalk(
  _previous: TalkState,
  formData: FormData,
): Promise<TalkState> {
  const title = formData.get('title');
  if (typeof title !== 'string' || title === '') {
    return { error: 'Enter a title' };
  }
  await saveTalk(title);
  return {};
}`;

const TALK_FORM = `'use client';

import { useActionState } from 'react';

import { createTalk } from '../lib/actions';

export function TalkForm() {
  const [state, formAction, pending] = useActionState(createTalk, {});
  return (
    <form action={formAction}>
      <input aria-label="Title" name="title" />
      <button disabled={pending} type="submit">
        Add
      </button>
      {state.error !== undefined && (
        <p role="alert">{state.error}</p>
      )}
    </form>
  );
}`;

const ADD_TALK = `'use server';

import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

import { saveTalk } from './talks.server';

export async function addTalk(formData: FormData): Promise<void> {
  const title = formData.get('title');
  if (typeof title === 'string' && title !== '') {
    await saveTalk(title);
  }
  redirect(href('/talks'));
}`;

const NEW_TALK = `import { addTalk } from '../../../lib/add-talk';

export default function NewTalkPage() {
  return (
    <form action={addTalk}>
      <input aria-label="Title" name="title" />
      <button type="submit">Add</button>
    </form>
  );
}`;

const WITH_FORM = `'use server';

import { parseForm } from '@k8ordo/form/server';
import type { FormState } from '@k8ordo/form';

import { talkForm } from './talk-form';
import { insertTalk } from './talks.server';

export async function createTalk(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await insertTalk(parsed.data);
  return {};
}`;

export default function FrameworkActionsPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'serverモードだけで使えます。フォームの送信をServer Actionでサーバーに渡して処理し、必要なら`redirect()`で別のページへ移します。',
        en: 'Server mode only. Hand a form submission to a Server Action to handle it on the server and, if needed, move to another page with `redirect()`.',
      })}
      path="/:locale/framework/actions"
    >
      <DocSection
        id="declare"
        title={text({ ja: 'アクションの定義', en: 'Defining an action' })}
      >
        <CodeBlock
          code={ACTIONS}
          lang="ts"
          marks={{
            1: 'highlight',
            7: 'highlight',
            8: 'highlight',
            9: 'highlight',
          }}
          title="src/lib/actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "先頭に`'use server'`を書いたモジュールのexportは、すべてServer Actionになります。どれも`async`関数にします。",
              en: "Every export of a module that starts with `'use server'` is a Server Action. Each one is an `async` function.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useActionState`に渡すアクションは、前回の結果と`FormData`を受け取り、次の結果を返します。',
              en: 'An action passed to `useActionState` receives the previous result and the `FormData`, and returns the next result.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={TALK_FORM}
          lang="tsx"
          marks={{ 8: 'highlight', 10: 'highlight' }}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Client Componentでは、アクションを`useActionState`に渡します。返ってくる`formAction`をフォームの`action`に渡すと、送信でアクションが呼ばれます。`pending`は送信の途中だけ`true`になります。',
              en: 'A Client Component hands the action to `useActionState`. Pass the `formAction` it returns to the form’s `action`, and submitting calls the action. `pending` is `true` only while a submission is under way.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="round-trip"
        title={text({ ja: '呼び出しの往復', en: 'Round trip' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'アクションを呼ぶと、サーバーは今のページを描き直し、アクションの戻り値と一緒に返します。呼び出した側が戻り値を受け取った時点で、画面も新しくなっています。往復は1回です。',
              en: 'Calling an action has the server render the current page again and send it back with the return value. By the time the caller has the value, the screen is up to date. That is a single round trip.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="no-js"
        title={text({ ja: '読み込み前の送信', en: 'Before JavaScript loads' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'Reactは、どのアクションを呼ぶかを示す隠し入力欄をHTMLに描きます。JavaScriptの読み込み前に送信すると、普通のフォームの送信になります。サーバーはアクションを実行し、同じページを描き直したHTMLを返します。',
              en: 'React renders hidden fields that identify the action into the HTML. A form submitted before JavaScript loads posts as an ordinary form. The server runs the action and returns the same page, rendered again.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useActionState`は、この送信のあとの描画でもアクションの結果を返します。同じコンポーネントが、JavaScriptの読み込み前と後のどちらでも動きます。',
              en: '`useActionState` returns the action’s result in the render after that submission too. The same component works before and after JavaScript loads.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="directives"
        title={text({
          ja: "`'use server'`と`server-only`",
          en: "`'use server'` and `server-only`",
        })}
      >
        <p>
          <Rich>
            {text({
              ja: "`'use server'`は、ブラウザから呼んでよい関数に付けます。`server-only`は、ブラウザに渡してはいけないモジュールに付けます。アクションのモジュールに要るのは`'use server'`だけです。",
              en: "`'use server'` goes on a function the browser may call. `server-only` goes on a module the browser must never receive. An actions module needs only `'use server'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '秘密の値やデータベースのクライアントは`*.server.ts`に置き、アクションからimportします。ブラウザが受け取るのはアクションの参照だけなので、アクションから`*.server.ts`をimportしても`server-only`のエラーになりません。',
              en: 'Keep secrets and database clients in a `*.server.ts` and import it from the action. The browser receives only a reference to the action, so importing a `*.server.ts` from it does not trip `server-only`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'アクションのモジュールはブラウザからimportされるので、`*.server.ts`とは名付けません。`server-only`の詳しい使い方は',
              en: 'An actions module is imported from the browser, so it is not named `*.server.ts`. For more on `server-only`, see ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/boundaries" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="redirect"
        title={text({
          ja: '`redirect()`による遷移',
          en: 'Redirecting with `redirect()`',
        })}
      >
        <CodeBlock
          callouts={{
            13: text({
              ja: '`href()`で作ると、Viteの`base`の下で配信するときも`base`が付く',
              en: 'Built with `href()`, so it carries Vite’s `base` when the app is served under one',
            }),
          }}
          code={ADD_TALK}
          lang="ts"
          marks={{ 13: 'highlight' }}
          title="src/lib/add-talk.ts"
        />
        <CodeBlock
          code={NEW_TALK}
          lang="tsx"
          marks={{ 5: 'highlight' }}
          title="src/routes/talks/new/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '送信のあとに別のページへ移すときは、`@k8ordo/framework/server`の`redirect()`でアクションを終えます。Server Componentが`<form action>`にアクションを直接渡せば、Client Componentは要りません。',
              en: 'To move to another page once the submission is done, end the action with `redirect()` from `@k8ordo/framework/server`. A Server Component can hand the action straight to `<form action>`, with no Client Component.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`redirect()`は値を返さず、例外でアクションを終えます。その後の行は実行されません。`try`の中で呼ぶと`catch`が受け取ってしまうので、`try`の外で呼んでください。',
                en: '`redirect()` does not return; it leaves the action as an exception, and the lines after it never run. Inside a `try`, the `catch` would receive it, so call it outside.',
              })}
            </Rich>
          </p>
        </Pitfall>
        <p>
          <Rich>
            {text({
              ja: 'JavaScriptの読み込み前に送られたフォームには、サーバーが`303`と`Location`ヘッダーを返します。ブラウザは行き先をGETで読み込みます。クライアントのランタイムからの呼び出しには行き先を含むペイロードを返し、ルーターがそこへ遷移します。',
              en: 'A form submitted before JavaScript loaded is answered with a `303` and a `Location` header, and the browser loads the target with a GET. A call from the client runtime gets a payload that carries the target, and the router navigates there.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`redirect()`は渡したURLに`base`を付けません。`guard.ts`と`route.ts`でも同じように使え、そこでは`303`で応答します。ページの描画中に呼ぶとエラーになります。ページのURLを変えたときは`redirect.ts`を置きます。書き方は',
              en: '`redirect()` does not add `base` to the URL it is given. A `guard.ts` and a `route.ts` use it the same way, answering with a `303`. Called while a page renders, it fails; when a page’s URL changes, add a `redirect.ts`; see ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/errors" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="context"
        title={text({ ja: 'アクションのリクエスト', en: 'Action requests' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'アクションの呼び出しは、画面に出ているページのURLへ送られます。そのリクエストでも、ページとその上のレイアウトの`params`がパラメータを読みます。',
              en: 'An action call is posted to the URL of the page on screen. The `params` declarations along the page’s stack, its layouts’ and its own, read the params for that request too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'たとえば`/ja/talks/new`から送られたアクションでは、`@k8ordo/i18n`のロケールが`ja`になります。`@k8ordo/form`の`parseForm`が返すエラーの文言も、ページと同じ言語になります。',
              en: 'An action posted from `/ja/talks/new` runs with `@k8ordo/i18n`’s locale set to `ja`. The words `parseForm` from `@k8ordo/form` reports are in the page’s language too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'アクションの中では、`guard.ts`と同じく`cookies()`、`responseHeaders()`と`requestHeaders()`が使えます。使い方は',
              en: 'As in a `guard.ts`, `cookies()`, `responseHeaders()` and `requestHeaders()` work inside an action. See ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/request" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="origin"
        title={text({
          ja: '別のサイトからの送信',
          en: 'Posts from another site',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'Server Actionは、`POST`を送れる場所ならどこからでも呼べます。そのためサーバーは、ページのURLへ送られた`POST`の`Origin`ヘッダーを確かめます。`route.ts`への`POST`は確かめません。`Origin`のホストがリクエスト先のホストと一致しない`POST`と、`Origin`の無い`POST`は、アクションを実行する前に`403`を返します。',
              en: 'A Server Action can be called from anywhere that can send a `POST`. So a `POST` to a page’s URL is accepted only when the host in its `Origin` header matches the host it was sent to (a `route.ts` is not checked). A `POST` with another host, or with no `Origin`, gets a `403` before any action runs.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'プロキシの後ろで動かすときの注意は',
              en: 'For running behind a proxy, see ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="form"
        title={text({
          ja: '`@k8ordo/form`との組み合わせ',
          en: 'With `@k8ordo/form`',
        })}
      >
        <CodeBlock
          code={WITH_FORM}
          lang="ts"
          marks={{ 13: 'highlight', 14: 'highlight' }}
          title="src/lib/actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/form`を使うと、入力欄の制約とエラーの文言、サーバーでの検証を`defineForm`の定義1つから作れます。アクションでは`parseForm`で検証し、通らなかったときは`parsed.state`を返します。',
              en: 'With `@k8ordo/form`, the fields’ constraints, the error messages and the server-side validation all come from one `defineForm` definition. The action validates with `parseForm` and returns `parsed.state` when validation fails.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'フォームの側の書き方は',
              en: 'The form side is covered in ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/form/get-started">
            @k8ordo/form
          </LocaleAnchor>
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
