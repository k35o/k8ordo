import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: '`@k8ordo/form`の各欄の`props`を、`@k8ordo/ui`の入力コンポーネントにそのまま展開できるようになります。宣言の種類ごとにどのコンポーネントを使い、何を足して渡すかが分かります。',
  en: 'Spread the `props` that `@k8ordo/form` derives for a field straight onto `@k8ordo/ui`’s inputs. You also learn which component fits each kind of field and what else to pass.',
});

export const basicTitle = message({
  ja: '`props`の展開',
  en: 'Spreading `props`',
});

export const basicForm = message({
  ja: '各欄の`props`には、`@k8ordo/form`が宣言から導いた`type`や`required`などの属性が入っています。`useForm`の使い方は、`@k8ordo/form`の',
  en: 'A field’s `props` holds the attributes `@k8ordo/form` derives from the declaration, such as `type` and `required`. How `useForm` works is covered in `@k8ordo/form`’s ',
});

export const see = message({
  ja: 'を見てください。',
  en: '.',
});

export const basicSpread = message({
  ja: '`FormControl`には`label`と`errorText`、`required`だけを渡します。`errorText`が空でなければ、その欄を不正な値として扱います。`id`と`aria-*`の結び付けは`FormControl`が作ります。`props`は`FormControl`から受け取ったpropsのあとに展開します。取り除いておく属性はありません。`@k8ordo/form`はネイティブの要素が受け取る属性だけを出します。ただの文字列の欄には`type`を付けず、`min`と`max`は数で出します。`TextField`は日付や時刻の`type`でも、その`type`の入力欄として描画します。ただの文字列の欄は、そのまま`Textarea`に展開できます。',
  en: 'Give `FormControl` only `label`, `errorText` and `required`. A non-empty `errorText` marks the field invalid, and `FormControl` creates the `id` and the `aria-*` links itself. Spread `props` after the props `FormControl` hands over, with nothing taken out first. `@k8ordo/form` writes only attributes the native element takes: no `type` on a plain string field, and `min` and `max` as numbers. `TextField` renders the date and time types as well, and a plain string field spreads onto `Textarea` as it is.',
});

export const basicDom = message({
  ja: 'どのコンポーネントも非制御で使えます。値は入力要素に入っているので、リセットすると`defaultValue`に戻ります。`isDirty`も`defaultValue`と比べます。増減ボタンや選択肢の操作でコンポーネントが値を変えたときも、キー入力と同じ`input`イベントが発火します。',
  en: 'Every component works uncontrolled, with its value held in the input element. A reset puts it back to `defaultValue`, and `isDirty` compares against `defaultValue`. A value a component changes in code, such as a stepper or a chosen option, fires an `input` event the way typing does.',
});

export const mapTitle = message({
  ja: '宣言の種類別のコンポーネント',
  en: 'Components by kind',
});

export const mapLead = message({
  ja: '宣言の種類ごとに、使えるコンポーネントと`{...props} {...input}`のほかに渡すものは次のとおりです。',
  en: 'For each kind of field, the components that fit and what to pass besides `{...props} {...input}`.',
});

export const mapText = message({
  ja: '`field.string()`と`field.email()`、`field.url()`、`field.tel()`、日付と時刻の種類：`TextField`。ほかに渡すものはありません。`Textarea`に展開できるのは、`type`の付かない`field.string()`だけです。',
  en: '`field.string()`, `field.email()`, `field.url()`, `field.tel()` and the date and time kinds: `TextField`, with nothing else to pass. Only `field.string()`, which derives no `type`, spreads onto `Textarea` too.',
});

export const mapPassword = message({
  ja: '`field.password()`：`PasswordInput`。`type`を展開しても、表示を切り替えるボタンはそのまま働きます。',
  en: '`field.password()`: `PasswordInput`. Its show/hide toggle still works after `type` is spread.',
});

export const mapNumber = message({
  ja: '`field.number()`、`field.integer()`：`NumberField`か`Slider`。`step="any"`と、文字列で戻る`defaultValue`もそのまま受け取ります。',
  en: '`field.number()`, `field.integer()`: `NumberField` or `Slider`. They take `step="any"` and the `defaultValue` echoed as a string.',
});

export const mapEnum = message({
  ja: '`field.enum([…])`：`Select`、`Radio`、`RadioCard`。`options`を渡し、ラジオボタンでは`FormControl`に`labelAs="group"`を付けます。',
  en: '`field.enum([…])`: `Select`, `Radio` or `RadioCard`. Pass `options`, and `labelAs="group"` on `FormControl` for radios.',
});

export const mapBoolean = message({
  ja: '`field.boolean()`：`Checkbox`か`Switch`。`label`と`errorText`を渡し、`FormControl`は使いません。エラーの文は`Checkbox`と`Switch`が自分で表示します。`props`に入る`value="true"`も、そのまま`<input>`に渡ります。',
  en: '`field.boolean()`: `Checkbox` or `Switch`. Pass `label` and `errorText`; they need no `FormControl` and draw the error text themselves. The `value="true"` in `props` reaches the `<input>` as well.',
});

export const mapGroup = message({
  ja: '`field.list(field.enum([…]))`：`CheckboxGroup`、`CheckboxCard`、`Autocomplete`。`options`を渡し、`CheckboxGroup`と`CheckboxCard`では`FormControl`に`labelAs="group"`を付けます。',
  en: '`field.list(field.enum([…]))`: `CheckboxGroup`, `CheckboxCard` or `Autocomplete`. Pass `options`, and `labelAs="group"` on `FormControl` for `CheckboxGroup` and `CheckboxCard`.',
});

