import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { codeLines } from '../../../components/code-tokens';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { FormDemo } from '../../../demos/form/form-demo';
import { talkForm } from '../../../demos/form/forms';

const BUILD = `const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 20 }),
    email: field.email({ required: true }),
  },
});

function TalkForm({ prepared }: Props) {
  const form = useForm(prepared);
  const { title, email } = form.fields;
  return (
    <form {...form.props}>
      <input {...title.props} />
      {title.error && <p>{title.error}</p>}
      <input {...email.props} />
      {email.error && <p>{email.error}</p>}
      <button>Send</button>
    </form>
  );
}

<TalkForm prepared={prepareForm(talkForm)} />`;

const SERVER = `async function submitTalk(previous: FormState, formData: FormData) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;
  await saveTalk(parsed.data);
  return parsed.state;
}`;

export default async function FormPage() {
  const code = await codeLines(
    'const form = useForm(prepared);\n<input {...form.fields.title.props} />',
  );
  return (
    <PackageLanding
      demo={<FormDemo code={code} prepared={prepareForm(talkForm)} />}
      install="pnpm add @k8ordo/form @k8ordo/field"
      name="@k8ordo/form"
      start="/:locale/form/get-started"
      tagline={text({
        ja: '必須や文字数のような入力のルールを1か所に書き、ブラウザとサーバーの両方で確かめるReactのフォームを作れます。',
        en: 'Write input rules such as required and length in one place, and build React forms that check them in both the browser and the server.',
      })}
    >
      <LandingSection
        body={text({
          ja: '`defineForm`でフィールドと制約を定義し、`useForm`でフォームに付けます。',
          en: '`defineForm` declares the fields and their constraints, and `useForm` puts them on the form.',
        })}
        title={text({
          ja: 'フォームの作り方',
          en: 'Building a form',
        })}
      >
        <CodeCard
          code={BUILD}
          lang="tsx"
          notes={{
            useForm: text({
              ja: 'ブラウザで送る前に確かめ、エラーを出す',
              en: 'Checks in the browser before sending, and shows the errors',
            }),
            input: text({
              ja: '定義から作ったname、required、maxLengthが入っている',
              en: 'Holds the name, required and maxLength the definition made',
            }),
            prepareForm: text({
              ja: 'サーバーで、定義からフィールドの属性と文言を作る',
              en: 'Makes the fields’ attributes and words from the definition, on the server',
            }),
          }}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '送られた値は、`parseForm`が同じ定義で確かめます。`useActionState`でフォームにつなぐと、サーバーのエラーも同じフィールドの下に出ます。',
          en: '`parseForm` checks what was sent against the same definition. Wired to the form with `useActionState`, the server’s errors show under the same fields.',
        })}
        title={text({
          ja: 'サーバーでの確認',
          en: 'Checking on the server',
        })}
      >
        <CodeCard code={SERVER} lang="ts" />
      </LandingSection>
    </PackageLanding>
  );
}
