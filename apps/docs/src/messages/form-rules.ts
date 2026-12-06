import { message } from '@k8ordo/i18n';

export const introduction = message({
  ja: 'パスワードの確認や「却下のときだけ理由を求める」のように、複数の入力欄にまたがる検証をルールとして宣言します。ルールはブラウザとサーバーで同じ判定になります。',
  en: 'Declare checks that span several fields, such as a password confirmation or “a reason only when rejecting”, as rules. A rule gives the same verdict in the browser and on the server.',
});

export const declareTitle = message({
  ja: 'ルールの宣言',
  en: 'Declaring a rule',
});

export const declareRuleCallout = message({
  ja: '入力欄の横にルールを並べる',
  en: 'Rules next to the fields',
});

export const declarePassCallout = message({
  ja: 'ルールも定義と一緒に渡る',
  en: 'The rules travel with the definition',
});

export const declareForm = message({
  ja: 'ルールの配列は、`defineForm`の`fields`の横に`rules`として書きます。ページの描画の中の`prepareForm`も、Server Actionの`parseForm`も、入力欄と一緒にルールを読みます。',
  en: 'Write the array of rules as `rules`, next to `defineForm`’s `fields`. `prepareForm` in the page’s render and `parseForm` in the Server Action read the rules along with the fields.',
});

export const declareData = message({
  ja: 'ルールはデータなので、入力欄の情報と一緒にブラウザへ送られます。',
  en: 'Rules are plain data, so they are sent to the browser with the fields.',
});

export const declareTyped = message({
  ja: 'ルールに書くフィールド名は、`fields`のパスの型で確かめられます。無い名前を書くと型エラーになります。',
  en: 'The field names in a rule are checked against the paths of `fields`. A name the form does not have is a type error.',
});

export const kindsTitle = message({
  ja: '用意されているルール',
  en: 'Available rules',
});

export const kindSameAs = message({
  ja: '`sameAs(field, other, message)`：`field`の値が`other`の値と同じであることを求めます。パスワードの確認に使います。',
  en: '`sameAs(field, other, message)`: `field` must equal `other`. Use it to confirm a password.',
});

export const kindGroupCount = message({
  ja: 'チェックボックスの集まりで選べる個数は、ルールではなく`field.list()`の`min`と`max`で書きます。HTMLの属性にはならないので、`prepareForm`がブラウザで確かめるルールとして導きます。文言は`tooFew`と`tooMany`のものです。',
  en: 'How many boxes of a checkbox group may be checked is the `min` and `max` of its `field.list()`, not a rule. No HTML attribute carries it, so `prepareForm` derives it as a rule the browser runs, worded as `tooFew` and `tooMany`.',
});

export const kindRequiredWhen = message({
  ja: '`requiredWhen(field, when, equals, message)`：`when`の値が`equals`のときだけ、`field`を必須にします。',
  en: '`requiredWhen(field, when, equals, message)`: `field` is required only when `when` is `equals`.',
});

export const sameTitle = message({
  ja: 'ブラウザとサーバーの判定',
  en: 'Browser and server',
});

export const sameEvaluator = message({
  ja: 'ブラウザは入力中のフォームを、サーバーは送信された値を同じ処理で確かめます。',
  en: 'The browser checks the live form and the server checks the submission, with the same evaluator.',
});

export const sameCustomValidity = message({
  ja: 'ブラウザでは、ルールを満たさない入力欄に`setCustomValidity`でエラーを付けます。組み込みの検証と同じ扱いなので、`:user-invalid`に一致します。文言はほかのエラーと同じく入力欄の`error`で受け取ります。',
  en: 'In the browser, a field that fails a rule gets its error through `setCustomValidity`. It behaves like a built-in check: `:user-invalid` matches, and the message comes through the field’s `error` like any other.',
});

export const sameOrder = message({
  ja: '1つの入力欄が複数のルールを満たさないときは、先に宣言したルールの文言を表示します。',
  en: 'When one field fails several rules, the message of the rule declared first is shown.',
});

export const localeTitle = message({
  ja: '文言の翻訳',
  en: 'Translated wording',
});

export const localeFunction = message({
  ja: 'ルールの文言には、文字列の代わりに関数も渡せます。ブラウザで出す文言は、`prepareForm`を呼んだときのロケールで決まります。',
  en: 'A rule’s message can be a function instead of a string. The wording the browser shows is fixed in the locale current when `prepareForm` runs.',
});

