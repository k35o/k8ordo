import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: '入力欄の種類は、宣言に使った`field`の関数で決まります。`field.url()`なら`type="url"`の入力欄になり、`props`を展開するだけで動きます。',
  en: 'A field’s control follows from the `field` builder it was declared with. `field.url()` gives a `type="url"` input, and spreading `props` onto it is all it takes.',
});

export const overviewTitle = message({
  ja: '宣言と入力欄の対応',
  en: 'Declaration to control',
});

export const overview = message({
  ja: '`form.fields`の各欄の`props`には、宣言に応じた属性が入ります。多くの場合は、そのまま入力欄に展開します。ラジオボタンと複数選択では、下の節のとおり一部だけを渡します。',
  en: 'Each field’s `props` in `form.fields` carries the attributes for the declaration. Most of the time you spread it onto the control as it is. Radio buttons and several options take only part of it, as their sections below show.',
});

export const overviewNoType = message({
  ja: '`field.enum()`と`field.list(field.enum())`の`props`には`type`が入りません。前者は`<select>`に展開し、後者は選択肢ごとのチェックボックスにします。`field.object()`と、選択肢以外の`field.list()`は、入れ子の欄と繰り返しの行になります。',
  en: 'The `props` for `field.enum()` and `field.list(field.enum())` has no `type`. Spread the first onto a `<select>`, and render the second as one checkbox per option. `field.object()` and a `field.list()` of anything else become nested fields and repeated rows.',
});

export const textTitle = message({
  ja: '文字列',
  en: 'Text',
});

export const text = message({
  ja: '`field.string()`はテキストの入力欄になります。`minLength`、`maxLength`、`pattern`は、そのまま同じ名前の属性になります。',
  en: '`field.string()` becomes a text field. `minLength`, `maxLength` and `pattern` become the attributes of the same names.',
});

export const textPattern = message({
  ja: '`pattern`はHTMLの`pattern`属性と同じく値全体に当てはまるので、`^`と`$`は書きません。サーバーも`v`フラグを付けた同じ正規表現で確かめます。',
  en: '`pattern` applies to the whole value, as HTML’s `pattern` attribute does, so it takes no `^` or `$`. The server checks the same regular expression with the `v` flag.',
});

export const textFormats = message({
  ja: '`field.email()`は`type="email"`、`field.url()`は`type="url"`、`field.tel()`は`type="tel"`になります。メールアドレスとURLの書式は、ブラウザとサーバーが同じ規則で確かめます。電話番号の書式はどちらも確かめないので、要るなら`pattern`を書きます。',
  en: '`field.email()` becomes `type="email"`, `field.url()` becomes `type="url"`, and `field.tel()` becomes `type="tel"`. The browser and the server check an email address and a URL by the same rules. Neither checks a phone number’s format, so add a `pattern` when it matters.',
});

export const textPitfall = message({
  ja: '空のテキスト欄は`""`を送り、`parseForm`も`""`として読みます。`minLength`は空欄を拒みません。ブラウザの`minlength`属性と同じです。',
  en: 'An empty text field submits `""`, and `parseForm` reads it as `""`. `minLength` does not refuse a blank, just as the browser’s `minlength` does not.',
});

export const textPitfallFix = message({
  ja: '空欄を拒むときは`required: true`を付けます。',
  en: 'To refuse a blank, add `required: true`.',
});

export const datesTitle = message({
  ja: '日付と時刻',
  en: 'Dates and times',
});

export const dates = message({
  ja: '`field.date()`、`field.time()`、`field.datetime()`は、ブラウザの日付や時刻の入力欄になります。`min`と`max`は、そのまま同じ名前の属性になります。値は入力欄が送る文字列のまま受け取ります。',
  en: '`field.date()`, `field.time()` and `field.datetime()` become the browser’s date and time controls, with `min` and `max` as their attributes. The value arrives as the string the control submits.',
});

export const datesConvert = message({
  ja: '日付は`"YYYY-MM-DD"`、時刻は`"HH:MM"`、日時は`"YYYY-MM-DDTHH:MM"`の文字列です。宣言には値を変換する仕組みが無いので、`Date`が要るときはServer Actionの中で変換します。',
  en: 'A date is a `"YYYY-MM-DD"` string, a time `"HH:MM"`, and a date and time `"YYYY-MM-DDTHH:MM"`. A declaration does not transform its value, so convert it in the Server Action when you need a `Date`.',
});

