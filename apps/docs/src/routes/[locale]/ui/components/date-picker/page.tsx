import { text } from '@k8ordo/i18n';
import { Anchor, DatePicker, Heading, Separator } from '@k8ordo/ui';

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
import { DatePickerControlledPreview } from '../../../../../demos/ui/components/date-previews';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/date-picker.module.css';

const FORM_EXAMPLE = `// booking-definition.ts
export const bookingForm = defineForm({
  fields: { checkIn: field.date({ required: true }) },
});

// booking-form.tsx
const { checkIn } = form.fields;

<FormControl
  errorText={checkIn.error}
  label="Check-in"
  required={checkIn.required}
  renderInput={(props) => <DatePicker {...props} {...checkIn.props} />}
/>`;

export default function DatePickerPage() {
  return (
    <div className={page.page}>
      <PageTitle name="DatePicker" />
      <div className={page.stack}>
        <Heading level="h1">DatePicker</Heading>
        <p className={page.lead}>
          <Rich>{pages.DatePicker.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-date-picker--default`}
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
        <CodeBlock code="import { DatePicker } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code='<DatePicker aria-label="Check-in" defaultValue="2026-09-25" name="checkIn" />'>
            <div className={styles.frame}>
              <DatePicker
                aria-label="Check-in"
                defaultValue="2026-09-25"
                name="checkIn"
              />
            </div>
          </ComponentPreview>
          <p className={styles.note}>
            <Rich>
              {text({
                ja: 'Firefoxは日付の入力欄の中に自前のカレンダーのボタンを描き、それを消す方法がありません。そのためFirefoxでは、カレンダーのボタンが2つ並びます。',
                en: 'Firefox draws its own calendar button inside every date input and offers no way to hide it. So in Firefox the field shows two calendar buttons.',
              })}
            </Rich>
          </p>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '制御モード', en: 'Controlled' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: "`changeAction`は値を受け取ります。`YYYY-MM-DD`で、空なら`''`です。カレンダーで選んだときも、入力したときも同じです。返したPromiseを待つ間、欄は読み取り専用になります。",
                en: "`changeAction` receives the value: `YYYY-MM-DD`, or `''` when empty. It is the same whether the date was picked from the calendar or typed. While a returned promise is pending, the field is read-only.",
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`const [value, setValue] = useState('2026-09-25');

<DatePicker aria-label="Check-in" changeAction={setValue} value={value} />`}
          >
            <DatePickerControlledPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '最小値と最大値', en: 'Min and max' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<DatePicker
  aria-label="Check-in"
  defaultValue="2026-09-25"
  max="2026-10-15"
  min="2026-09-20"
/>`}
          >
            <div className={styles.frame}>
              <DatePicker
                aria-label="Check-in"
                defaultValue="2026-09-25"
                max="2026-10-15"
                min="2026-09-20"
              />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview code='<DatePicker aria-label="Check-in" defaultValue="2026-09-25" disabled />'>
            <div className={styles.frame}>
              <DatePicker
                aria-label="Check-in"
                defaultValue="2026-09-25"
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
                ja: 'カレンダーで選んだ日付は入力欄に書き込まれ、`input`イベントが発火します。フォームには入力したときと同じように伝わり、変更の有無やルール、エラーの解除がそのまま効きます。',
                en: 'A date picked from the calendar is written into the input, and an `input` event fires. The form sees it just as if it had been typed, so dirty state, rules and clearing an error all work.',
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
          inherits={inheritsOf('DatePicker')}
          items={propsOf('DatePicker')}
          messagesNote
        />
      </section>
    </div>
  );
}
