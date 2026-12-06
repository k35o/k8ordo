import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
  en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
});

export const missingTitle = message({
  ja: '`parseForm: the submission has no entry for these fields`',
  en: '`parseForm: the submission has no entry for these fields`',
});

export const missingCause = message({
  ja: '定義にある入力欄の名前が送信された`FormData`に無いと、`parseForm`がこのエラーになります。多くの場合、その入力欄に`props`を展開していないか、条件によって入力欄を描画していないのが原因です。',
  en: '`parseForm` throws this error when a field in the definition is not in the submitted `FormData`. Usually its `props` was not spread, or the field is not rendered under some condition.',
});

export const missingFix = message({
  ja: 'すべての入力欄に`props`を展開します。チェックしていないチェックボックスは`false`、何も選んでいないラジオボタンは値が無いもの、何もチェックしていないチェックボックスの集まりは`[]`として読みます。どれもこのエラーにはなりません。',
  en: 'Spread `props` onto every field. An unchecked checkbox reads as `false`, a radio group with nothing selected as no value, and a checkbox group with nothing checked as `[]`. None of them raises this error.',
});

export const optionalTitle = message({
  ja: '`minLength`があっても通る空欄',
  en: 'Empty field accepted despite `minLength`',
});

export const optionalCause = message({
  ja: '空のテキスト欄は`""`を送ります。`minLength`は、ブラウザの`minlength`属性と同じく空欄には当てはまりません。`parseForm`も同じ判定をします。',
  en: 'An empty text field submits `""`. Like the browser’s `minlength` attribute, `minLength` does not apply to a blank, and `parseForm` agrees.',
});

export const optionalFix = message({
  ja: '空欄を拒むときは`required: true`を付けます。空欄は許し、入力したときだけ長さを求めるなら、`minLength`だけで足ります。',
  en: 'To refuse a blank, add `required: true`. To allow a blank and ask for a length only once something is typed, `minLength` alone is enough.',
});

export const noWordsTitle = message({
  ja: '`prepareForm: no words for "fr"`',
  en: '`prepareForm: no words for "fr"`',
});

export const noWordsCause = message({
  ja: '今のロケールの文言が、組み込みにも登録した辞書にもありません。組み込みの文言は日本語と英語だけです。`en-US`のような地域付きのタグは`en`の文言を使います。',
  en: 'Neither the built-in messages nor a registered dictionary cover the current locale. The built-in ones are Japanese and English only; a regional tag such as `en-US` uses `en`’s.',
});

export const noWordsFix = message({
  ja: 'そのロケールの辞書（`Messages`）を、`@k8ordo/form/i18n`の`registerMessages`で登録します。サーバーとブラウザの両方が読み込むモジュールで呼びます。',
  en: 'Register a dictionary (`Messages`) for that locale with `registerMessages` from `@k8ordo/form/i18n`, in a module both the server and the browser import.',
});

export const radioTitle = message({
  ja: '復元されないラジオボタンの選択',
  en: 'Radio selection not restored',
});

export const radioCause = message({
  ja: '自分で書いた`<input type="radio">`に、enumのフィールドの`props`をそのまま展開しています。送信のあとは`props`の`defaultValue`に前回の選択が入ります。これが各ラジオボタンの`value`と衝突し、選択が復元されません。',
  en: 'The enum’s `props` is spread whole onto a hand-written `<input type="radio">`. After a submission, `props` carries the previous choice as `defaultValue`. That collides with each radio’s own `value`, so no selection is restored.',
});

export const radioFix = message({
  ja: '`props`からは`name`と`required`だけを渡します。`defaultChecked`は、`state.values`の値と選択肢を比べて決めます。',
  en: 'Take only `name` and `required` from `props`. Set `defaultChecked` per option by comparing it with the value in `state.values`.',
});

export const focusTitle = message({
  ja: '2回目の失敗で動かないフォーカス',
  en: 'Focus not moving on a repeated failure',
});

export const focusCause = message({
  ja: '`useForm`は、受け取った`state`を中身と`token`で見分けます。自分で組み立てた`state`に新しい`token`が無いと、同じ内容の2回目の失敗は前と同じ応答とみなされます。',
  en: '`useForm` tells responses apart by their content and `token`. A hand-built `state` without a fresh `token` makes a second identical failure look like the same response.',
});

export const focusFix = message({
  ja: '`parseForm`が返した`state`をそのまま返します。自分で組み立てるときは、毎回新しい`token`を入れます。',
  en: 'Return the `state` from `parseForm` unchanged. When building one by hand, give it a fresh `token` every time.',
});

export const hiddenTitle = message({
  ja: '隠れたステップへのフォーカス',
  en: 'Focus on a hidden step',
});

export const hiddenCause = message({
  ja: '`hidden`の付いたステップの中の入力欄は、フォーカスを受け取れません。',
  en: 'A field inside a `hidden` step cannot take focus.',
});

export const hiddenFix = message({
  ja: '新しい`state`を受け取ったら、描画の中でエラーのある最初のステップへ切り替えます。手順は',
  en: 'When a new `state` arrives, switch during render to the first step holding an error. The steps are in ',
});

export const see = message({
  ja: 'を見てください。',
  en: '.',
});

export const causeLabel = message({
  ja: '原因',
  en: 'Cause',
});

export const fixLabel = message({
  ja: '直し方',
  en: 'Fix',
});
