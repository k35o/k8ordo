import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { entryForm } from '../../../../demos/form/multi-step/entry-definition';
import { EntryDemo } from '../../../../demos/form/multi-step/entry-demo';

const KEEP = `const subscribe = () => () => {};
const hydrated = useSyncExternalStore(subscribe, () => true, () => false);

<fieldset hidden={hydrated && step !== 0} ref={stepOne}>
  {/* step 1 */}
</fieldset>
<fieldset hidden={hydrated && step !== 1}>
  {/* step 2 */}
</fieldset>`;

const VALIDATE = `const next = () => {
  const controls = stepOne.current?.querySelectorAll('input') ?? [];
  const invalid = [...controls].find((control) => !control.checkValidity());
  if (invalid !== undefined) {
    invalid.focus();
    return;
  }
  setStep(1);
};`;

const SUBMIT = `{(!hydrated || step === 1) && <button type="submit">Submit</button>}`;

const ERRORS = `const STEP_OF: Record<string, number> = {
  name: 0,
  email: 0,
  title: 1,
  minutes: 1,
};

const [shownState, setShownState] = useState(state);
if (state !== shownState) {
  setShownState(state);
  const failed = Object.keys(state.errors ?? {}).map(
    (key) => STEP_OF[key] ?? 0,
  );
  if (failed.length > 0) setStep(Math.min(...failed));
}`;

export default function FormMultiStepPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const entryFields = prepareForm(entryForm);

  return (
    <DocPage
      introduction={text({
        ja: '入力欄の多いフォームを、いくつかのステップに分けて作ります。すべてのステップを描画したまま、いまのステップ以外を隠します。',
        en: 'Build a long form as a sequence of steps. Every step stays rendered, and all but the current one are hidden.',
      })}
      path="/:locale/form/multi-step"
    >
      <DocSection
        id="keep"
        title={text({ ja: 'ステップの隠し方', en: 'Hiding steps' })}
      >
        <CodeBlock
          callouts={{
            2: text({
              ja: 'ハイドレーションが終わると`true`になる',
              en: 'Becomes `true` once hydrated',
            }),
            4: text({
              ja: 'いまのステップ以外に`hidden`を付ける',
              en: 'Every step but the current one is `hidden`',
            }),
          }}
          code={KEEP}
          lang="tsx"
          marks={{ 2: 'highlight', 4: 'highlight', 7: 'highlight' }}
          title="entry-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ステップごとに`<fieldset>`で囲み、いまのステップ以外に`hidden`を付けます。隠れた入力欄もDOMに残るので、ステップを行き来しても値は消えません。送信は最後に1回です。',
              en: 'Wrap each step in a `<fieldset>` and mark every step but the current one `hidden`. The hidden controls stay in the DOM, so moving between steps loses nothing, and the form is sent once at the end.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '隠すのは、ハイドレーションが終わってからです。JavaScriptが無いときは1枚の長いフォームになり、1回のリクエストで送信されます。',
              en: 'Hide steps only once hydrated. Without JavaScript the form is one long page, submitted in a single request.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="validate"
        title={text({ ja: 'ステップごとの検証', en: 'Per-step validation' })}
      >
        <CodeBlock
          callouts={{
            2: text({
              ja: 'いまのステップの中の入力欄だけ',
              en: 'Only the controls inside the current step',
            }),
          }}
          code={VALIDATE}
          lang="tsx"
          marks={{ 2: 'highlight', 3: 'highlight', 5: 'highlight' }}
          title="entry-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '「次へ」では、いまのステップの中の入力欄だけを`checkValidity()`で確かめます。後のステップはまだ入力していないので、フォーム全体を確かめると必ず失敗します。',
              en: '“Next” checks only the controls inside the current step with `checkValidity()`. The later steps are not filled in yet, so checking the whole form would always fail.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useForm`は、入力欄を離れたときにエラーを表示します。最初に失敗した入力欄へフォーカスを移しておけば、そこを離れたときにエラーが出ます。',
              en: '`useForm` shows an error when the person leaves a control. Move focus to the first failed control, and its error appears once they leave it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="submit"
        title={text({ ja: '送信ボタン', en: 'The submit button' })}
      >
        <CodeBlock code={SUBMIT} lang="tsx" title="entry-form.tsx" />
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションが終わったら、送信ボタンは最後のステップにだけ描画します。',
              en: 'Once hydrated, render the submit button on the last step only.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'テキストの入力欄でEnterキーを押すと、ブラウザはフォームの最初の送信ボタンを押します。隠れたステップにあるボタンでも押されるので、前のステップからフォーム全体が送られます。',
                en: 'Enter in a text field clicks the form’s first submit button, even one inside a hidden step. The whole form would be sent from an earlier step.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="errors"
        title={text({ ja: '送信後のエラー', en: 'Errors after submit' })}
      >
        <CodeBlock
          callouts={{
            9: text({
              ja: '新しい`state`を受け取った描画で、エラーのあるステップへ切り替える',
              en: 'In the render that receives a new `state`, switch to the step holding the error',
            }),
          }}
          code={ERRORS}
          lang="tsx"
          marks={{ 9: 'highlight', 14: 'highlight' }}
          title="entry-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '送信に失敗すると、`useForm`はページで最初に失敗した入力欄にフォーカスを移します。隠れたステップの入力欄は、フォーカスを受け取れません。',
              en: 'After a failed submission, `useForm` moves focus to the first failed control on the page. A control inside a hidden step cannot take focus.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`state.errors`に入力欄があるステップのうち、最も前のステップへ描画の中で切り替えます。入力欄が先に表示されるので、フォーカスはその欄に移ります。',
              en: 'Switch during render to the earliest step with a control in `state.errors`. The control is visible first, so focus lands on it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '送信時の検証は、隠れたステップの入力欄も対象です。そこで失敗すると、エラーを表示できないまま送信が止まります。',
              en: 'The check on submit covers the hidden steps too. A failure there stops the submission without a visible error.',
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: '1ステップ目で連絡先を、2ステップ目で登壇の内容を入力する、1つの`<form>`です。',
          en: 'One `<form>` that asks for contact details on the first step and the talk on the second.',
        })}
        id="demo"
        steps={[
          text({
            ja: '名前を空のまま「次へ」を押すと、先へは進まず、名前の入力欄にフォーカスが移ります。',
            en: 'Press “Next” with the name empty. The form stays on the step and focus moves to the name.',
          }),
          text({
            ja: '1ステップ目を埋めて進み、「戻る」を押すと、入力した値がそのまま残っています。',
            en: 'Fill the first step, move on, and press “Back”. What you typed is still there.',
          }),
          text({
            ja: '2ステップ目の長さに`90`と入力して「申し込む」を押すと、送信が止まり、エラーが表示されます。',
            en: 'Type `90` as the length on the second step and press “Submit”. The submission stops and the error shows.',
          }),
        ]}
        title={text({ ja: '2ステップのデモ', en: 'Two-step demo' })}
      >
        <EntryDemo fields={entryFields} />
      </Playground>
    </DocPage>
  );
}
