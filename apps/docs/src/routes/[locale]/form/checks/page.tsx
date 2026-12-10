import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { ReferenceAnchor } from '../../../../components/reference-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const RULES = `export const signupForm = defineForm({
  fields: {
    username: field.string({ required: true }),
    password: field.password({ required: true, minLength: 12 }),
    confirm: field.password({ required: true }),
    plan: field.enum(['free', 'team'], { required: true }),
    company: field.string(),
  },
  rules: [
    sameAs('confirm', 'password', 'Enter the same password'),
    requiredWhen('company', 'plan', 'team', 'Enter your company'),
  ],
});`;

const CHECK = `export async function checkUsername(value: string) {
  const url = \`/api/usernames/\${encodeURIComponent(value)}\`;
  const response = await fetch(url);
  const { taken } = await response.json();
  return taken ? 'This username is taken' : undefined;
}`;

const CHECK_VIEW = `const form = useForm(prepared, {
  state,
  checks: { username: checkUsername },
});
const { username } = form.fields;

return (
  <form {...form.props} action={action}>
    <input {...username.props} />
    {username.isChecking && <p>Checking…</p>}
    {username.error && <p>{username.error}</p>}
  </form>
);`;

export default function FormChecksPage() {
  const rulesTitle = text({ ja: 'ルール', en: 'Rules' });
  const serverChecks = text({
    ja: 'サーバーへの確認',
    en: 'Server checks',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '2つのフィールドを比べるルールと、サーバーに聞く確認を足します。',
        en: 'Add rules that compare two fields, and checks that ask the server.',
      })}
      path="/:locale/form/checks"
    >
      <LearnSection id="rules" title={rulesTitle}>
        <CodeCard
          code={RULES}
          lang="ts"
          marks={[10, 11]}
          title="src/lib/signup-form.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`rules`には、2つのフィールドにまたがるルールを書きます。`sameAs`は`confirm`が`password`と同じ値かを、`requiredWhen`は`plan`が`team`のときに`company`が入力されているかを確かめます。',
              en: '`rules` holds rules across two fields. `sameAs` checks that `confirm` matches `password`, and `requiredWhen` that `company` is filled in while `plan` is `team`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーは最初の引数のフィールドに出ます。この例では`confirm`と`company`です。',
              en: 'The error shows on the field in the first argument: `confirm` and `company` here.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでは、入力するたびとフォーカスが外れたときと送信するときに、ルールを確かめます。Server Actionで送信された値を読む',
              en: 'The browser checks the rules on every input, when a field loses focus, and on submit. ',
            })}
          </Rich>
          <ReferenceAnchor
            path="/:locale/form/reference/:topic"
            topic="parse-form"
          >
            <InlineCode>parseForm</InlineCode>
          </ReferenceAnchor>
          <Rich>
            {text({
              ja: 'も同じルールで確かめるので、JavaScriptが動かないときもサーバーで同じエラーになります。',
              en: ', which reads the submission in the Server Action, checks the same rules, so without JavaScript the server finds the same errors.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="server" title={serverChecks}>
        <CodeCard code={CHECK} lang="ts" title="src/lib/check-username.ts" />
        <p>
          <Rich>
            {text({
              ja: 'ユーザー名がもう使われているかは、サーバーに聞かないと分かりません。`checkUsername`は値をサーバーに問い合わせ、使われていればエラーの文言を、空いていれば`undefined`を返します。',
              en: 'Whether a username is taken, only the server knows. `checkUsername` asks the server about the value, and returns the error words when it is taken, or `undefined` when it is free.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={CHECK_VIEW}
          lang="tsx"
          marks={[3, 10, 11]}
          title="src/components/signup-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'この関数を`useForm`の`checks`にフィールドの名前で渡すと、`username`のフィールドからフォーカスが外れたときに呼ばれます。ユーザーは、送信ボタンを押す前にそのユーザー名が使えるかどうかが分かります。',
              en: 'Pass it to `useForm`’s `checks` under the field’s name, and it runs when the `username` field loses focus, so the visitor learns whether the name is free before pressing submit.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '答えが届くまでは`isChecking`が`true`です。返した文言は`username.error`に入り、出ている間は送信が止まります。',
              en: '`isChecking` is `true` until the answer arrives. The words it returns go into `username.error`, and while they show, a submit is stopped.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ただ、JavaScriptが動かないときは呼ばれず、確かめた後に別のユーザーが同じ名前を取ることもあります。それに備えてServer Actionで保存する前にもう一度確かめ、エラーを返します。返し方は、',
              en: 'Without JavaScript it never runs, though, and someone else may take the name after the check. To cover both, check again in the Server Action before saving, and return the error, as ',
            })}
          </Rich>
          <PageLink path="/:locale/form/errors" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: ' shows.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
