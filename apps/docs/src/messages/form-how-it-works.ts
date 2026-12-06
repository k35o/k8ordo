import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: '`@k8ordo/form`が入力の検証をいつ、どこで行うかと、保証することとしないことが分かります。',
  en: 'When and where `@k8ordo/form` checks the input, and what it does and does not guarantee.',
});

export const shapeTitle = message({
  ja: '定義の使われ方',
  en: 'Where the definition is read',
});

export const shapeServer = message({
  ja: '定義を読むのは`prepareForm`と`parseForm`で、どちらもサーバーで動きます。定義についてブラウザが受け取るのは、`prepareForm`が返したJSONだけです。',
  en: 'Only `prepareForm` and `parseForm` read the definition, and both run on the server. Of the definition, the browser receives only the JSON `prepareForm` returns.',
});

export const shapeBundle = message({
  ja: 'Client Componentは定義を`import type`で読むだけです。定義のモジュールも、そこからimportする文言の関数も、ブラウザのバンドルに入りません。',
  en: 'A Client Component reads the definition with `import type` only. Neither the definition’s module nor the message functions it imports enter the browser bundle.',
});

export const shapeWhenBefore = message({
  ja: 'ブラウザで出す文言は、`prepareForm`を呼んだときに決まってJSONに入ります。リクエストの言語に合わせる呼び方は',
  en: 'The messages the browser shows are fixed when `prepareForm` runs, and travel in its JSON. How to call it so they follow the request’s language is in ',
});

export const shapeWhenAfter = message({
  ja: 'にあります。',
  en: '.',
});

export const domTitle = message({
  ja: '入力値とstate',
  en: 'Values and state',
});

export const domIntro = message({
  ja: '入力した値はReactのstateに入れず、入力欄から直接読みます。stateに入れるのは、DOMでは表せない次の5つだけです。',
  en: 'Typed values are read from the controls and never copied into React state. State holds only these five things the DOM cannot express.',
});

export const domMessages = message({
  ja: '検証に失敗した入力欄に出す文言',
  en: 'The message to show for a control that failed a check',
});

export const domServerErrors = message({
  ja: 'サーバーが返したエラーのうち、まだ直していないもの',
  en: 'Server errors the user has not fixed yet',
});

export const domRows = message({
  ja: '繰り返し行のそれぞれを見分けるキー',
  en: 'The key that identifies each repeated row',
});

export const domDirty = message({
  ja: '変更の有無を表す1つの真偽値（DOMから読む）',
  en: 'One dirty flag, read back from the DOM',
});

export const domBaseline = message({
  ja: '行の追加や削除を判定するための、描画時の行数',
  en: 'The row counts at render, used to detect added or removed rows',
});

export const domWhy = message({
  ja: '値をstateに入れないので、キーを押すたびに再描画されることはありません。ブラウザのリセットも、アクションのあとにReactが行うリセットも、そのまま働きます。',
  en: 'Since values are not kept in state, typing never re-renders. The browser’s reset and React’s reset after an action both work as they are.',
});

export const noJsTitle = message({
  ja: 'JavaScriptが無いとき',
  en: 'Without JavaScript',
});

export const noJsAttributes = message({
  ja: '`required`や`minLength`などの制約は、サーバーが描画するHTMLの属性に含まれます。JavaScriptが無い環境や読み込み前でも、ブラウザが入力を確かめます。',
  en: 'Constraints such as `required` and `minLength` are attributes in the server-rendered HTML. Without JavaScript, or before it loads, the browser checks the input itself.',
});

export const noJsNoValidate = message({
  ja: 'JavaScriptが読み込まれると、`useForm`がフォームに`noValidate`を付け、同じ検証を定義の文言で行います。`noValidate`はHTMLには書かず、マウント時に付けます。',
  en: 'Once JavaScript loads, `useForm` sets `noValidate` on the form and runs the same checks in the definition’s words. `noValidate` is set on mount and never written into the HTML.',
});

