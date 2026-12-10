import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const CONTROL = `<FormControl
  errorText={errors.email}
  helpText="We send the receipt here."
  label="Email"
  required
  renderInput={(props) => (
    <TextField {...props} name="email" type="email" />
  )}
/>`;

const CHANGE = `<Switch
  changeAction={saveNotifications}
  label="Email notifications"
/>

<TextField
  onChange={(event) => setQuery(event.currentTarget.value)}
/>`;

const GROUP = `<FormControl
  label="Plan"
  labelAs="group"
  renderInput={(props) => (
    <Radio
      {...props}
      name="plan"
      options={[
        { value: 'free', label: 'Free' },
        { value: 'pro', label: 'Pro' },
      ]}
    />
  )}
/>`;

export default function UiFormsPage() {
  const formcontrol = text({ ja: 'FormControl', en: 'FormControl' });
  const changingAValue = text({ ja: '値の変更', en: 'Changing a value' });
  const groupFields = text({ ja: 'グループのフィールド', en: 'Group fields' });
  return (
    <LearnPage
      introduction={text({
        ja: '入力欄にラベルと文言を付け、値の変更を受け取ります。',
        en: 'Give fields their labels and messages, and take their changes.',
      })}
      path="/:locale/ui/forms"
    >
      <LearnSection id="control" title={formcontrol}>
        <CodeCard code={CONTROL} lang="tsx" marks={[2, 6]} />
        <p>
          <Rich>
            {text({
              ja: '`FormControl`で、入力欄にラベルとヘルプテキスト、エラーテキストを付けます。`renderInput`の引数には、ラベルや文言を入力欄に関連付ける`id`と`aria-describedby`が入っているので、そのまま入力欄に展開します。',
              en: 'Give a field its label, help text and error with `FormControl`. What `renderInput` receives holds the `id` and `aria-describedby` that associate them with the field, so spread it onto the field.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`errorText`を渡すと、ヘルプテキストの代わりにエラーテキストが出て、フィールドが不正な状態になります。`required`を付けると、入力欄が必須になり、ラベルに必須の印が付きます。',
              en: 'Pass `errorText` and the error shows in place of the help text, and the field is invalid. With `required`, the field is required and its label gets the required mark.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>{text({ ja: '', en: 'A field’s `props` from ' })}</Rich>
          <LocaleAnchor path="/:locale/form">
            <InlineCode>@k8ordo/form</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のフィールドの`props`も、`renderInput`の引数のあとに展開できます。',
              en: ' go onto the field the same way, after what `renderInput` receives.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '入力欄の値はReactのstateではなくDOMにあるので、フォームをリセットすると元の値に戻ります。',
              en: 'Field values live in the DOM, not in React state, so a form reset puts them back.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="change" title={changingAValue}>
        <CodeCard code={CHANGE} lang="tsx" marks={[2, 7]} />
        <p>
          <Rich>
            {text({
              ja: '`Switch`や`Select`のように1回の操作で決まる値は、`changeAction`で受け取ります。トランジションの中で呼ばれ、新しい値はすぐに表示されます。',
              en: 'A value one action settles, as in `Switch` or `Select`, arrives through `changeAction`. It is called in a transition, and the new value shows at once.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`changeAction`が返したPromiseを待つ間は、フィールドが`aria-busy`になり、次の変更を受け付けません。Server\u00A0Actionもそのまま渡せます。',
              en: 'While a returned promise is pending, the field is `aria-busy` and ignores the next change. A Server Action can be passed as it is.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`TextField`や`Slider`のように、キー入力やドラッグのたびに変わる値は、`onChange`で受け取ります。',
              en: 'A value that changes with every keystroke or drag, as in `TextField` or `Slider`, arrives through `onChange`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="group" title={groupFields}>
        <CodeCard code={GROUP} lang="tsx" marks={[3]} />
        <p>
          <Rich>
            {text({
              ja: '`Radio`や`CheckboxGroup`のようなグループのフィールドは、`labelAs="group"`で名前を付けます。`<label>`ではグループに名前を付けられないためです。',
              en: 'A group such as `Radio` or `CheckboxGroup` is named with `labelAs="group"`, since a `<label>` cannot name a group.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
