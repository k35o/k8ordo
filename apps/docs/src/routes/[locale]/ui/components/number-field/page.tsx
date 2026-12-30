import { text } from '@k8ordo/i18n';
import { NumberField } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';

import page from '../../../../../styles/page.module.css';

export default function NumberFieldPage() {
  return (
    <ComponentPage
      name="NumberField"
      story="components-form-number-field--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code="<NumberField />">
          <NumberField />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ステップと小数の桁数',
          en: 'Step and precision',
        })}
      >
        <ComponentPreview code="<NumberField precision={2} step={0.25} />">
          <NumberField precision={2} step={0.25} />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '最小値と最大値',
          en: 'Min and max',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '範囲の外の値は、フォーカスを外したときと`Enter`を押したときに範囲に収めます。`Enter`でフォームを送信するときも、範囲に収めた値が送られます。',
              en: 'An out-of-range value is clamped into range when the field is left and when `Enter` is pressed in it, so a form submitted with `Enter` sends the clamped value.',
            })}
          </Rich>
        </p>
        <ComponentPreview code="<NumberField max={10} min={0} step={1} />">
          <NumberField max={10} min={0} step={1} />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview code="<NumberField disabled />">
          <NumberField disabled />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラー',
          en: 'Invalid',
        })}
      >
        <ComponentPreview code="<NumberField invalid />">
          <NumberField invalid />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
