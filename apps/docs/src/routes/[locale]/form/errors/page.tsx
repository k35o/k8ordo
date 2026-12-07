import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { signupForm } from '../../../../demos/form/errors/signup-definition';
import { SignupDemo } from '../../../../demos/form/errors/signup-demo';

const FIELD = `const { title } = form.fields;

<label htmlFor="title">Title</label>
<input {...title.props} aria-describedby="title-error" id="title" />
{title.error !== undefined && <p id="title-error">{title.error}</p>}`;

const WORDING = `title: field.string({
  required: true,
  maxLength: 120,
  messages: {
    valueMissing: 'Enter a title',
    tooLong: 'Keep it to 120 characters',
  },
}),`;

const WORDING_LOCALE = `import { text } from '@k8ordo/i18n';

export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      messages: {
        valueMissing: () =>
          text({
            ja: 'タイトルを入力してください',
            en: 'Enter a title',
          }),
      },
    }),
  },
});`;

const REGISTER = `import { en, registerMessages } from '@k8ordo/form/i18n';
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});

registerMessages('en', { ...en, valueMissing: () => 'Required.' });`;

const FORM_ERROR = `<form {...form.props} action={formAction}>
  {form.formError.message !== undefined && (
    <p {...form.formError.props}>{form.formError.message}</p>
  )}
  {/* fields */}
</form>`;

const SERVER = `export async function createTalk(
  _prev: FormState,
  formData: FormData,
) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  if (await titleExists(parsed.data.title)) {
    return {
      ...parsed.state,
      errors: { title: 'A talk with this title already exists' },
    };
  }

  await saveTalk(parsed.data);
  redirect(href('/talks'));
}`;