export const numbersTitle = message({
  ja: '数値',
  en: 'Numbers',
});

export const numbers = message({
  ja: '数値の入力欄は`field.number()`か`field.integer()`で宣言します。`type="number"`になり、`min`と`max`はそのまま同じ名前の属性になります。',
  en: 'Declare a numeric field with `field.number()` or `field.integer()`. It becomes `type="number"`, with `min` and `max` as its attributes.',
});

export const numbersStep = message({
  ja: '`step`は宣言した値になります。宣言が無ければ`field.integer()`は`1`に、`field.number()`は`any`になり、小数も入力できます。サーバーも、`min`から数えて`step`の倍数かどうかを確かめます。',
  en: '`step` is the declared value. Without one it is `1` for `field.integer()` and `any` for `field.number()`, which allows decimals. The server checks that the value is a multiple of `step` counted from `min`, too.',
});

export const numbersEmpty = message({
  ja: '空の数値欄は`0`ではなく、入力が無いものとして`undefined`になります。`required: true`を付けると、空欄を拒みます。',
  en: 'An empty numeric field is not `0`: it reads as nothing entered, `undefined`. With `required: true`, a blank is refused.',
});

export const numbersPitfall = message({
  ja: '`default`は空欄を読むときの値で、入力欄に最初から表示される値ではありません。`field.integer({ default: 1 })`は空欄を`1`として読みますが、入力欄は空のまま描画されます。',
  en: '`default` is what a blank reads as, not what the control is rendered with. `field.integer({ default: 1 })` reads a blank as `1`, and the control still renders empty.',
});

export const selectTitle = message({
  ja: '選択肢から1つ',
  en: 'One of several options',
});

export const select = message({
  ja: '`field.enum()`の`props`は`<select>`に展開します。先頭に値が空の選択肢を置くと、`required: true`は「どれかを選ぶ」という意味になります。',
  en: 'Spread a `field.enum()` field’s `props` onto a `<select>`. With an empty-valued option first, `required: true` means “choose one”.',
});

export const selectOptional = message({
  ja: '`required`が無ければ、空の選択肢のままでも送信でき、値は`undefined`になります。',
  en: 'Without `required`, the empty option can be submitted as it is, and the value is `undefined`.',
});

export const radioTitle = message({
  ja: 'ラジオボタン',
  en: 'Radio buttons',
});

export const radio = message({
  ja: 'ラジオボタンには、`props`の`name`と`required`を渡します。前回の選択と`prepareForm`の`values`は`props`の`defaultValue`にあるので、選択肢ごとに`defaultChecked`で戻します。',
  en: 'Give a radio button the `name` and `required` from `props`. The previous choice, or the one `prepareForm` was handed in `values`, is in `props`’s `defaultValue`; restore it per option with `defaultChecked`.',
});

export const radioPitfall = message({
  ja: 'ラジオボタンに`props`をそのまま展開しないでください。送信のあとは`props`の`defaultValue`に前回の値が入り、各ラジオボタンの`value`とぶつかります。',
  en: 'Do not spread `props` onto a radio button as it is. After a submission, `props` carries the previous choice as `defaultValue`, which collides with each radio button’s `value`.',
});

export const radioUiBefore = message({
  ja: '`@k8ordo/ui`の`Radio`と`RadioCard`は、`props`をそのまま展開できます。使い方は',
  en: '`@k8ordo/ui`’s `Radio` and `RadioCard` take the spread `props` as it is. See ',
});

export const radioUiAfter = message({
  ja: 'を見てください。',
  en: '.',
});

export const checkboxTitle = message({
  ja: 'チェックボックス',
  en: 'Checkbox',
});

export const checkbox = message({
  ja: '`field.boolean()`はチェックボックスになります。チェックが無いときは`false`を受け取ります。',
  en: '`field.boolean()` becomes a checkbox. An unchecked box arrives as `false`.',
});

