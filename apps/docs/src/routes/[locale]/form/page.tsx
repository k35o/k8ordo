import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';
import { Playground } from '../../../components/playground';
import { searchForm } from '../../../demos/form/demo-state';
import { FormDemo } from '../../../demos/form/form-demo';

import styles from '../../../styles/pages/form.module.css';

const HERO_DEFINITION = `export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 120 }),
  },
});`;

const HERO_FORM = `const { title } = form.fields;

<input {...title.props} />`;

const HERO_HTML = `<input name="title" required maxlength="120">`;

const CLAIM_DEFINITION = `export default function NewTalkPage() {
  const { title } = prepareForm(talkForm).fields;

  title.props;
  // { name: 'title', required: true, maxLength: 120 }

  title.messages.tooLong;
  // 'Use 120 characters or fewer.'
  …
}`;

const CLAIM_SERVER = `export async function createTalk(
  _prev: FormState,
  formData: FormData,
) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  await insertTalk(parsed.data);
  redirect(href('/talks'));
}`;

export default function FormPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock
              code={HERO_DEFINITION}
              lang="ts"
              title="talk-definition.ts"
            />
            <CodeBlock code={HERO_FORM} lang="tsx" title="talk-form.tsx" />
            <CodeBlock code={HERO_HTML} lang="html" title="HTML" />
          </>
        }
        directory="form"
        install="@k8ordo/form @k8ordo/field"
        name="@k8ordo/form"
        tagline={text({
          ja: '入力欄の宣言1つからHTMLの制約属性とサーバーの検証を作るReactのフォームライブラリ',
          en: 'A React form library that derives HTML constraint attributes and server-side validation from one declaration of its fields',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`prepareForm`は`defineForm`の定義から、`required`や`maxlength`といった入力欄の属性とエラーの文言を作ります。文言は日本語と英語を組み込みで持ち、今のロケールで選びます。',
            en: 'From the `defineForm` definition, `prepareForm` derives the input attributes (such as `required` and `maxlength`) and the error messages. The messages are built in, in Japanese and English, and follow the current locale.',
          }),
          text({
            ja: '`parseForm`は、送信された`FormData`を同じ定義で検証します。JSXとサーバーに制約を書き写すことはありません。',
            en: '`parseForm` checks the submitted `FormData` against the same definition. No constraint is copied into JSX or the server.',
          }),
        ]}
        title={text({
          ja: '定義に1度だけ書く制約',
          en: 'Constraints written once, in the definition',
        })}
      >
        <CodeBlock code={CLAIM_DEFINITION} lang="ts" title="page.tsx" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '制約は、サーバーが返すHTMLに属性として入っています。ページの読み込みが終わる前から、ブラウザが入力を確かめます。',
            en: 'The constraints are attributes in the server-rendered HTML, so the browser checks the input before the page finishes loading.',
          }),
          text({
            ja: '読み込みが終わると、入力欄から離れたときと送信のときに、同じ定義の文言でエラーを表示します。入力した値はReactのstateに保存しないので、キー入力のたびに再描画されることはありません。',
            en: 'Once the page has loaded, leaving a field and submitting both show the error in the definition’s words. Values are not kept in React state, so typing does not re-render on every keystroke.',
          }),
        ]}
        title={text({
          ja: 'JavaScriptの読み込み前に動く検証',
          en: 'Validation before JavaScript loads',
        })}
      >
        <Playground
          description={text({
            ja: 'page stateのurlの宣言をそのまま欄にしたGETのフォームで、送信するとこのページのURLが書き換わります。',
            en: 'A GET form whose fields are a page state’s url declaration; submitting it rewrites this page’s URL.',
          })}
          id="demo"
          steps={[
            text({
              ja: '「最小値」に`-1`と入力して入力欄から離れると、「0以上の値を入力してください」と表示されます。組み込みの文言です。',
              en: 'Type `-1` into “Minimum” and leave the field. “Enter 0 or more.” appears, in the built-in words.',
            }),
            text({
              ja: 'そのまま「絞り込む」を押すと、送信が止まり、フォーカスがその入力欄に戻ります。',
              en: 'Press “Filter” anyway. The submission stops, and focus returns to that field.',
            }),
            text({
              ja: '正しい値にして送ると、URLとその下の`state`に同じ値が表示されます。',
              en: 'Submit valid values. The URL and the `state` below it show the same values.',
            }),
          ]}
          title={text({ ja: '絞り込みフォームのデモ', en: 'Filter form demo' })}
        >
          <FormDemo fields={prepareForm(searchForm)} />
        </Playground>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '`parseForm`は、検証に失敗した理由を入力欄ごとのエラーとして返します。送信された値も一緒に返します。',
            en: '`parseForm` returns each failure keyed by its field, together with the submitted values.',
          }),
          text({
            ja: '`useForm`はエラーを該当する入力欄に表示し、最初に失敗した入力欄へフォーカスを移します。入力した値は残るので、直してすぐに送り直せます。',
            en: '`useForm` shows each error on its field and moves focus to the first field that failed. What was typed stays, ready to be fixed and sent again.',
          }),
        ]}
        title={text({
          ja: '入力欄ごとに出るサーバーのエラー',
          en: 'Server errors shown on their fields',
        })}
      >
        <CodeBlock code={CLAIM_SERVER} lang="ts" title="actions.ts" />
      </LandingClaim>
    </div>
  );
}
