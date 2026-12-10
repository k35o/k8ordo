import { text } from '@k8ordo/i18n';
import { Calendar } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';

export default function CalendarPage() {
  return (
    <ComponentPage
      description={pages.Calendar.description()}
      importCode="import { Calendar } from '@k8ordo/ui';"
      name="Calendar"
      story="components-form-calendar--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Calendar defaultValue="2026-09-25" changeAction={setDay} />'>
          <Calendar defaultValue="2026-09-25" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '最小値と最大値',
          en: 'Min and max',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'キーボード操作',
          en: 'Keyboard',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '矢印キーで日と週を移動します。`Home`と`End`は週の端へ移ります。`PageUp`と`PageDown`は前後の月へ、`Shift`と一緒なら前後の年へ移ります。`Enter`か`Space`で選びます。',
              en: 'Arrow keys move by day and week. `Home` and `End` go to the ends of the week. `PageUp` and `PageDown` go to the previous and next month, or year with `Shift`. `Enter` or `Space` selects.',
            })}
          </Rich>
        </p>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '言語と今日',
          en: 'Language and today',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '月名と曜日名、週の始まりは、組み込みの文言と同じ`@k8ordo/i18n`のロケールに従います。今日の日付はユーザーのタイムゾーンで決まります。そのためカレンダーはブラウザでだけレンダーし、サーバーは同じ大きさの空の要素を出します。',
              en: 'Month and weekday names, and the first day of the week, follow the same `@k8ordo/i18n` locale as the built-in wording. Today depends on the visitor’s time zone, so the calendar renders in the browser alone, and the server writes an empty box of the same size.',
            })}
          </Rich>
        </p>
      </ComponentExample>
    </ComponentPage>
  );
}