export const checkboxConsent = message({
  ja: '規約への同意のように、チェックを必須にするときは`required: true`を付けます。チェックの無い送信を`valueMissing`として拒みます。',
  en: 'When the box must be checked, as with agreeing to terms, add `required: true`. A submission without the check is refused as `valueMissing`.',
});

export const stringboolTitle = message({
  ja: '`true`を送るチェックボックス',
  en: 'A checkbox that submits `true`',
});

export const stringbool = message({
  ja: '`props`の`value`は`"true"`なので、チェックされたボックスは`true`を送ります。`@k8ordo/state`がURLに書く綴りと同じなので、GETのフォームでもそのまま使えます。',
  en: 'The `value` on `props` is `"true"`, so a checked box submits `true`. That is the spelling `@k8ordo/state` writes into a URL, so a GET form uses it as it is.',
});

export const stringboolUnchecked = message({
  ja: 'チェックが無いときは何も送らず、`false`として読みます。手で書くボックスにも`value`を渡してください。ブラウザの既定の`on`は真偽値ではないので、`parseForm`が`typeMismatch`として拒みます。',
  en: 'An unchecked box submits nothing, which reads as `false`. Keep the `value` on a hand-written box too: the browser’s default, `on`, is not a boolean, and `parseForm` refuses it as `typeMismatch`.',
});

export const groupTitle = message({
  ja: '複数選択',
  en: 'Several options',
});

export const group = message({
  ja: '`field.list(field.enum())`は、同じ`name`を持つチェックボックスの集まりになります。チェックされた値を配列で受け取り、1つも無ければ`[]`です。送信に失敗したあとは、チェックされていた値が`props.defaultValue`に配列で入ります。手で書くチェックボックスには`props`を展開せず、`name`を渡して`defaultChecked`をこの配列から決めます。',
  en: '`field.list(field.enum())` becomes a group of checkboxes sharing one `name`. The checked values arrive as an array, and none checked is `[]`. After a failed submission, what was checked is on `props.defaultValue` as an array. Do not spread `props` onto a hand-written checkbox: pass its `name` and set `defaultChecked` from that array.',
});

export const groupMin = message({
  ja: '`field.list()`の`min`や`max`のような個数の制限は、HTMLの属性になりません。`prepareForm`がブラウザで確かめるルールとして導き、文言は`tooFew`と`tooMany`のものを使います。`min`が1つ以上を求めるときは、入力欄の`required`が`true`になります。ラベルの必須の印に使います。',
  en: 'A count bound, the `min` or `max` of `field.list()`, has no HTML attribute. `prepareForm` derives it as a rule the browser runs, worded as `tooFew` and `tooMany`. When `min` asks for at least one, the field’s `required` is `true`; use it for the label’s required marker.',
});

export const filesTitle = message({
  ja: 'ファイル',
  en: 'Files',
});

export const files = message({
  ja: '`field.file()`はファイルの入力欄になり、`accept`はそのまま同じ名前の属性になります。',
  en: '`field.file()` becomes a file control, with `accept` as its attribute.',
});

export const filesServer = message({
  ja: '`accept`はファイルを選ぶときの候補を絞るだけです。ブラウザも`parseForm`も、選ばれたファイルの種類を確かめません。大きさを制限する宣言も無いので、種類と大きさはServer Actionの中で`File`を見て確かめます。',
  en: '`accept` only narrows what the file picker offers. Neither the browser nor `parseForm` checks the type, and no option bounds the size, so check both on the `File` in the Server Action.',
});

export const filesEcho = message({
  ja: '送信に失敗しても、選んだファイルは入力欄に戻りません。ブラウザはファイルの入力欄に値を設定できないためです。',
  en: 'After a failed submission, the chosen file does not come back: no browser lets a value be put into a file control.',
});

export const passwordTitle = message({
  ja: 'パスワード',
  en: 'Passwords',
});

export const password = message({
  ja: '`field.password()`は`type="password"`の入力欄になります。`minLength`などの制約は文字列と同じです。',
  en: '`field.password()` becomes a `type="password"` field. It takes the same constraints as text, such as `minLength`.',
});

export const passwordEcho = message({
  ja: '送信に失敗しても、入力されていた値は`state.values`に含まれません。',
  en: 'After a failed submission, what was typed is left out of `state.values`.',
});
