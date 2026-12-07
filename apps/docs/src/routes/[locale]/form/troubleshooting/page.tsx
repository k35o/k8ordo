import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';
import type { SitePath } from '../../../../links';

type Symptom = {
  id: string;
  title: string;
  cause: string;
  fix: string;
  see?: SitePath;
};

export default function FormTroubleshootingPage() {
  const symptoms: readonly Symptom[] = [
    {
      id: 'missing',
      title: text({
        ja: '`parseForm: the submission has no entry for these fields`',
        en: '`parseForm: the submission has no entry for these fields`',
      }),
      cause: text({
        ja: '定義にある入力欄の名前が送信された`FormData`に無いと、`parseForm`がこのエラーになります。多くの場合、その入力欄に`props`を展開していないか、条件によって入力欄を描画していないのが原因です。',
        en: '`parseForm` throws this error when a field in the definition is not in the submitted `FormData`. Usually its `props` was not spread, or the field is not rendered under some condition.',
      }),
      fix: text({
        ja: 'すべての入力欄に`props`を展開します。チェックしていないチェックボックスは`false`、何も選んでいないラジオボタンは値が無いもの、何もチェックしていないチェックボックスの集まりは`[]`として読みます。どれもこのエラーにはなりません。',
        en: 'Spread `props` onto every field. An unchecked checkbox reads as `false`, a radio group with nothing selected as no value, and a checkbox group with nothing checked as `[]`. None of them raises this error.',
      }),
    },
    {
      id: 'optional',
      title: text({
        ja: '`minLength`があっても通る空欄',
        en: 'Empty field accepted despite `minLength`',
      }),
      cause: text({
        ja: '空のテキスト欄は`""`を送ります。`minLength`は、ブラウザの`minlength`属性と同じく空欄には当てはまりません。`parseForm`も同じ判定をします。',
        en: 'An empty text field submits `""`. Like the browser’s `minlength` attribute, `minLength` does not apply to a blank, and `parseForm` agrees.',
      }),
      fix: text({
        ja: '空欄を拒むときは`required: true`を付けます。空欄は許し、入力したときだけ長さを求めるなら、`minLength`だけで足ります。',
        en: 'To refuse a blank, add `required: true`. To allow a blank and ask for a length only once something is typed, `minLength` alone is enough.',
      }),
    },
    {
      id: 'no-words',
      title: text({
        ja: '`prepareForm: no words for "fr"`',
        en: '`prepareForm: no words for "fr"`',
      }),
      cause: text({
        ja: '今のロケールの文言が、組み込みにも登録した辞書にもありません。組み込みの文言は日本語と英語だけです。`en-US`のような地域付きのタグは`en`の文言を使います。',
        en: 'Neither the built-in messages nor a registered dictionary cover the current locale. The built-in ones are Japanese and English only; a regional tag such as `en-US` uses `en`’s.',
      }),
      fix: text({
        ja: 'そのロケールの辞書（`Messages`）を、`@k8ordo/form/i18n`の`registerMessages`で登録します。サーバーとブラウザの両方が読み込むモジュールで呼びます。',
        en: 'Register a dictionary (`Messages`) for that locale with `registerMessages` from `@k8ordo/form/i18n`, in a module both the server and the browser import.',
      }),
    },
    {
      id: 'radio',
      title: text({
        ja: '復元されないラジオボタンの選択',
        en: 'Radio selection not restored',
      }),
      cause: text({
        ja: '自分で書いた`<input type="radio">`に、enumのフィールドの`props`をそのまま展開しています。送信のあとは`props`の`defaultValue`に前回の選択が入ります。これが各ラジオボタンの`value`と衝突し、選択が復元されません。',
        en: 'The enum’s `props` is spread whole onto a hand-written `<input type="radio">`. After a submission, `props` carries the previous choice as `defaultValue`. That collides with each radio’s own `value`, so no selection is restored.',
      }),
      fix: text({
        ja: '`props`からは`name`と`required`だけを渡します。`defaultChecked`は、`state.values`の値と選択肢を比べて決めます。',
        en: 'Take only `name` and `required` from `props`. Set `defaultChecked` per option by comparing it with the value in `state.values`.',
      }),
    },
    {
      id: 'focus',
      title: text({
        ja: '2回目の失敗で動かないフォーカス',
        en: 'Focus not moving on a repeated failure',
      }),
      cause: text({
        ja: '`useForm`は、受け取った`state`を中身と`token`で見分けます。自分で組み立てた`state`に新しい`token`が無いと、同じ内容の2回目の失敗は前と同じ応答とみなされます。',
        en: '`useForm` tells responses apart by their content and `token`. A hand-built `state` without a fresh `token` makes a second identical failure look like the same response.',
      }),
      fix: text({
        ja: '`parseForm`が返した`state`をそのまま返します。自分で組み立てるときは、毎回新しい`token`を入れます。',
        en: 'Return the `state` from `parseForm` unchanged. When building one by hand, give it a fresh `token` every time.',
      }),
    },
    {
      id: 'hidden',
      title: text({
        ja: '隠れたステップへのフォーカス',
        en: 'Focus on a hidden step',
      }),
      cause: text({
        ja: '`hidden`の付いたステップの中の入力欄は、フォーカスを受け取れません。',
        en: 'A field inside a `hidden` step cannot take focus.',
      }),
      fix: text({
        ja: '新しい`state`を受け取ったら、描画の中でエラーのある最初のステップへ切り替えます。手順は',
        en: 'When a new `state` arrives, switch during render to the first step holding an error. The steps are in ',
      }),
      see: '/:locale/form/multi-step',
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
        en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
      })}
      path="/:locale/form/troubleshooting"
    >
      {symptoms.map((symptom) => (
        <DocSection id={symptom.id} key={symptom.id} title={symptom.title}>
          <Heading level="h3">{text({ ja: '原因', en: 'Cause' })}</Heading>
          <p>
            <Rich>{symptom.cause}</Rich>
          </p>
          <Heading level="h3">{text({ ja: '直し方', en: 'Fix' })}</Heading>
          <p>
            <Rich>{symptom.fix}</Rich>
            {symptom.see !== undefined && (
              <>
                <PageLink path={symptom.see} />
                <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
              </>
            )}
          </p>
        </DocSection>
      ))}
    </DocPage>
  );
}