export const mapFile = message({
  ja: '`field.file()`：`FileField.Root`。`FileField.Trigger`と`FileField.ItemList`を中に置き、`FormControl`には`labelAs="group"`を付けます。',
  en: '`field.file()`: `FileField.Root`, with a `FileField.Trigger` and a `FileField.ItemList` inside, and `labelAs="group"` on `FormControl`.',
});

export const choiceTitle = message({
  ja: '選択肢のコンポーネント',
  en: 'Choice components',
});

export const choiceGroup = message({
  ja: 'チェックボックスの集まりでは、送信後にチェックされていた値が`props.defaultValue`へ配列で入ります。`CheckboxGroup`、`CheckboxCard`、`Autocomplete`は`defaultValue`に配列を受け取るので、`props`を展開するだけで戻ります。`field.list()`の`min`と`max`から導く個数のルールは、`Autocomplete`にも効きます。`Autocomplete`は、何も選んでいなくても残る隠れた`<select multiple>`で値を送り、エラーはこの要素に付きます。失敗したあとのフォーカスは、この要素から入力欄へ移ります。',
  en: 'For a checkbox group, what was checked comes back on `props.defaultValue` as an array after a submission. `CheckboxGroup`, `CheckboxCard` and `Autocomplete` take an array as `defaultValue`, so spreading `props` restores it. The count rule derived from the list’s `min` and `max` applies to `Autocomplete` too. It submits through a hidden `<select multiple>` that stays even with nothing selected, and the error is attached to that element. Focus sent there after a failure moves on to the text input.',
});

export const choiceRadio = message({
  ja: '`Radio`と`RadioCard`には、`props`をそのまま展開します。`defaultValue`を選ばれている選択肢として読み、`required`をすべてのラジオボタンに付けます。',
  en: 'Spread `props` onto `Radio` and `RadioCard` directly. They read `defaultValue` as the selected option and put `required` on every radio.',
});

export const choiceSelect = message({
  ja: '`Select`で`required`を効かせるには、`placeholder`を渡します。空の選択肢が無い`<select>`は、いつもどれかが選ばれているからです。`placeholder`は値が空文字の選択肢を先頭に置きます。`parseForm`はこの値を未選択として読むので、必須のenumではエラーになり、任意のenumでは`undefined`になります。',
  en: 'For `required` to take effect on a `Select`, pass `placeholder`: a `<select>` without an empty option always has a choice selected. `placeholder` puts an option whose value is the empty string first, and `parseForm` reads that as no choice, so a required enum reports it and an optional one parses to `undefined`.',
});

export const exceptionsTitle = message({
  ja: '注意点',
  en: 'Caveats',
});

export const exceptionNumber = message({
  ja: '`NumberField`は値の整形と増減のために`type="text"`で描画します。そのためブラウザは`min`と`max`を確かめません。範囲の外の値は、フォーカスを外したときと`Enter`を押したときに`NumberField`が範囲に収めます。範囲の外の値がそのまま送られるのは、JavaScriptが無いときだけです。そのときはサーバーが、その欄の`rangeUnderflow`か`rangeOverflow`の文言でエラーを返します。',
  en: '`NumberField` renders `type="text"` so it can format and step the value, and the browser does not check `min` and `max` on a text input. Instead, `NumberField` clamps an out-of-range value into range when the field is left and when `Enter` is pressed in it. An out-of-range value is submitted only without JavaScript, and then the server answers with the field’s `rangeUnderflow` or `rangeOverflow` message.',
});

export const exceptionTextarea = message({
  ja: '`Textarea`で描画するフィールドの正規表現は`pattern`属性になりますが、`<textarea>`はこの属性を無視します。この検証はサーバーでだけ行われます。`prepareForm`は、どの要素で描画するかを知りません。',
  en: 'A regex on a field rendered as a `Textarea` reaches the markup as `pattern`, but a `<textarea>` ignores that attribute. The check runs on the server only: `prepareForm` does not know which element renders the field.',
});

export const exceptionFile = message({
  ja: '`FileField`は、`FileField.ItemList`に表示されているファイルを送ります。一覧から外したファイルは送信からも外れ、リセットすると一覧も空になります。',
  en: '`FileField` submits what `FileField.ItemList` shows. A file removed from the list leaves the submission, and a reset empties the list.',
});

export const formErrorTitle = message({
  ja: 'フォーム全体のエラー',
  en: 'Form-level error',
});

export const formErrorAlert = message({
  ja: '`form.formError`は`Alert`で表示できます。`Alert`は`id`と`tabIndex`を要素に渡すので、`form.formError.props`を展開するとフォーカスを受け取れます。',
  en: '`form.formError` can be shown with `Alert`. `Alert` passes `id` and `tabIndex` through to its element, so spreading `form.formError.props` lets it take focus.',
});

export const formErrorTwice = message({
  ja: '`Alert`は`role="alert"`を持つので、表示されたときとフォーカスが移ったときの2回、スクリーンリーダーに読まれることがあります。エラーの一覧に`alert`ロールを付けた場合と同じです。',
  en: '`Alert` has `role="alert"`, so a screen reader may read the message twice: once when it appears, once when focus lands on it. An error summary with an alert role behaves the same way.',
});
