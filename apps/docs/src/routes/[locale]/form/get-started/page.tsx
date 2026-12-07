import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { talkForm } from '../../../../demos/form/get-started/talk-definition';
import { TalkDemo } from '../../../../demos/form/get-started/talk-demo';

const DEFINITION = `import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 120 }),
    eventUrl: field.url({
      required: true,
      messages: { typeMismatch: 'Enter the event URL' },
    }),
    minutes: field.integer({ required: true, min: 5, max: 60 }),
  },
});`;

const PAGE = `import { prepareForm } from '@k8ordo/form/server';

import { TalkForm } from '../../../components/talk-form';
import { createTalk } from '../../../lib/actions';
import { talkForm } from '../../../lib/talk-definition';

export default function NewTalkPage() {
  return <TalkForm action={createTalk} prepared={prepareForm(talkForm)} />;
}`;

const ACTION = `'use server';

import type { FormState } from '@k8ordo/form';
import { parseForm } from '@k8ordo/form/server';
import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

import { talkForm } from './talk-definition';
import { saveTalk } from './talks.server';

export async function createTalk(
  _prev: FormState,
  formData: FormData,
) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  await saveTalk(parsed.data);
  redirect(href('/talks'));
}`;

const FORM = `'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm, FormState } from '@k8ordo/form';
import { useActionState } from 'react';

import type { talkForm } from '../lib/talk-definition';

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  prepared: PreparedForm<typeof talkForm>;
};

export function TalkForm({ action, prepared }: Props) {
  const [state, formAction] = useActionState(action, {});
  const form = useForm(prepared, { state });
  const { title, eventUrl, minutes } = form.fields;

  return (
    <form {...form.props} action={formAction}>
      <label>
        Title <input {...title.props} />
      </label>
      {title.error !== undefined && <p>{title.error}</p>}
      <label>
        Event URL <input {...eventUrl.props} />
      </label>
      {eventUrl.error !== undefined && <p>{eventUrl.error}</p>}
      <label>
        Length (minutes) <input {...minutes.props} />
      </label>
      {minutes.error !== undefined && <p>{minutes.error}</p>}
      <button type="submit">Submit</button>
    </form>
  );
}`;

