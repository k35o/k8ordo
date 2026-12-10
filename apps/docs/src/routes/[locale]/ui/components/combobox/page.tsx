import { text } from '@k8ordo/i18n';
import { Combobox } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import { ComboboxAsyncPreview } from '../../../../../demos/ui/components/combobox-previews';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/combobox.module.css';

const PREFECTURES = [
  { value: 'hokkaido', label: 'Hokkaido' },
  { value: 'tokyo', label: 'Tokyo' },
  { value: 'kanagawa', label: 'Kanagawa' },
  { value: 'aichi', label: 'Aichi' },
  { value: 'kyoto', label: 'Kyoto' },
  { value: 'osaka', label: 'Osaka' },
  { value: 'fukuoka', label: 'Fukuoka' },
];

const ASYNC_EXAMPLE = `<Combobox
  aria-label="City"
  name="city"
  search={async (query, { signal }) => {
    const response = await fetch(
      \`/api/cities?q=\${encodeURIComponent(query)}\`,
      { signal },
    );
    return response.json();
  }}
/>`;

const FORM_EXAMPLE = `// address-definition.ts
export const addressForm = defineForm({
  fields: {
    prefecture: field.enum(['hokkaido', 'tokyo', 'osaka'], {
      required: true,
    }),
  },
});

// address-form.tsx
const { prefecture } = form.fields;

<FormControl
  errorText={prefecture.error}
  label="Prefecture"
  required={prefecture.required}
  renderInput={(props) => (
    <Combobox {...props} {...prefecture.props} options={prefectures} />
  )}
/>`;

export default function ComboboxPage() {
  return (
    <ComponentPage
      description={pages.Combobox.description()}
      importCode="import { Combobox } from '@k8ordo/ui';"
      name="Combobox"
      story="components-form-combobox--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '入力すると一覧が開きます。値が変わるのは、クリックか`Enter`で候補を選んだときだけです。入力の途中でフォーカスを外すと、選んだ候補の表示名に戻ります。空にしてフォーカスを外すと、選択が外れます。`↓`と`↑`で一覧を開いて移動し、`Alt+↓`は開くだけです。`Escape`で閉じ、もう一度押すと入力した文字が消えます。複数を選ぶなら`Autocomplete`を使います。',
              en: 'Typing opens the list. The value changes only when an option is picked with a click or `Enter`. Blurring in the middle of typing puts the chosen label back. Blurring an empty field clears the choice. `↓` and `↑` open the list and move through it; `Alt+↓` only opens it. `Escape` closes it, and pressed again drops what was typed. To pick several, use `Autocomplete`.',
            })}
          </Rich>
        </p>
        <ComponentPreview code='<Combobox aria-label="Prefecture" name="prefecture" options={prefectures} />'>
          <div className={styles.frame}>
            <Combobox
              aria-label="Prefecture"
              name="prefecture"
              options={PREFECTURES}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サーバーへの問い合わせ',
          en: 'Searching a server',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`search`を渡すと、入力するたびに呼ばれて候補を受け取ります。入力し直すと前の呼び出しの`signal`が中断されるので、`fetch`に渡してください。検索している間は、一覧に`aria-busy`が付きます。失敗と0件は一覧に表示し、読み上げでも知らせます。`options`は入力する前に見せる候補になります。',
              en: 'With `search`, each keystroke calls it for the options. Typing again aborts the previous call’s `signal`, so pass it on to `fetch`. While a search runs, the list has `aria-busy`. A failure and an empty result are shown in the list and announced. `options` becomes what is shown before anything is typed.',
            })}
          </Rich>
        </p>
        <ComponentPreview code={ASYNC_EXAMPLE}>
          <ComboboxAsyncPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '`@k8ordo/form`との併用',
          en: 'With `@k8ordo/form`',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`field.enum()`から作った`input`をそのまま展開できます。選んだ値は見えない`<select>`で送られるので、`required`やルールがそのまま効きます。フォームのリセットと、送信に失敗したときのフォーカスの移動も働きます。',
              en: 'Spread the `input` derived from `field.enum()` as it is. The choice submits through a hidden `<select>`, so `required` and the rules apply to it. A form’s reset, and moving focus after a failed submission, work too.',
            })}
          </Rich>
        </p>
        <CodeBlock code={FORM_EXAMPLE} lang="tsx" />
      </ComponentExample>
    </ComponentPage>
  );
}
