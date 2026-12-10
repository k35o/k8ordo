import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { ReferenceAnchor } from '../../../../components/reference-anchor';
import { Rich } from '../../../../components/rich';

const FIELD = `title: field.string({
  required: true,
  messages: { valueMissing: 'Give the talk a title' },
}),`;

const SERVER = `const parsed = parseForm(talkForm, formData);
if (!parsed.success) return parsed.state;
if (await titleTaken(parsed.data.title)) {
  return {
    ...parsed.state,
    errors: { title: 'A talk with this title exists' },
  };
}`;

const FORM_ERROR_ACTION = `return { ...parsed.state, formError: 'Saving failed. Try again.' };`;

const FORM_ERROR_VIEW = `const form = useForm(prepared, { state });

return (
  <form {...form.props} action={action}>
    <p {...form.formError.props}>{form.formError.message}</p>
  </form>
);`;

const SUCCESS = `type TalkState = FormState & { saved?: true };

export async function submitTalk(
  _previous: TalkState,
  formData: FormData,
): Promise<TalkState> {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await saveTalk(parsed.data);
  return { saved: true };
}`;

const SUCCESS_VIEW = `const [state, action] = useActionState(submitTalk, {});
const form = useForm(prepared, { state });

return (
  <form {...form.props} action={action}>
    {state.saved && <p>Saved.</p>}
  </form>
);`;

export default function FormErrorsPage() {
  const fieldErrorWords = text({
    ja: 'フィールドのエラーの文言',
    en: 'Words for a field’s errors',
  });
  const serverErrors = text({
    ja: 'サーバーで見つけたエラー',
    en: 'Errors found on the server',
  });
  const tellingSuccess = text({ ja: '成功の表示', en: 'Telling success' });
  return (
    <LearnPage
      introduction={text({
        ja: 'フィールドごとのエラーの文言を決め、サーバーで見つけたエラーと送信の成功を表示します。',
        en: 'Set the words for each field’s errors, and show errors found on the server and a successful submit.',
      })}
      path="/:locale/form/errors"
    >
      <LearnSection id="field" title={fieldErrorWords}>
        <CodeCard code={FIELD} lang="ts" marks={[3]} />
        <p>
          <Rich>
            {text({
              ja: 'フィールドの`messages`には、`valueMissing`のような制約の名前ごとに文言を書きます。書かなかった名前には、組み込みの文言を使います。',
              en: 'A field’s `messages` hold words per constraint name, such as `valueMissing`. A name left out uses the built-in words. ',
            })}
          </Rich>
          <ReferenceAnchor
            hash="built-in-words"
            path="/:locale/form/reference/:topic"
            topic="messages"
          >
            {text({
              ja: '名前と組み込みの文言の一覧はリファレンスにあります。',
              en: 'The names and the built-in words are listed in the reference.',
            })}
          </ReferenceAnchor>
        </p>
      </LearnSection>
      <LearnSection id="server" title={serverErrors}>
        <CodeCard
          code={SERVER}
          lang="ts"
          marks={[6]}
          title="src/lib/talk-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'タイトルの重複はサーバーでしか確かめられないので、`errors`にフィールドの名前をキーにして入れて返します。',
              en: 'Whether a title is taken can only be checked on the server, so return it in `errors`, keyed by the field’s name.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`parsed.state`を展開して返すと、入力した値がフォームに残ります。返したエラーはフィールドの`error`に入り、ページで最初のエラーへフォーカスが移ります。',
              en: 'Spreading `parsed.state` keeps what was typed in the form. The error you return shows in the field’s `error`, and focus moves to the first error on the page.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={FORM_ERROR_ACTION}
          lang="ts"
          title="src/lib/talk-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '保存の失敗のように、どのフィールドにも属さないエラーは`formError`に入れて返します。返すのは文言の文字列だけです。',
              en: 'An error that belongs to no field, such as a failed save, goes into `formError`. You return only its words, as a string.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={FORM_ERROR_VIEW}
          lang="tsx"
          marks={[5]}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`form.formError`の`message`は返した文字列で、`props`は`useForm`が足します。`props`を展開した要素には、エラーが返ったときにフォーカスが移ります。',
              en: '`form.formError.message` is the string you returned, and `useForm` adds the `props`. Spread them onto the element that shows it, and focus moves there when the error comes back.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="success" title={tellingSuccess}>
        <CodeCard
          code={SUCCESS}
          lang="ts"
          marks={[1, 10]}
          title="src/lib/talk-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`FormState`には、成功を表すプロパティがありません。`FormState`に`saved`を足した型を作り、成功したときは`saved`を返します。',
              en: '`FormState` has no success flag. Extend its type and return one, such as `saved`.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={SUCCESS_VIEW}
          lang="tsx"
          marks={[6]}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useActionState`が返す`state`に`saved`が入るので、それを見て成功の文言を表示します。',
              en: 'The `state` from `useActionState` carries `saved`, so draw the success words from it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'JavaScriptが動く前に送ったときも、サーバーがこの`state`でレンダーしたページを返すので、成功の文言が表示されます。',
              en: 'Submitted before JavaScript runs, the server answers with the page drawn from this `state`, so the success words show then too.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