export default function FormGetStartedPage() {
  // 文言はロケールに従うので、描画のたびに導く（モジュールスコープでは導かない）
  const talkFields = prepareForm(talkForm);

  return (
    <DocPage
      introduction={text({
        ja: '登壇の申し込みフォームを例に、入力欄を`defineForm`に1度だけ宣言し、入力欄の属性とサーバーでの検証をそこから作ります。',
        en: 'Build a talk submission form: declare its fields once with `defineForm`, then derive the input attributes and the server-side validation from that definition.',
      })}
      path="/:locale/form/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/form" />
        <p>
          <Rich>
            {text({
              ja: '定義を読む`prepareForm`と`parseForm`はサーバーで動き、`useForm`はClient Componentで動きます。',
              en: '`prepareForm` and `parseForm` read the definition on the server, and `useForm` runs in a Client Component.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'エラーの文言は、日本語と英語を組み込みで持っています。`@k8ordo/i18n`を使うアプリでは今のロケールの文言を、使わないアプリでは英語の文言を表示します。',
                en: 'The error messages are built in, in Japanese and English. An application on `@k8ordo/i18n` shows them in the current locale, and one without it shows the English ones.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="schema"
        title={text({ ja: 'フォームの定義', en: 'Defining the form' })}
      >
        <CodeBlock
          code={DEFINITION}
          lang="ts"
          marks={{ 8: 'highlight', 10: 'highlight' }}
          title="src/lib/talk-definition.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '入力欄ごとに、種類と制約を`field`で宣言します。その宣言を`defineForm`の`fields`にまとめたものが、フォームの定義です。',
              en: 'Declare each field’s kind and constraints with `field`, and gather the declarations in `defineForm`’s `fields`. The result is the form’s definition.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'フォームは数値も文字列として送ります。`field.integer()`は送られた文字列を整数として読むので、変換を書く必要はありません。',
              en: 'A form submits numbers as strings too. `field.integer()` reads the submitted string as a whole number, so there is no conversion to write.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーの文言は、拒む理由ごとに組み込みのものを使います。変えたいものだけを欄の`messages`に書きます。`typeMismatch`は、URLの形をしていない値を拒むときの文言です。',
              en: 'Each refusal uses the built-in message. Write `messages` on a field only for the ones to change: `typeMismatch` is the message for a value that is not a URL.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="derive"
        title={text({ ja: '入力欄の属性', en: 'Input attributes' })}
      >
        <CodeBlock
          callouts={{
            8: text({
              ja: 'リクエストごとに描画の中で作る',
              en: 'Built in the render, per request',
            }),
          }}
          code={PAGE}
          lang="tsx"
          marks={{ 8: 'highlight' }}
          title="src/routes/talks/new/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server Componentの描画の中で、`prepareForm`に定義を渡します。入力欄に付ける`required`や`maxlength`などの属性と、エラーの文言が作られます。',
              en: 'Hand the definition to `prepareForm` in a Server Component’s render. It builds the attributes for each input, such as `required` and `maxlength`, along with the error messages.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '戻り値はJSONなので、propsとしてClient Componentに渡せます。文言はその時点のロケールで文字列になります。',
              en: 'The result is plain JSON, so it can go to a Client Component as props. The messages are turned into strings in the locale of that render.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="action"
        title={text({ ja: '送信の検証', en: 'Validating the submission' })}
      >
        <CodeBlock
          code={ACTION}
          lang="ts"
          marks={{ 15: 'highlight', 16: 'highlight', 19: 'highlight' }}
          title="src/lib/actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '送信はServer Actionで受け取り、`parseForm`に同じ定義と`formData`を渡します。',
              en: 'A Server Action receives the submission and hands the same definition and the `formData` to `parseForm`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '検証に通ると、`parsed.data`に型の付いた値が入ります。通らないときは`parsed.state`を返します。エラーと入力した値がフォームに戻り、最初にエラーになった入力欄にフォーカスが移ります。',
              en: 'When it passes, `parsed.data` holds the typed values. When it fails, return `parsed.state`. The errors and the values the user entered go back to the form, and focus moves to the first field with an error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '保存のあとの移動は`@k8ordo/framework/server`の`redirect()`で行います。詳しくは',
              en: 'After saving, move on with `redirect()` from `@k8ordo/framework/server`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/actions" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="form"
        title={text({ ja: 'フォームの描画', en: 'Rendering the form' })}
      >
        <CodeBlock
          callouts={{
            11: text({
              ja: '定義の型から、`form.fields`の形と入力欄の型が決まる',
              en: 'The shape of `form.fields` and the input types follow the definition’s type',
            }),
            16: text({
              ja: '入力欄の属性と、Server Actionが返したstate',
              en: 'The derived fields and the state the Server Action returned',
            }),
            20: text({
              ja: '`<form>`にだけ展開する',
              en: 'Spread onto the `<form>` only',
            }),
          }}
          code={FORM}
          lang="tsx"
          marks={{
            11: 'highlight',
            15: 'highlight',
            16: 'highlight',
            20: 'highlight',
            22: 'highlight',
            24: 'highlight',
          }}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'propsの型は`PreparedForm<typeof talkForm>`と書きます。`prepareForm(talkForm)`が返す型と同じなので、`form.fields`の形も、各欄の`props`の型も、定義から決まります。定義は`import type`で読むので、定義のモジュールはバンドルに入りません。',
              en: 'Type the prop as `PreparedForm<typeof talkForm>`. It is the type `prepareForm(talkForm)` returns, so the shape of `form.fields` and each field’s `props` type follow the definition. The definition is read with `import type`, so its module stays out of the bundle.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useActionState`にServer Actionを渡します。propsの`prepared`と、返ってくる`state`を`useForm`に渡します。各欄は`form.fields`から取り出します。',
              en: 'Pass the Server Action to `useActionState`. Then pass the `prepared` prop and the `state` it returns to `useForm`, and take each field from `form.fields`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`form.props`は`<form>`に、各欄の`props`は対応する入力欄に展開します。エラーは`error`に入るので、入力欄のすぐ近くに表示します。',
              en: 'Spread `form.props` onto the `<form>`, and each field’s `props` onto its control. The error is in `error`; show it right next to the control.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '入力した値はReactのstateで管理しないので、キーを押すたびに再描画されることはありません。入力欄を1つずつ登録する手順もありません。',
              en: 'The typed values are not kept in React state, so typing never re-renders the form. There is no per-field registration either.',
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: 'ここまでで作ったフォームです。送信先が無いので、送信できる値になった時点で止まります。',
          en: 'The form built above. With nowhere to send it, it stops once the values are valid.',
        })}
        id="try"
        steps={[
          text({
            ja: '何も入力せずに「申し込む」を押します。最初の欄にフォーカスが移り、エラーが表示されます。',
            en: 'Press “Submit” with nothing filled in. Focus moves to the first field, and each field’s error appears.',
          }),
          text({
            ja: '「イベントのURL」に`example`と入力して欄から離れます。「イベントのURLを入力してください」と表示されます。',
            en: 'Type `example` into “Event URL” and leave the field. “Enter the event URL” appears.',
          }),
          text({
            ja: '「長さ（分）」に`90`と入力して欄から離れます。「60分以下にしてください」と表示されます。',
            en: 'Type `90` into “Length (minutes)” and leave the field. “Make it 60 minutes or less” appears.',
          }),
        ]}
        title={text({ ja: '申し込みのデモ', en: 'Talk form demo' })}
      >
        <TalkDemo fields={talkFields} />
      </Playground>
    </DocPage>
  );
}
