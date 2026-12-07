import { text } from '@k8ordo/i18n';
import { Anchor, Calendar, Heading, Separator } from '@k8ordo/ui';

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

export default function CalendarPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Calendar" />
      <div className={page.stack}>
        <Heading level="h1">Calendar</Heading>
        <p className={page.lead}>
          <Rich>{pages.Calendar.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-calendar--default`}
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
        <CodeBlock code="import { Calendar } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code='<Calendar defaultValue="2026-09-25" changeAction={setDay} />'>
            <Calendar defaultValue="2026-09-25" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '最小値と最大値', en: 'Min and max' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Calendar
  defaultValue="2026-09-25"
  max="2026-09-30"
  min="2026-09-10"
/>`}
          >
            <Calendar
              defaultValue="2026-09-25"
              max="2026-09-30"
              min="2026-09-10"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'キーボード操作', en: 'Keyboard' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '矢印キーで日と週を移動します。`Home`と`End`は週の端へ移ります。`PageUp`と`PageDown`は前後の月へ、`Shift`と一緒なら前後の年へ移ります。`Enter`か`Space`で選びます。',
                en: 'Arrow keys move by day and week. `Home` and `End` go to the ends of the week. `PageUp` and `PageDown` go to the previous and next month, or year with `Shift`. `Enter` or `Space` selects.',
              })}
            </Rich>
          </p>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '言語と今日', en: 'Language and today' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '月名と曜日名、週の始まりは、組み込みの文言と同じ`@k8ordo/i18n`のロケールに従います。今日の日付は閲覧者のタイムゾーンで決まります。そのためカレンダーはブラウザでだけ描き、サーバーは同じ大きさの空の要素を出します。',
                en: 'Month and weekday names, and the first day of the week, follow the same `@k8ordo/i18n` locale as the built-in wording. Today depends on the visitor’s time zone, so the calendar renders in the browser alone, and the server writes an empty box of the same size.',
              })}
            </Rich>
          </p>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Calendar')}
          items={propsOf('Calendar')}
          messagesNote
        />
      </section>
    </div>
  );
}
