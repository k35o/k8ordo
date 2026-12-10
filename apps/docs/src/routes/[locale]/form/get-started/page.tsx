import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';
import { BrowserForm } from '../../../../demos/form/form-demo';
import { talkForm } from '../../../../demos/form/forms';

const DEFINE = `import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 20 }),
    email: field.email({ required: true }),
  },
});`;

const PAGE = `import { prepareForm } from '@k8ordo/form/server';

import { TalkForm } from '../../../components/talk-form';
import { talkForm } from '../../../lib/talk-form';

export default function Page() {
  return <TalkForm prepared={prepareForm(talkForm)} />;
}`;

const CLIENT = `'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { useActionState } from 'react';

import { submitTalk } from '../lib/talk-actions';
import type { talkForm } from '../lib/talk-form';

type Props = { prepared: PreparedForm<typeof talkForm> };

export function TalkForm({ prepared }: Props) {
  const [state, action] = useActionState(submitTalk, {});
  const form = useForm(prepared, { state });
  const { title } = form.fields;
  return (
    <form {...form.props} action={action}>
      <input {...title.props} />
      {title.error && <p>{title.error}</p>}
      <button type="submit">Send</button>
    </form>
  );
}`;

const ACTION = `'use server';

import type { FormState } from '@k8ordo/form';
import { parseForm } from '@k8ordo/form/server';

import { talkForm } from './talk-form';

export async function submitTalk(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await saveTalk(parsed.data);
  return {};
}`;

export default function FormGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/form')}
      path="/:locale/form/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/form" />
        <p>
          <LocaleAnchor path="/:locale/field">
            <InlineCode>@k8ordo/field</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、フォームのフィールドを宣言するのに使います。',
              en: ' is what the form’s fields are declared with.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="define"
        title={text({
          ja: 'フォームを定義する',
          en: 'Define the form',
        })}
      >
        <CodeCard
          code={DEFINE}
          lang="ts"
          marks={[6, 7]}
          title="src/lib/talk-form.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineForm`の`fields`に、フィールドの種類と制約を宣言します。入力欄の`required`や`maxlength`は、この宣言から作られます。',
              en: 'Declare each field’s kind and constraints in `defineForm`’s `fields`. The inputs’ `required` and `maxlength` are made from this declaration.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "定義は`'use client'`の無いモジュールに置きます。Client Componentからは、型だけをimportします。",
              en: 'Put the definition in a module without a directive. A Client Component imports it as a type only.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="page"
        title={text({
          ja: 'ページで準備する',
          en: 'Prepare it in the page',
        })}
      >
        <CodeCard
          code={PAGE}
          lang="tsx"
          marks={[7]}
          title="src/routes/talks/new/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`prepareForm`は、入力欄の属性とエラーの文言を、Client Componentに渡せるデータにして返します。',
              en: '`prepareForm` returns the inputs’ attributes and the error words as data a Client Component can take.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'モジュールの一番上ではなく、レンダー中に呼びます。',
              en: 'Call it in the render, not at the top of a module. With ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/i18n">
            <InlineCode>@k8ordo/i18n</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'を入れていると、エラーの文言がページの言語になります。',
              en: ', the error words are in the page’s language.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="client"
        title={text({
          ja: 'Client Componentでレンダーする',
          en: 'Render it in a Client Component',
        })}
      >
        <CodeCard
          code={CLIENT}
          lang="tsx"
          marks={[14, 17, 18]}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useForm`には、`prepareForm`の結果とServer Actionが返した`state`を渡します。',
              en: 'Pass `useForm` what `prepareForm` returned and the `state` the Server Action returned.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`form.props`を`<form>`に、`form.fields`の各フィールドの`props`を入力欄に展開します。',
              en: 'Spread `form.props` onto `<form>`, and each field’s `props` from `form.fields` onto its input.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '制約に合わないまま送ろうとすると、送信が止まり、合わない最初のフィールドにフォーカスが移ります。エラーの文言は、フィールドごとの`error`に入ります。',
              en: 'A submit that breaks a constraint is stopped, and focus moves to the first field that breaks one. Each field’s error words are in its `error`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="action"
        title={text({
          ja: 'Server Actionで確かめる',
          en: 'Check it in the Server Action',
        })}
      >
        <CodeCard
          code={ACTION}
          lang="ts"
          marks={[12, 13, 14]}
          title="src/lib/talk-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`parseForm`は、送られた`FormData`を定義の制約で確かめ直します。合っていれば、`parsed.data`に型の付いた値が入ります。',
              en: '`parseForm` checks the submitted `FormData` against the definition’s constraints again. When it passes, `parsed.data` holds the typed values.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '合わないときは`parsed.state`を返します。`state`には、ブラウザと同じエラーの文言と、入力した値が入っています。',
              en: 'When it does not, return `parsed.state`. It holds the same error words as the browser, and what was typed.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'JavaScriptが動く前は、ブラウザが`required`などの属性で確かめます。',
              en: 'Before JavaScript runs, the browser checks the input against attributes such as `required`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '空のまま送ると、両方のフィールドにエラーが出て、タイトルのフィールドにフォーカスが移ります。',
            en: 'Send it empty, and both fields show an error and focus moves to the title.',
          }),
          text({
            ja: 'メールアドレスに`@`の無い値を入れて、Tabキーでフォーカスを移すと、エラーが出ます。',
            en: 'Type a value without an `@` in the email address and press Tab to move focus away, and an error appears.',
          }),
          text({
            ja: '両方を正しく入れて送ると、「送れる値になりました。」と出ます。',
            en: 'Fill both in correctly and send, and “Ready to send.” appears.',
          }),
        ]}
        title={text({
          ja: 'ブラウザでの確認',
          en: 'The browser’s check',
        })}
      >
        <BrowserForm prepared={prepareForm(talkForm)} />
      </TryIt>
    </LearnPage>
  );
}
