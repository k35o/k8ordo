import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: '`field`の関数ごとの入力欄の種類と属性、空のときに読む値の一覧です。ブラウザで確かめない検証と、エラーになる宣言も分かります。',
  en: 'The control and attributes each `field` builder derives, and what an empty control reads as. It also lists the checks the browser skips and the declarations that are rejected.',
});

export const typesTitle = message({
  ja: '入力欄の種類',
  en: 'Control types',
});

export const typesLead = message({
  ja: '`field`の関数ごとに、`props`の`type`は次のとおりです。',
  en: 'The `type` in `props` for each `field` builder:',
});

export const typeString = message({
  ja: '`field.string()`：`type`なし（テキストの入力欄）',
  en: '`field.string()`: no `type` (a text input)',
});

export const typeEmailUrl = message({
  ja: '`field.email()`、`field.url()`、`field.tel()`：`type="email"`、`type="url"`、`type="tel"`',
  en: '`field.email()`, `field.url()`, `field.tel()`: `type="email"`, `type="url"`, `type="tel"`',
});

export const typeDate = message({
  ja: '`field.date()`、`field.time()`：`type="date"`、`type="time"`',
  en: '`field.date()`, `field.time()`: `type="date"`, `type="time"`',
});

export const typeDatetime = message({
  ja: '`field.datetime()`：`type="datetime-local"`',
  en: '`field.datetime()`: `type="datetime-local"`',
});

export const typeNumber = message({
  ja: '`field.number()`、`field.integer()`：`type="number"`',
  en: '`field.number()`, `field.integer()`: `type="number"`',
});

export const typeBoolean = message({
  ja: '`field.boolean()`：`type="checkbox"`と、チェックしたときに送る`value="true"`',
  en: '`field.boolean()`: `type="checkbox"` with `value="true"`, what a checked box submits',
});

export const typeFile = message({
  ja: '`field.file()`：`type="file"`',
  en: '`field.file()`: `type="file"`',
});

export const typePassword = message({
  ja: '`field.password()`：`type="password"`',
  en: '`field.password()`: `type="password"`',
});

export const typeEnum = message({
  ja: '`field.enum([…])`：`type`なし。`<select>`に展開します',
  en: '`field.enum([…])`: no `type`; spread it onto a `<select>`',
});

export const typeEnumArray = message({
  ja: '`field.list(field.enum([…]))`：`type`なし。選択肢ごとのチェックボックスにします',
  en: '`field.list(field.enum([…]))`: no `type`; one checkbox per option',
});

export const typeList = message({
  ja: '選択肢以外の`field.list(…)`：繰り返しの行。`form.fields`の中で`rows`を持ちます',
  en: 'A `field.list(…)` of anything else: repeated rows, held in `rows` in `form.fields`',
});

export const typeObject = message({
  ja: '`field.object({…})`：中の入力欄ごとに、`address.city`のようなパスで扱います',
  en: '`field.object({…})`: a control per field inside it, reached by a path such as `address.city`',
});

export const typesInput = message({
  ja: '`form.fields`は、種類ごとに`props`の型を絞ります。数値は`NumberInput`、真偽値は`CheckboxInput`、ファイルは`FileInput`、チェックボックスの集まりは`CheckboxGroupInput`、それ以外は`FieldInput`です。',
  en: '`form.fields` narrows the type of `props` by kind: `NumberInput` for a number, `CheckboxInput` for a boolean, `FileInput` for a file, `CheckboxGroupInput` for a checkbox group, and `FieldInput` for everything else.',
});

export const attrsTitle = message({
  ja: '制約と属性',
  en: 'Constraints and attributes',
});

export const attrsLead = message({
  ja: '宣言のオプションは、次の属性になります。',
  en: 'Declaration options become these attributes:',
});

export const attrLength = message({
  ja: '文字列の種類の`minLength`、`maxLength`：同じ名前の属性',
  en: '`minLength`, `maxLength` on a text kind: the attributes of the same names',
});

export const attrPattern = message({
  ja: '`pattern`：同じ名前の属性。値全体に当てはまり、`v`フラグの正規表現として読みます',
  en: '`pattern`: the attribute of the same name, matched against the whole value with the `v` flag',
});

export const attrRange = message({
  ja: '数値、日付、時刻の`min`、`max`：同じ名前の属性',
  en: '`min`, `max` on a number, a date or a time: the attributes of the same names',
});

export const attrStep = message({
  ja: '`step`：同じ名前の属性。宣言が無ければ、`field.integer()`は`step="1"`、`field.number()`は`step="any"`',
  en: '`step`: the attribute of the same name. Without one, `field.integer()` gives `step="1"` and `field.number()` gives `step="any"`',
});

export const attrAccept = message({
  ja: '`field.file()`の`accept`：同じ名前の属性',
  en: '`accept` on `field.file()`: the attribute of the same name',
});

export const attrRequired = message({
  ja: '`required: true`：`required`。チェックボックスの集まりには付かず、`min`が個数のルールになります',
  en: '`required: true`: `required`. A checkbox group gets none; its `min` becomes a count rule instead',
});

export const attrDefault = message({
  ja: '`default`：属性にはならず、空欄を読むときの値になります',
  en: '`default`: no attribute; it is what a blank reads as',
});

export const emptyTitle = message({
  ja: '空のときに読む値',
  en: 'Empty values',
});

export const emptyLead = message({
  ja: '`parseForm`は、空の入力欄を次の値として読みます。',
  en: '`parseForm` reads an empty control as these values:',
});

export const emptyText = message({
  ja: 'テキストの入力欄（`string`、`email`、`url`、`tel`、`password`）：`""`',
  en: 'A text control (`string`, `email`, `url`, `tel`, `password`): `""`',
});