export const localeWordsBefore = message({
  ja: '入力欄の`messages`と同じ仕組みなので、`prepareForm`を呼ぶ場所は',
  en: 'It works the same way as a field’s `messages`. Where to call `prepareForm` is covered in ',
});

export const localeWordsAfter = message({
  ja: 'を見てください。',
  en: '.',
});

export const refineTitle = message({
  ja: 'ルールで書けない検証',
  en: 'Checks outside the rules',
});

export const refineServer = message({
  ja: '宣言にもルールにも、関数で値を確かめる書き方はありません。2つのルールで書けない検証は、`parseForm`が通ったあとにServer Actionの中で書きます。',
  en: 'Neither a declaration nor a rule takes a function that checks a value. Write any check the two rules cannot express in the Server Action, after `parseForm` succeeds.',
});

export const refineWhole = message({
  ja: 'エラーを入力欄に付けるときは、`parsed.state`に`errors`を足して返します。送信された値と新しい`token`が残るので、入力した値が戻り、フォーカスがその入力欄に移ります。どの入力欄のものでもないエラーは`formError`で返すと、`form.formError`に入ります。',
  en: 'To put the error on a field, return `parsed.state` with `errors` added. The submitted values and the fresh `token` stay, so the form keeps what was typed and focus moves to that field. An error no field owns goes back as `formError`, and arrives in `form.formError`.',
});

export const refinePitfall = message({
  ja: 'Server Actionの中の検証は、ブラウザでは動きません。入力欄から離れても何も表示されず、送信したあとにサーバーが返したときに初めてエラーになります。',
  en: 'A check in the Server Action does not run in the browser. Leaving the field shows nothing, and the error appears only once the server answers the submission.',
});

export const demoTitle = message({
  ja: '審査フォームのデモ',
  en: 'Review form demo',
});

export const demoDescription = message({
  ja: '「却下」のときだけ理由が必須になり、観点を2つ以上選ぶ必要がある審査フォームです。',
  en: 'A review form where the reason is required only for “Reject”, and at least two aspects must be checked.',
});

export const demoSteps = [
  message({
    ja: '観点を2つ選び、判定で「却下」を選びます。理由を空のまま「送信」を押すと、理由の入力欄にエラーが出ます。',
    en: 'Check two aspects and choose “Reject”. Leave the reason empty and press “Submit”: the reason field shows an error.',
  }),
  message({
    ja: '判定を「承認」に戻すと、理由のエラーは消えます。',
    en: 'Switch back to “Accept”. The error on the reason goes away.',
  }),
  message({
    ja: '観点を1つだけにして送信すると、2つ以上選ぶよう求めるエラーが出ます。',
    en: 'Leave only one aspect checked and submit. The error asks for at least two.',
  }),
] as const;

export const demoLabelDecision = message({
  ja: '判定',
  en: 'Decision',
});

export const demoChoose = message({
  ja: '選んでください',
  en: 'Choose one',
});

export const demoAccept = message({
  ja: '承認',
  en: 'Accept',
});

export const demoReject = message({
  ja: '却下',
  en: 'Reject',
});

export const demoLabelReason = message({
  ja: '理由',
  en: 'Reason',
});

export const demoLabelAspects = message({
  ja: '審査した観点',
  en: 'Aspects reviewed',
});

export const demoAspectContent = message({
  ja: '内容',
  en: 'Content',
});

export const demoAspectStructure = message({
  ja: '構成',
  en: 'Structure',
});

export const demoAspectTiming = message({
  ja: '時間配分',
  en: 'Timing',
});

export const demoSubmit = message({
  ja: '送信',
  en: 'Submit',
});

export const demoSent = message({
  ja: 'この値なら送信できます。',
  en: 'These values can be sent.',
});

export const demoDecisionMissing = message({
  ja: '判定を選んでください',
  en: 'Choose a decision',
});

export const demoReasonRequired = message({
  ja: '却下するときは理由を入力してください',
  en: 'Give a reason when rejecting',
});

export const demoAspectsMin = message({
  ja: '観点を2つ以上選んでください',
  en: 'Check at least two aspects',
});
