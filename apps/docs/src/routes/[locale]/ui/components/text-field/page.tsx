import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, TextField } from '@k8ordo/ui';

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

import page from '../../../../../styles/page.module.css';

const FORM_EXAMPLE = `// event-definition.ts
export const eventForm = defineForm({
  fields: { eventDate: field.date({ required: true }) },
});

// event-form.tsx
const { eventDate } = form.fields;

<FormControl
  errorText={eventDate.error}
  label="Date"
  required={eventDate.required}
  renderInput={(props) => <TextField {...props} {...eventDate.props} />}
/>`;

export default function TextFieldPage() {
  return (
    <div className={page.page}>
      <PageTitle name="TextField" />
      <div className={page.stack}>
        <Heading level="h1">TextField</Heading>
        <p className={page.lead}>
          <Rich>{pages.TextField.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-text-field--default`}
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
        <CodeBlock code="import { TextField } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<TextField
  disabled={false}
  invalid={false}
  required={false}
/>`}
          >
            <TextField disabled={false} invalid={false} required={false} />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'プレースホルダー', en: 'Placeholder' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<TextField
  disabled={false}
  invalid={false}
  required={false}
  placeholder="Enter your name"
/>`}
          >
            <TextField
              disabled={false}
              invalid={false}
              required={false}
              placeholder="Enter your name"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">Type</Heading>
          <ComponentPreview
            code={`<TextField placeholder="you@example.com" type="email" />
<TextField placeholder="090-0000-0000" type="tel" />`}
          >
            <TextField placeholder="you@example.com" type="email" />
            <TextField placeholder="090-0000-0000" type="tel" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '日付と時刻', en: 'Date and time' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`type`が`date`や`time`のときは、ブラウザの日付や時刻の入力欄になります。値はネイティブの文字列で、日付なら`YYYY-MM-DD`です。範囲はブラウザが検証します。数字の幅をそろえるので、値が変わっても桁は横にずれません。',
                en: 'With a `type` of `date`, `time` and the like, it is the browser’s own date or time input. The value is the native string, `YYYY-MM-DD` for a date, and the browser checks the range. The digits are tabular, so they do not shift sideways as the value changes.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<TextField
  aria-label="Date"
  defaultValue="2026-09-25"
  max="2026-12-31"
  min="2026-09-01"
  type="date"
/>
<TextField aria-label="Time" defaultValue="09:30" type="time" />`}
          >
            <TextField
              aria-label="Date"
              defaultValue="2026-09-25"
              max="2026-12-31"
              min="2026-09-01"
              type="date"
            />
            <TextField aria-label="Time" defaultValue="09:30" type="time" />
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
                ja: '`field.date()`から作った`props`をそのまま展開できます。導いた`type`も、取り除かずに渡せます。',
                en: 'Spread the `props` derived from `field.date()` as it is. The derived `type` goes with it.',
              })}
            </Rich>
          </p>
          <CodeBlock code={FORM_EXAMPLE} lang="tsx" />
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<TextField
  disabled
  invalid={false}
  required={false}
  placeholder="Disabled field"
/>`}
          >
            <TextField
              disabled
              invalid={false}
              required={false}
              placeholder="Disabled field"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラー', en: 'Invalid' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<TextField
  disabled={false}
  invalid
  required={false}
  defaultValue="invalid value"
/>`}
          >
            <TextField
              defaultValue="invalid value"
              disabled={false}
              invalid
              required={false}
            />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('TextField')}
          items={propsOf('TextField')}
        />
      </section>
    </div>
  );
}