export const emptyCheckbox = message({
  ja: 'チェックの無い`field.boolean()`：`false`',
  en: 'An unchecked `field.boolean()`: `false`',
});

export const emptyNothing = message({
  ja: '数値、日付、時刻の空欄と、選ばれていないファイル：`undefined`。ファイル以外は、`default`を宣言していればその値',
  en: 'An empty number, date or time, and a file input with no file: `undefined`, or the declared `default` for all but the file',
});

export const emptyUnselected = message({
  ja: '未選択のラジオと、空の選択肢のままの`<select>`：`undefined`。`default`を宣言していればその値',
  en: 'A radio group with nothing selected, or a `<select>` left on its empty option: `undefined`, or the declared `default`',
});

export const emptyGroup = message({
  ja: 'チェックの無いチェックボックスの集まり：`[]`',
  en: 'A checkbox group with nothing checked: `[]`',
});

export const emptyRequired = message({
  ja: '`required: true`の欄は、空のテキストもチェックの無いボックスも、何も選ばれていない欄も`valueMissing`として拒みます',
  en: 'A field with `required: true` refuses empty text, an unchecked box and an empty choice alike, as `valueMissing`',
});

export const droppedTitle = message({
  ja: 'ブラウザで確かめない検証',
  en: 'Checks the browser skips',
});

export const droppedLead = message({
  ja: '宣言した制約とルールは、ブラウザとサーバーの両方で確かめます。次の検証だけは、ブラウザでは確かめません。',
  en: 'Declared constraints and rules are checked in the browser and on the server alike. Only these are not checked in the browser:',
});

export const droppedGroupMin = message({
  ja: '繰り返し行の中のチェックボックスの集まりの`min`と`max`。行ごとの名前を指すルールが無いので、サーバーだけで確かめます',
  en: '`min` and `max` on a checkbox group inside repeated rows, which no rule can target; they run on the server only',
});

export const droppedTextarea = message({
  ja: '`<textarea>`に展開した欄の`pattern`。`<textarea>`は`pattern`属性を無視します',
  en: '`pattern` on a field drawn as a `<textarea>`, which ignores the attribute',
});

export const droppedTextType = message({
  ja: '`type="text"`で描画した数値の欄の`min`と`max`。ブラウザはテキストの入力欄の範囲を確かめません',
  en: '`min` and `max` on a number drawn as `type="text"`; the browser checks no range on a text input',
});

export const droppedAction = message({
  ja: 'Server Actionの中で書いた検証',
  en: 'Checks written in the Server Action',
});

export const droppedNowhere = message({
  ja: 'ファイルの種類と大きさは、ブラウザも`parseForm`も確かめません。宣言には、関数で値を確かめる検証も、値の変換も、いくつかの形のどれかを受け付けるunionもありません。zodの`.refine()`や`.transform()`で書いていた検証は、Server Actionの中に書きます。',
  en: 'Neither the browser nor `parseForm` checks a file’s type or size. A declaration has no check written as a function, no transform and no union of shapes. What zod’s `.refine()` or `.transform()` did belongs in the Server Action.',
});

export const refusedTitle = message({
  ja: 'エラーになる宣言',
  en: 'Rejected declarations',
});

export const refusedLead = message({
  ja: '次の宣言は、型チェックを通っても`defineForm`がエラーにします。エラー文には入力欄の名前と理由が入ります（例：`defineForm: field "grid" is a list of lists, which no form can submit`）。',
  en: '`defineForm` throws on these declarations, though they pass type checking. The message names the field and the reason, for example `defineForm: field "grid" is a list of lists, which no form can submit`.',
});

export const refusedListOfLists = message({
  ja: 'リストのリスト：`name`が1つに決まりません',
  en: 'A list of lists: there is no single `name` to submit under',
});

export const refusedNested = message({
  ja: '繰り返し行の中のリスト：`name`の添字が1つに決まりません。チェックボックスの集まりは行の1つの欄なので使えます',
  en: 'A list inside a repeated row: the indexes in `name` cannot be determined. A checkbox group is fine, as one field of the row',
});

export const refusedKey = message({
  ja: '`.`や`[`、`]`を含むキー：`name`の中の区切りと区別できません',
  en: 'Keys holding `.` or brackets: they cannot be told apart from the separators in `name`',
});

export const refusedBooleanDefault = message({
  ja: '`field.boolean({ default: true })`：チェックを外しても`false`を送れません',
  en: '`field.boolean({ default: true })`: unchecking the box could never submit `false`',
});

export const refusedBuilder = message({
  ja: '宣言そのものの矛盾は、`field`の関数がその場で`field.<kind>: …`というエラーにします。その種類が取らないオプション、`max`より大きい`min`、値の無い`enum`、`v`フラグで読めない`pattern`、自分の制約に合わない`default`がそうです。',
  en: 'A declaration that contradicts itself throws in the `field` builder where it is written, as `field.<kind>: …`: an option its kind does not take, `min` above `max`, an `enum` with no values, a `pattern` the `v` flag rejects, a `default` its own constraints refuse.',
});

export const notYetTitle = message({
  ja: 'まだできないこと',
  en: 'Not supported yet',
});

export const notYetFiles = message({
  ja: '1つの入力欄で複数のファイルを受け取ること。`field.list(field.file())`は、ファイル1つずつの行の繰り返しになります',
  en: 'Several files in one control. `field.list(field.file())` derives repeated single-file rows',
});

export const notYetRowRules = message({
  ja: '繰り返し行の中の入力欄に、ルールを宣言すること',
  en: 'Rules on fields inside repeated rows',
});

export const notYetMask = message({
  ja: '入力のマスク。値は書き換えられますが、カーソル位置は保ちません',
  en: 'Input masking. The value can be rewritten, but the caret position is not kept',
});
