import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: '登壇の申し込みフォームを例に、入力欄を`defineForm`に1度だけ宣言し、入力欄の属性とサーバーでの検証をそこから作ります。',
  en: 'Build a talk submission form: declare its fields once with `defineForm`, then derive the input attributes and the server-side validation from that definition.',
});

export const installTitle = message({
  ja: 'インストール',
  en: 'Install',
});

export const serverOnly = message({
  ja: '定義を読む`prepareForm`と`parseForm`はサーバーで動き、`useForm`はClient Componentで動きます。',
  en: '`prepareForm` and `parseForm` read the definition on the server, and `useForm` runs in a Client Component.',
});

export const localeNote = message({
  ja: 'エラーの文言は、日本語と英語を組み込みで持っています。`@k8ordo/i18n`を使うアプリでは今のロケールの文言を、使わないアプリでは英語の文言を表示します。',
  en: 'The error messages are built in, in Japanese and English. An application on `@k8ordo/i18n` shows them in the current locale, and one without it shows the English ones.',
});

export const schemaTitle = message({
  ja: 'フォームの定義',
  en: 'Defining the form',
});

export const schemaFields = message({
  ja: '入力欄ごとに、種類と制約を`field`で宣言します。その宣言を`defineForm`の`fields`にまとめたものが、フォームの定義です。',
  en: 'Declare each field’s kind and constraints with `field`, and gather the declarations in `defineForm`’s `fields`. The result is the form’s definition.',
});

export const schemaNumbers = message({
  ja: 'フォームは数値も文字列として送ります。`field.integer()`は送られた文字列を整数として読むので、変換を書く必要はありません。',
  en: 'A form submits numbers as strings too. `field.integer()` reads the submitted string as a whole number, so there is no conversion to write.',
});

export const schemaMessages = message({
  ja: 'エラーの文言は、拒む理由ごとに組み込みのものを使います。変えたいものだけを欄の`messages`に書きます。`typeMismatch`は、URLの形をしていない値を拒むときの文言です。',
  en: 'Each refusal uses the built-in message. Write `messages` on a field only for the ones to change: `typeMismatch` is the message for a value that is not a URL.',
});

export const deriveTitle = message({
  ja: '入力欄の属性',
  en: 'Input attributes',
});

export const deriveCallout = message({
  ja: 'リクエストごとに描画の中で作る',
  en: 'Built in the render, per request',
});

export const deriveFields = message({
  ja: 'Server Componentの描画の中で、`prepareForm`に定義を渡します。入力欄に付ける`required`や`maxlength`などの属性と、エラーの文言が作られます。',
  en: 'Hand the definition to `prepareForm` in a Server Component’s render. It builds the attributes for each input, such as `required` and `maxlength`, along with the error messages.',
});

export const deriveJson = message({
  ja: '戻り値はJSONなので、propsとしてClient Componentに渡せます。文言はその時点のロケールで文字列になります。',
  en: 'The result is plain JSON, so it can go to a Client Component as props. The messages are turned into strings in the locale of that render.',
});

export const actionTitle = message({
  ja: '送信の検証',
  en: 'Validating the submission',
});

export const actionParse = message({
  ja: '送信はServer Actionで受け取り、`parseForm`に同じ定義と`formData`を渡します。',
  en: 'A Server Action receives the submission and hands the same definition and the `formData` to `parseForm`.',
});

export const actionResult = message({
  ja: '検証に通ると、`parsed.data`に型の付いた値が入ります。通らないときは`parsed.state`を返します。エラーと入力した値がフォームに戻り、最初にエラーになった入力欄にフォーカスが移ります。',
  en: 'When it passes, `parsed.data` holds the typed values. When it fails, return `parsed.state`. The errors and the values the user entered go back to the form, and focus moves to the first field with an error.',
});

export const actionRedirectBefore = message({
  ja: '保存のあとの移動は`@k8ordo/framework/server`の`redirect()`で行います。詳しくは',
  en: 'After saving, move on with `redirect()` from `@k8ordo/framework/server`. See ',
});

export const actionRedirectAfter = message({
  ja: 'を見てください。',
  en: '.',
});

export const formTitle = message({
  ja: 'フォームの描画',
  en: 'Rendering the form',
});

