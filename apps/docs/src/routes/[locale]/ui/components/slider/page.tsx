import { text } from '@k8ordo/i18n';
import { Slider } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

import styles from '../../../../../styles/pages/ui/components/slider.module.css';

export default function SliderPage() {
  return (
    <ComponentPage
      description={pages.Slider.description()}
      importCode="import { Slider } from '@k8ordo/ui';"
      name="Slider"
      story="components-form-slider--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Slider
  defaultValue={50}
  disabled={false}
  invalid={false}
/>`}
        >
          <div className={styles.frame}>
            <Slider defaultValue={50} disabled={false} invalid={false} />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '最小値、最大値、ステップ',
          en: 'Min, max and step',
        })}
      >
        <ComponentPreview
          code={`<Slider
  defaultValue={20}
  disabled={false}
  invalid={false}
  max={50}
  min={10}
  step={5}
/>`}
        >
          <div className={styles.frame}>
            <Slider
              defaultValue={20}
              disabled={false}
              invalid={false}
              max={50}
              min={10}
              step={5}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Slider
  defaultValue={30}
  disabled
  invalid={false}
/>`}
        >
          <div className={styles.frame}>
            <Slider defaultValue={30} disabled invalid={false} />
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
