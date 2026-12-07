import { text } from '@k8ordo/i18n';
import { Anchor, ColorPicker, Heading, Separator } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  importTitle,
  propsTitle,
  storybookLink,
  usageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import {
  ColorPickerControlledPreview,
  SWATCHES,
} from '../../../../../demos/ui/components/color-picker-previews';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/color-picker.module.css';

const SWATCHES_CODE = `const swatches = [
  { value: '#0d9488', label: 'Teal' },
  { value: '#2563eb', label: 'Blue' },
  { value: '#f97316', label: 'Orange' },
  { value: '#e11d48', label: 'Rose' },
  { value: '#171717', label: 'Black' },
];`;

const FORM_EXAMPLE = `// theme-definition.ts
export const themeForm = defineForm({
  fields: {
    accent: field.string({ required: true, pattern: '#[0-9a-f]{6}' }),
  },
});

// theme-form.tsx
const { accent } = form.fields;

<FormControl
  errorText={accent.error}
  label="Accent color"
  required={accent.required}
  renderInput={(props) => <ColorPicker {...props} {...accent.props} />}
/>`;

export default function ColorPickerPage() {
  return (
    <div className={page.page}>
      <PageTitle name="ColorPicker" />
      <div className={page.stack}>
        <Heading level="h1">ColorPicker</Heading>
        <p className={page.lead}>
          <Rich>{pages.ColorPicker.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-color-picker--default`}
            openInNewTab
          >
            <Rich>{storybookLink()}</Rich>
          </Anchor>
        </div>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{importTitle()}</Rich>
        </Heading>
        <CodeBlock code="import { ColorPicker } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`name`はテキストの入力欄に付きます。つまみや見本で選んだ色はこの入力欄に書き込まれ、`input`イベントが発火します。入力欄の横の色を押すと、ブラウザの色の選択が開きます。そこで選んだ色も同じように入力欄に入ります。入力している間は、6桁そろうまで色として扱いません。フォーカスを外したときと`Enter`で、小文字の`#rrggbb`にそろえます。3桁の`#f80`もそこで6桁に広げます。',
                en: '`name` goes on a text input. A color picked with the sliders or a swatch is written into it, and an `input` event fires. Pressing the color chip beside the input opens the browser’s own color picker, and a color chosen there goes into the input the same way. While typing, the text counts as a color only once it has six digits. On blur and on `Enter` it is tidied to lowercase `#rrggbb`, and a three-digit `#f80` is expanded.',
              })}
            </Rich>
          </p>
          <ComponentPreview code='<ColorPicker aria-label="Accent color" defaultValue="#0d9488" name="accent" />'>
            <div className={styles.frame}>
              <ColorPicker
                aria-label="Accent color"
                defaultValue="#0d9488"
                name="accent"
              />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '見本', en: 'Swatches' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '見本はそれぞれ`label`を名前に持つトグルボタンです。今の色と同じ見本が押された状態になります。',
                en: 'Each swatch is a toggle button named by its `label`. The one matching the current color is pressed.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`${SWATCHES_CODE}

<ColorPicker
  aria-label="Accent color"
  defaultValue="#f97316"
  swatches={swatches}
/>`}
          >
            <div className={styles.frame}>
              <ColorPicker
                aria-label="Accent color"
                defaultValue="#f97316"
                swatches={SWATCHES}
              />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '制御モード', en: 'Controlled' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: "`onChange`は`#rrggbb`を受け取ります。入力欄を空にしたときは`''`です。",
                en: "`onChange` receives `#rrggbb`, or `''` when the field is emptied.",
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`const [color, setColor] = useState('#2563eb');

<ColorPicker
  aria-label="Accent color"
  onChange={setColor}
  swatches={swatches}
  value={color}
/>`}
          >
            <ColorPickerControlledPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview code='<ColorPicker aria-label="Accent color" defaultValue="#0d9488" disabled />'>
            <div className={styles.frame}>
              <ColorPicker
                aria-label="Accent color"
                defaultValue="#0d9488"
                disabled
              />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '`@k8ordo/form`との組み合わせ',
                en: 'With `@k8ordo/form`',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`prepareForm`が作った`props`をそのまま展開できます。宣言の`pattern`はそのまま渡り、組み込みの`#[0-9a-fA-F]{6}`を置き換えます。変更の有無とルール、エラーの解除、リセットもそのまま働きます。',
                en: 'Spread the `props` that `prepareForm` derives as it is. A `pattern` in the declaration arrives as it is and replaces the built-in `#[0-9a-fA-F]{6}`. Dirty state, rules, clearing an error and reset all work as they are.',
              })}
            </Rich>
          </p>
          <CodeBlock code={FORM_EXAMPLE} lang="tsx" />
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('ColorPicker')}
          items={propsOf('ColorPicker')}
          messagesNote
        />
      </section>
    </div>
  );
}