export const noJsEcho = message({
  ja: '送信に失敗したときは、送信した値が入力欄の`defaultValue`として描画し直されます。JavaScriptが無い環境でも、入力した内容は残ります。',
  en: 'After a failed submission, the submitted values are rendered again as each control’s `defaultValue`. Nothing typed is lost, even without JavaScript.',
});

export const wordingTitle = message({
  ja: '文言の選び方',
  en: 'Where the messages come from',
});

export const wordingProbe = message({
  ja: '文言は、値を拒む理由ごとに1つ決まります。理由の名前は`valueMissing`や`tooLong`のように、ブラウザの`ValidityState`と同じです。入力欄の`messages`にその理由の文言があればそれを、無ければ今のロケールの組み込みの文言を使います。',
  en: 'There is one message per reason a value is refused, named after the browser’s `ValidityState` flags, such as `valueMissing` and `tooLong`. A field’s own `messages` win; otherwise the built-in message in the current locale is used.',
});

export const wordingSame = message({
  ja: '`prepareForm`と`parseForm`は同じ場所で文言を選びます。そのため、`messages`に書いた文言も組み込みの文言も、ブラウザとサーバーで同じになります。',
  en: '`prepareForm` and `parseForm` choose the message in the same place, so a message of your own and a built-in one alike read the same in the browser and on the server.',
});

export const requiredTitle = message({
  ja: '`required`の意味',
  en: 'What `required` means',
});

export const requiredRule = message({
  ja: '`required`は、宣言に`required: true`を書いた欄にだけ付きます。空の入力欄は、テキストも数値も`""`を送ります。チェックボックスやラジオボタンは何も送りません。',
  en: '`required` goes only on a field declared with `required: true`. An empty text field and an empty number alike submit `""`, and a checkbox or a radio group left alone submits nothing.',
});

export const requiredExample = message({
  ja: '`parseForm`は、空のテキストを`""`という値として読み、それ以外の空欄を入力が無いものとして読みます。ブラウザと同じ読み方です。上の例で印を付けた行のとおり、`bio`は`""`を、`age`は`undefined`を受け取ります。`required: true`は、どちらの空欄もブラウザとサーバーの両方で拒みます。',
  en: '`parseForm` reads empty text as the value `""`, and any other empty control as nothing entered, as the browser does. Above, the marked `bio` reads as `""` and `age` as `undefined`. `required: true` refuses either blank in the browser and on the server alike.',
});

export const requiredEmptyBefore = message({
  ja: '空のときに入力欄が送る値と、それを読んだ値の一覧は',
  en: 'What each control submits when left empty, and what it reads as, is listed in ',
});

export const requiredEmptyAfter = message({
  ja: 'にあります。',
  en: '.',
});

export const droppedTitle = message({
  ja: 'ブラウザで確かめない検証',
  en: 'Checks the browser skips',
});

export const droppedNone = message({
  ja: '宣言した制約とルールは、ブラウザとサーバーの両方で確かめます。`parseForm`は、入力欄の制約の検証と同じ判定で送信を読むからです。',
  en: 'Declared constraints and rules are checked in the browser and on the server alike: `parseForm` reads a submission with the same verdicts as the controls’ constraint validation.',
});

export const droppedRowGroup = message({
  ja: '例外は、繰り返し行の中のチェックボックスの集まりの個数です。行の中ではルールで指す名前が決まらないので、個数はサーバーだけで確かめます。',
  en: 'The exception is the count of a checkbox group inside repeated rows. A row has no fixed name for a rule to point at, so that count is checked on the server only.',
});

export const droppedRulesBefore = message({
  ja: '宣言とルールで書けない検証は、Server Actionの中で書きます。これはサーバーでしか動きません。書き方は',
  en: 'A check neither a declaration nor a rule can express goes in the Server Action, and runs on the server only. How to write one is in ',
});

export const droppedRulesAfter = message({
  ja: 'にあります。',
  en: '.',
});

export const refuseTitle = message({
  ja: 'エラーになる宣言',
  en: 'Rejected declarations',
});