export default function FormErrorsPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  // 文言はロケールに従うので、描画のたびに導く
  const signupFields = prepareForm(signupForm);

  return (
    <DocPage
      introduction={text({
        ja: 'ブラウザの検証で見つかったエラーも、サーバーが返したエラーも、同じ欄の`error`で読みます。エラーをどこに表示するかと、送信に失敗したときにフォーカスがどこへ移るかが分かります。',
        en: 'Errors from browser validation and from the server both show up in the field’s `error`. Learn where to show them and where focus goes when a submission fails.',
      })}
      path="/:locale/form/errors"
    >
      <DocSection
        id="field"
        title={text({ ja: '入力欄のエラー', en: 'Field errors' })}
      >
        <CodeBlock
          callouts={{
            5: text({
              ja: '`error`があるときだけ表示する',
              en: 'Rendered only while `error` is set',
            }),
          }}
          code={FIELD}
          lang="tsx"
          marks={{ 5: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: '`form.fields`の各欄の`error`には、その欄のエラーの文言が入ります。`invalid`は、エラーがあるかどうかです。',
              en: 'Each field’s `error` in `form.fields` holds its message. `invalid` is whether there is one.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーが出るのは、入力欄から離れたときと送信したときです。入力中に新しいエラーは出ません。表示中のエラーは、正しい値に直すと消えます。',
              en: 'An error appears when the person leaves the field or submits. No new error appears while typing, and one already shown clears once the value is fixed.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーが返したエラーは、その欄を編集するまで残ります。ブラウザの検証で見つかったエラーがあれば、そちらが優先されます。',
              en: 'A server error stays until the field is edited. An error from browser validation takes precedence over it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="wording"
        title={text({ ja: '文言の変更', en: 'Changing the wording' })}
      >
        <CodeBlock
          code={WORDING}
          lang="ts"
          marks={{ 5: 'highlight', 6: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: '何も書かなければ、値を拒む理由ごとに組み込みの文言が出ます。変えたい理由の文言だけを、入力欄の`messages`に書きます。キーは`valueMissing`や`tooLong`のように、ブラウザの`ValidityState`と同じ名前です。',
              en: 'Left alone, each reason a value is refused shows the built-in message. Write only the ones to change in the field’s `messages`, keyed by the browser’s `ValidityState` flag names, such as `valueMissing` and `tooLong`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザの検証もサーバーの検証も同じ定義から文言を選ぶので、どちらで見つかっても同じ文言になります。',
              en: 'The browser and the server both choose the message from the same definition, so the wording is the same whichever side finds the error.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="translation"
        title={text({ ja: '文言の翻訳', en: 'Translated wording' })}
      >
        <CodeBlock
          code={WORDING_LOCALE}
          lang="ts"
          marks={{ 8: 'highlight' }}
          title="src/lib/talk-definition.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '入力欄の`messages`とルールの文言には、`text`を呼ぶ関数を渡します。定義はモジュールのトップレベルにあるので、そこで`text`を呼ぶと読み込んだときのロケールで固定されます。',
              en: 'Give a field’s `messages` and a rule’s message a function that calls `text`. A definition sits at module scope, and a `text` call there keeps the locale current when the module loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`prepareForm`と`parseForm`は文言を出すときに関数を呼ぶので、そのときのロケールの文言になります。`text`の書き方は',
              en: '`prepareForm` and `parseForm` call it when they report the error, so the wording follows the locale at that moment. Writing text with `text` is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/messages" />
          <Rich>{see}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`prepareForm`は、描画の中で呼びます。モジュールのトップレベルで呼ぶと、最初に読み込んだときのロケールで文言が固定されます。',
                en: 'Call `prepareForm` during the render. Called at module scope, the messages stay in whatever locale was active when the module first loaded.',
              })}
            </Rich>
          </p>
        </Pitfall>
        <p>
          <Rich>
            {text({
              ja: '`messages`に書いていない理由には、組み込みの文言が出ます。組み込みの文言は日本語と英語で、`@k8ordo/i18n`の今のロケールで選びます。`@k8ordo/form`は`@k8ordo/i18n`をimportせずにロケールを読むので、設定は要りません。言い回しを変えるときや、ほかの言語を足すときは`registerMessages`を使います。',
              en: 'A reason with nothing in `messages` shows the built-in message, in Japanese or English, chosen by `@k8ordo/i18n`’s current locale. `@k8ordo/form` reads the locale without importing `@k8ordo/i18n`, so there is nothing to configure. To change the wording, or to add a language, use `registerMessages`.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={REGISTER}
          lang="ts"
          marks={{ 11: 'highlight' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`registerMessages`は、サーバーとブラウザの両方が読み込むモジュールで呼びます。`defineLocales`の横がその場所です。登録した辞書は組み込みの辞書より優先され、同じロケールでは最後の登録が使われます。ほかの言語を足すときは、理由ごとの関数をすべて揃えた辞書（`Messages`）を登録します。',
              en: 'Call `registerMessages` in a module both the server and the browser import: next to `defineLocales`. A registered dictionary wins over the built-in one, and the last registration for a locale wins. To add a language, register a dictionary (`Messages`) with a function for every reason.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Server Actionで`parseForm`を呼ぶときのロケールの決まり方は',
              en: 'How the locale is set when a Server Action calls `parseForm` is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/routing" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="focus"
        title={text({
          ja: '失敗した欄へのフォーカス',
          en: 'Focus on the failed field',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '送信に失敗すると、ページで最初に失敗した入力欄へフォーカスが移ります。このために書くコードはありません。',
              en: 'When a submission fails, focus moves to the first failed field on the page. There is nothing to write for this.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '「最初」は、ページに並んでいる順です。定義に書いたキーの順ではありません。',
              en: '“First” means document order, not the order of the definition’s keys.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '自分で組み立てたstateを返すときは、新しい`token`を入れます。`token`が同じだと、同じ内容の失敗が2回続いたときに同じ結果とみなされ、フォーカスが移りません。',
                en: 'A state you build by hand needs a fresh `token`. With the same `token`, two identical failures in a row read as the same result, and focus does not move.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="form-error"
        title={text({ ja: 'フォーム全体のエラー', en: 'Form-level errors' })}
      >
        <CodeBlock
          callouts={{
            3: text({
              ja: '`id`と`tabIndex={-1}`が付く',
              en: 'Adds an `id` and `tabIndex={-1}`',
            }),
          }}
          code={FORM_ERROR}
          lang="tsx"
          marks={{ 3: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: 'どの入力欄にも属さないエラーは、`form.formError`に入ります。定義には送信全体を確かめる検証が無いので、`parseForm`はこのエラーを返しません。Server Actionが`formError`を返したときに入ります。',
              en: 'An error that belongs to no field goes to `form.formError`. The definition has no check on the submission as a whole, so `parseForm` never sets it: it comes from a Server Action that returns `formError`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '表示する要素には`formError.props`を展開します。要素がフォーカスを受け取れるようになるので、フォーカスが移るとスクリーンリーダーがエラーを読み上げます。',
              en: 'Spread `formError.props` onto the element that shows it. The element can then take focus, so a screen reader announces the error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '表示する場所は、入力欄より上にします。入力欄も失敗したときは先にこちらへフォーカスが移り、Tabキーで入力欄へ進めます。',
              en: 'Place it above the fields. When fields failed too, focus lands here first, and Tab moves on to the fields.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="server"
        title={text({
          ja: 'サーバーで見つかる失敗',
          en: 'Failures found on the server',
        })}
      >
        <CodeBlock
          callouts={{
            11: text({
              ja: '入力欄の名前をキーにして文言を足す',
              en: 'Add the message under the field’s name',
            }),
          }}
          code={SERVER}
          lang="ts"
          marks={{ 9: 'highlight', 10: 'highlight', 11: 'highlight' }}
          title="actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'タイトルがすでに使われている、といった失敗はデータベースを見るまで分かりません。`parseForm`を通ったあとに見つけた失敗は、`parsed.state`にエラーを足して返します。',
              en: 'Some failures, such as a title that is already taken, can only be found by checking the database. When you find one after `parseForm` succeeds, add the error to `parsed.state` and return it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`parsed.state`には、入力された値と新しい`token`が入っています。値は入力欄に戻ります。',
              en: '`parsed.state` already holds the submitted values and a fresh `token`, so the values come back into the fields.',
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: 'ハンドルとパスワードを登録するフォームで、文言はすべて定義の`messages`とルールに書いたものです。',
          en: 'A sign-up form with a handle and a password, with every message written in the definition’s `messages` and rule.',
        })}
        id="demo"
        steps={[
          text({
            ja: 'ハンドルに`ab`と入力して欄から離れると、3文字以上にするよう求めるエラーが出ます。',
            en: 'Type `ab` as the handle and leave the field. The error asks for at least 3 characters.',
          }),
          text({
            ja: '確認用のパスワードを違う値にすると、一致しないというエラーが出ます。',
            en: 'Make the confirmation different from the password. The error says they do not match.',
          }),
          text({
            ja: '空の欄を残したまま「登録」を押すと、最初に失敗した欄へフォーカスが移ります。',
            en: 'Leave a field empty and press “Sign up”. Focus moves to the first field that failed.',
          }),
        ]}
        title={text({ ja: 'エラーのデモ', en: 'Error demo' })}
      >
        <SignupDemo fields={signupFields} />
      </Playground>
    </DocPage>
  );
}
