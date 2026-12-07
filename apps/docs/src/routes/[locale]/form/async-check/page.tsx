import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { handleForm } from '../../../../demos/form/async-check/handle-definition';
import { HandleDemo } from '../../../../demos/form/async-check/handle-demo';

const ACTION = `'use server';

export async function checkHandle(handle: string) {
  return (await handleExists(handle))
    ? 'This username is already taken'
    : undefined;
}`;

const ATTACH = `const form = useForm(prepared, {
  checks: { handle: checkHandle },
});
const { handle } = form.fields;

<input {...handle.props} />
{handle.error !== undefined && <p>{handle.error}</p>}
<button disabled={handle.isChecking} type="submit">
  Sign up
</button>`;

export default function FormAsyncCheckPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const handleFields = prepareForm(handleForm);

  return (
    <DocPage
      introduction={text({
        ja: 'ユーザー名がすでに使われているかどうかのように、サーバーにしか分からない検証を1つの入力欄に付けます。結果はほかのエラーと同じ場所に表示されます。',
        en: 'Attach a check only the server can answer, such as whether a username is already taken, to one field. Its result shows where every other error does.',
      })}
      path="/:locale/form/async-check"
    >
      <DocSection
        id="attach"
        title={text({ ja: '問い合わせの付け方', en: 'Adding a check' })}
      >
        <CodeBlock code={ACTION} lang="ts" title="actions.ts" />
        <CodeBlock
          code={ATTACH}
          lang="tsx"
          marks={{ 2: 'highlight', 6: 'highlight' }}
          title="signup-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useForm`の`checks`に、欄の名前と、値を受け取って文言を返す関数を書きます。問題が無ければ`undefined`を返します。Server Actionをそのまま渡せます。',
              en: 'Write the field’s name in `useForm`’s `checks`, with a function that takes the value and resolves to a message, or to `undefined` when the value is fine. A Server Action works as it is.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '問い合わせるのはフォームの`onBlur`なので、欄の`props`はいつもどおり入力欄に展開するだけです。',
              en: 'The form’s own `onBlur` asks, so the field’s `props` are spread onto the field as always.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="path"
        title={text({ ja: '結果の表示', en: 'Showing the result' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'サーバーの結果は`setCustomValidity`で入力欄に設定し、入力欄から離れたときと同じように文言を表示します。組み込みの検証と同じように扱われ、文言は欄の`error`から読めます。',
              en: 'The result is applied to the field with `setCustomValidity` and shown as leaving the field shows a message. It is treated like a built-in check, and the message is read from the field’s `error`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '結果を待っている間は欄の`isChecking`が`true`になります。送信ボタンの`disabled`に渡すと、結果が返るまで送信できません。',
              en: 'The field’s `isChecking` is `true` while the check is running. Pass it to the submit button’s `disabled` so the form cannot be sent until the check finishes.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="timing"
        title={text({ ja: '問い合わせるタイミング', en: 'Check timing' })}
      >
        <p>
          <Rich>
            {text({
              ja: '問い合わせるのは入力欄から離れたときだけで、キーを押すたびには問い合わせません。',
              en: 'It runs only when the field loses focus, not on every keystroke.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかにも、次の決まりがあります。',
              en: 'A few more rules apply.',
            })}
          </Rich>
        </p>
        <ul>
          <li>
            <Rich>
              {text({
                ja: '最後に結果を受け取った値のまま入力欄を離れても、問い合わせ直しません。',
                en: 'Leaving the field with the value of the last result does not ask again.',
              })}
            </Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '結果の順序が入れ替わっても、最後に問い合わせた値の結果だけを使います。',
                en: 'When results arrive out of order, only the one for the newest value is used.',
              })}
            </Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '入力欄を空にして離れると、前の結果は消えます。',
                en: 'Emptying the field and leaving it clears the last result.',
              })}
            </Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '問い合わせが失敗したときは、使えるとも使えないとも判定しません。失敗したときのエラーは`reportError`でブラウザに報告します。',
                en: 'When the request itself fails, it applies no verdict either way, and the error is reported to the browser with `reportError`.',
              })}
            </Rich>
          </li>
        </ul>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '問い合わせの結果は、入力中の目安です。送信までの間にほかの人が同じ名前を取ることがあるので、Server Actionの中でも確かめてください。',
                en: 'The result is only a hint while typing. Someone else may take the name before the form is sent, so check again in the Server Action.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={text({
          ja: '`admin`と`k8o`と`ordo`を使用済みとして、サーバーへの問い合わせをブラウザ内の関数で代用したデモです。',
          en: 'A demo that treats `admin`, `k8o` and `ordo` as taken and stands in for the server with a function in the browser.',
        })}
        id="demo"
        steps={[
          text({
            ja: '`admin`と入力して入力欄から離れると、少し待ってから「このユーザー名はすでに使われています」と表示されます。',
            en: 'Type `admin` and leave the field. After a moment, “This username is already taken” shows.',
          }),
          text({
            ja: '結果を待っている間は「確認しています」と表示され、「登録」ボタンは押せません。',
            en: 'While it waits, “Checking” shows and the “Sign up” button cannot be pressed.',
          }),
          text({
            ja: '別の名前に変えて入力欄から離れると、エラーが消えます。',
            en: 'Change it to another name and leave the field. The error goes away.',
          }),
        ]}
        title={text({ ja: '使われている名前のデモ', en: 'Taken name demo' })}
      >
        <HandleDemo fields={handleFields} />
      </Playground>
    </DocPage>
  );
}