export const refuseShapes = message({
  ja: '`defineForm`は、どの入力欄でも送れない形をエラーにします。リストのリストや、繰り返し行の中のリストがそうです。`.`や`[`、`]`を含むキーと、`default: true`の真偽値もエラーになります。',
  en: '`defineForm` throws on a shape no control can submit, such as a list of lists or a list inside a repeated row. So does a key holding `.`, `[` or `]`, and a boolean whose `default` is `true`.',
});

export const refuseWhen = message({
  ja: 'どれも型チェックは通りますが、`defineForm`を呼んだ時点でエラーになります。入力を読み違えるフォームを作らないためです。`max`より大きい`min`のような宣言の矛盾は、`field`の関数がその場でエラーにします。',
  en: 'Each passes type checking, and throws when `defineForm` runs, rather than build a form that would misread the input. A declaration that contradicts itself, such as `min` above `max`, throws in the `field` builder where it is written.',
});

export const refuseListBefore = message({
  ja: 'エラーになる宣言の一覧は',
  en: 'The full list of rejected declarations is in ',
});

export const refuseListAfter = message({
  ja: 'にあります。',
  en: '.',
});

export const guaranteesTitle = message({
  ja: '保証すること',
  en: 'Guarantees',
});

export const guaranteeClient = message({
  ja: 'ブラウザで動く`useForm`は、`prepareForm`が返したJSONだけで動き、定義を読み込みません。',
  en: '`useForm`, which runs in the browser, works from the JSON `prepareForm` returns and never loads the definition.',
});

export const guaranteeTyping = message({
  ja: 'キーを押すたびにフォームが再描画されることはありません。',
  en: 'Typing does not re-render the form on every keystroke.',
});

export const guaranteeNoJs = message({
  ja: 'JavaScriptが無くても、制約の属性に合わない送信はブラウザで止まります。',
  en: 'Without JavaScript, the browser still stops a submission that breaks a constraint attribute.',
});

export const guaranteeEcho = message({
  ja: '送信に失敗すると、送信した値が入力欄に戻ります。`field.password()`と`field.file()`の値は戻しません。',
  en: 'After a failed submission, the submitted values come back into the controls. A `field.password()` or a `field.file()` is never echoed.',
});

export const guaranteeWording = message({
  ja: 'ブラウザで出す文言は、同じ検証でサーバーが返す文言と同じです。',
  en: 'The browser shows the same message the server returns for the same check.',
});

export const guaranteeRequired = message({
  ja: '空の入力欄について、ブラウザの`required`と`parseForm`は同じ判断をします。',
  en: 'For an empty control, the browser’s `required` and `parseForm` reach the same verdict.',
});

export const guaranteeServerReads = message({
  ja: '`parseForm`は、ブラウザの制約の検証と同じ判定で送信を読みます。ブラウザの検証を飛ばした送信にも、同じ理由と同じ文言で答えます。',
  en: '`parseForm` reads a submission with the browser’s constraint validation verdicts. A submission that skipped the browser’s checks gets the same refusal, in the same words.',
});

export const guaranteeRefuse = message({
  ja: 'どの入力欄でも送れない形は、`defineForm`を呼んだ時点でエラーになります。',
  en: '`defineForm` throws as soon as it receives a shape no control can submit.',
});

export const nonGuaranteesTitle = message({
  ja: '保証しないこと',
  en: 'Not guaranteed',
});

export const nonGuaranteeAction = message({
  ja: 'Server Actionの中に書いた検証は、ブラウザでは確かめません。',
  en: 'Checks written in the Server Action never run in the browser.',
});

export const nonGuaranteeBeforeJs = message({
  ja: 'JavaScriptが読み込まれるまでは、ルールを確かめません。エラーはブラウザ自身の文言で知らせます。',
  en: 'Until JavaScript loads, rules are not checked, and the messages are the browser’s own.',
});

export const nonGuaranteeFileType = message({
  ja: 'ファイルの種類と大きさは、ブラウザも`parseForm`も確かめません。',
  en: 'Neither the browser nor `parseForm` checks a file’s type or size.',
});

export const nonGuaranteeFile = message({
  ja: '選んだファイルは、送信に失敗すると入力欄に戻りません。',
  en: 'A chosen file does not come back into its control after a failed submission.',
});
