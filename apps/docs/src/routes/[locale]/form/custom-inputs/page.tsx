import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { ratingForm } from '../../../../demos/form/custom-inputs/rating-definition';
import { RatingDemo } from '../../../../demos/form/custom-inputs/rating-demo';

const USE = `const [body, setBody] = useState(post.body);

<Editor onChange={setBody} value={body} />
<HiddenValue {...form.fields.body.hidden} value={body} />`;

const RESET = `<form
  {...form.props}
  onReset={() => {
    form.props.onReset();
    setBody(post.body);
  }}
>`;

export default function FormCustomInputsPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const ratingFields = prepareForm(ratingForm);

  return (
    <DocPage
      introduction={text({
        ja: 'リッチテキストエディタや独自の選択UIのように、`<input name>`を描画しないコンポーネントの値を`HiddenValue`で送信に含めます。',
        en: 'Put the value of a component that renders no `<input name>`, such as a rich text editor or a custom picker, into the submission with `HiddenValue`.',
      })}
      path="/:locale/form/custom-inputs"
    >
      <DocSection
        id="use"
        title={text({ ja: '値の送信', en: 'Submitting the value' })}
      >
        <CodeBlock
          code={USE}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="post-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'コンポーネントの値はstateに持ち、同じ値を`HiddenValue`に渡します。名前はその欄の`hidden`を展開して渡すので、定義に無いパスは型エラーになります。',
              en: 'Keep the component’s value in state and pass the same value to `HiddenValue`. Its name comes from spreading the field’s `hidden`, so a path the definition lacks is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`HiddenValue`は`<input type="hidden">`を描画します。値はほかの入力欄と一緒に送信されるので、送信時に値を集めるコードは要りません。',
              en: '`HiddenValue` renders an `<input type="hidden">`. The value is submitted with the other inputs, so it needs no submit-time code to gather it.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/ui`の部品は自分の値を送信に含めるので、`HiddenValue`は要りません（',
                en: '`@k8ordo/ui` components put their own values into the submission and need no `HiddenValue` (see ',
              })}
            </Rich>
            <PageLink path="/:locale/ui/form" />
            <Rich>{text({ ja: '）。', en: ').' })}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="why"
        title={text({ ja: '値の変化の検知', en: 'Change detection' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'Reactが`value`を書き換えても、DOMのイベントは発火しません。そのため、`<input type="hidden">`を直接置くと、複数の入力欄にまたがるルールと`isDirty`は更新されません。',
              en: 'When React updates `value`, no DOM event fires. So with an `<input type="hidden">` placed directly, cross-field rules and `isDirty` are not updated.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`HiddenValue`は値が変わるたびに`input`イベントを発火します。キー入力と同じように、ルールの判定と`isDirty`が更新されます。',
              en: '`HiddenValue` fires an `input` event on every change, so the rules and `isDirty` update as they do for a keystroke.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="caution"
        title={text({
          ja: 'リセットとブラウザの検証',
          en: 'Reset and browser validation',
        })}
      >
        <CodeBlock
          code={RESET}
          lang="tsx"
          marks={{ 4: 'highlight', 5: 'highlight' }}
          title="post-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '値は呼び出し側のstateにあるので、フォームをリセットしても`HiddenValue`の値は戻りません。stateを戻すまで`isDirty`も`true`のままです。`onReset`で`form.props.onReset()`を呼んだあとに、stateを既定値に戻してください。',
              en: 'The value lives in the caller’s state, so resetting the form does not restore a `HiddenValue`, and `isDirty` stays `true` until that state is reset. In your own `onReset`, call `form.props.onReset()` and then reset the state.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`<input type="hidden">`は、ブラウザの検証の対象になりません。`required`や`min`のような制約はブラウザでは確かめられず、送信後にサーバーで確かめます。',
                en: 'A hidden input is excluded from the browser’s constraint validation. Constraints such as `required` or `min` are not checked in the browser; the server checks them after the submission.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <Playground
        description={text({
          ja: '星のボタンは`<input>`を持たない自前の入力部品で、選んだ値を`HiddenValue`で送信に含めます。',
          en: 'The star buttons are a custom control with no `<input>`. The chosen value goes into the submission through `HiddenValue`.',
        })}
        id="demo"
        steps={[
          text({
            ja: '星を選ぶと、`HiddenValue`が`input`イベントを発火し、`isDirty`が`true`になります。',
            en: 'Choose a star. `HiddenValue` fires an `input` event and `isDirty` turns `true`.',
          }),
          text({
            ja: '「送信」を押すと、送られる値が`rating=3`のように表示されます。',
            en: 'Press “Submit”. The value that would be sent is shown, as in `rating=3`.',
          }),
          text({
            ja: '「元に戻す」を押すと、星の選択も`isDirty`も元に戻ります。',
            en: 'Press “Revert”. The stars and `isDirty` both go back.',
          }),
        ]}
        title={text({ ja: '星の評価のデモ', en: 'Star rating demo' })}
      >
        <RatingDemo fields={ratingFields} />
      </Playground>
    </DocPage>
  );
}