export const formTypeCallout = message({
  ja: '定義の型から、`form.fields`の形と入力欄の型が決まる',
  en: 'The shape of `form.fields` and the input types follow the definition’s type',
});

export const formHookCallout = message({
  ja: '入力欄の属性と、Server Actionが返したstate',
  en: 'The derived fields and the state the Server Action returned',
});

export const formPropsCallout = message({
  ja: '`<form>`にだけ展開する',
  en: 'Spread onto the `<form>` only',
});

export const formType = message({
  ja: 'propsの型は`PreparedForm<typeof talkForm>`と書きます。`prepareForm(talkForm)`が返す型と同じなので、`form.fields`の形も、各欄の`props`の型も、定義から決まります。定義は`import type`で読むので、定義のモジュールはバンドルに入りません。',
  en: 'Type the prop as `PreparedForm<typeof talkForm>`. It is the type `prepareForm(talkForm)` returns, so the shape of `form.fields` and each field’s `props` type follow the definition. The definition is read with `import type`, so its module stays out of the bundle.',
});

export const formHook = message({
  ja: '`useActionState`にServer Actionを渡します。propsの`prepared`と、返ってくる`state`を`useForm`に渡します。各欄は`form.fields`から取り出します。',
  en: 'Pass the Server Action to `useActionState`. Then pass the `prepared` prop and the `state` it returns to `useForm`, and take each field from `form.fields`.',
});

export const formSpread = message({
  ja: '`form.props`は`<form>`に、各欄の`props`は対応する入力欄に展開します。エラーは`error`に入るので、入力欄のすぐ近くに表示します。',
  en: 'Spread `form.props` onto the `<form>`, and each field’s `props` onto its control. The error is in `error`; show it right next to the control.',
});

export const formDom = message({
  ja: '入力した値はReactのstateで管理しないので、キーを押すたびに再描画されることはありません。入力欄を1つずつ登録する手順もありません。',
  en: 'The typed values are not kept in React state, so typing never re-renders the form. There is no per-field registration either.',
});

export const tryTitle = message({
  ja: '申し込みのデモ',
  en: 'Talk form demo',
});

export const tryDescription = message({
  ja: 'ここまでで作ったフォームです。送信先が無いので、送信できる値になった時点で止まります。',
  en: 'The form built above. With nowhere to send it, it stops once the values are valid.',
});

export const trySteps = [
  message({
    ja: '何も入力せずに「申し込む」を押します。最初の欄にフォーカスが移り、エラーが表示されます。',
    en: 'Press “Submit” with nothing filled in. Focus moves to the first field, and each field’s error appears.',
  }),
  message({
    ja: '「イベントのURL」に`example`と入力して欄から離れます。「イベントのURLを入力してください」と表示されます。',
    en: 'Type `example` into “Event URL” and leave the field. “Enter the event URL” appears.',
  }),
  message({
    ja: '「長さ（分）」に`90`と入力して欄から離れます。「60分以下にしてください」と表示されます。',
    en: 'Type `90` into “Length (minutes)” and leave the field. “Make it 60 minutes or less” appears.',
  }),
] as const;

export const tryLabelTitle = message({
  ja: 'タイトル',
  en: 'Title',
});

export const tryLabelEventUrl = message({
  ja: 'イベントのURL',
  en: 'Event URL',
});

export const tryLabelMinutes = message({
  ja: '長さ（分）',
  en: 'Length (minutes)',
});

export const trySubmit = message({
  ja: '申し込む',
  en: 'Submit',
});

export const trySent = message({
  ja: 'この値なら送信できます。',
  en: 'These values can be sent.',
});

export const tryErrorTitle = message({
  ja: 'タイトルを入力してください',
  en: 'Enter a title',
});

export const tryErrorTitleLong = message({
  ja: 'タイトルは120文字までです',
  en: 'Keep the title to 120 characters',
});

export const tryErrorEventUrl = message({
  ja: 'イベントのURLを入力してください',
  en: 'Enter the event URL',
});

export const tryErrorMinutes = message({
  ja: '長さを分で入力してください',
  en: 'Enter the length in minutes',
});

export const tryErrorMinutesMin = message({
  ja: '5分以上にしてください',
  en: 'Make it at least 5 minutes',
});

export const tryErrorMinutesMax = message({
  ja: '60分以下にしてください',
  en: 'Make it 60 minutes or less',
});
