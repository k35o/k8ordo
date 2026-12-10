import { text } from '@k8ordo/i18n';
import { RangeSlider } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import { RangeSliderControlledPreview } from '../../../../../demos/ui/components/range-slider-previews';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/range-slider.module.css';

const FORM_EXAMPLE = `// filter-definition.ts
export const filterForm = defineForm({
  fields: {
    priceMin: field.integer({ required: true, min: 0, max: 100 }),
    priceMax: field.integer({ required: true, min: 0, max: 100 }),
  },
});

// filter-form.tsx
const { priceMin, priceMax } = form.fields;

<FormControl
  label="Price"
  labelAs="group"
  renderInput={(props) => (
    <RangeSlider
      {...props}
      defaultValue={[20, 80]}
      max={100}
      min={0}
      name={[priceMin.props.name, priceMax.props.name]}
    />
  )}
/>`;

export default function RangeSliderPage() {
  return (
    <ComponentPage
      description={pages.RangeSlider.description()}
      importCode="import { RangeSlider } from '@k8ordo/ui';"
      name="RangeSlider"
      story="components-form-range-slider--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<RangeSlider aria-label="Price" defaultValue={[20, 80]} />'>
          <div className={styles.frame}>
            <RangeSlider aria-label="Price" defaultValue={[20, 80]} />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '制御モード',
          en: 'Controlled',
        })}
      >
        <ComponentPreview
          code={`const [value, setValue] = useState<readonly [number, number]>([18, 26]);

<RangeSlider
  aria-label="Temperature"
  max={40}
  min={0}
  onChange={setValue}
  value={value}
/>`}
        >
          <RangeSliderControlledPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview code='<RangeSlider aria-label="Price" defaultValue={[20, 80]} disabled />'>
          <div className={styles.frame}>
            <RangeSlider aria-label="Price" defaultValue={[20, 80]} disabled />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'フォームでの送信',
          en: 'In a form',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'つまみはそれぞれ本物の`<input type="range">`です。`name`に渡した2つの名前で、2つの値として送られます。非制御のときは、フォームのリセットと`isDirty`がほかの`<input>`と同じように働きます。',
              en: 'Each thumb is a real `<input type="range">`. They submit as two values, under the two names passed to `name`. Uncontrolled, a form’s reset and `isDirty` work on them as on any other input.',
            })}
          </Rich>
        </p>
        <CodeBlock code={FORM_EXAMPLE} lang="tsx" />
      </ComponentExample>
    </ComponentPage>
  );
}
