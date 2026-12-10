import { text } from '@k8ordo/i18n';
import { Stepper } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import { StepperInteractivePreview } from '../../../../../demos/ui/components/stepper-previews';

import page from '../../../../../styles/page.module.css';

const STEPS = [
  { label: 'Plan', description: 'Pick what fits' },
  { label: 'Payment', description: 'Card or invoice' },
  { label: 'Review', description: 'Check and send' },
];

const STEPS_CODE = `const steps = [
  { label: 'Plan', description: 'Pick what fits' },
  { label: 'Payment', description: 'Card or invoice' },
  { label: 'Review', description: 'Check and send' },
];`;

export default function StepperPage() {
  return (
    <ComponentPage
      description={pages.Stepper.description()}
      importCode="import { Stepper } from '@k8ordo/ui';"
      name="Stepper"
      story="components-navigation-stepper--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`value`は現在のステップの位置で、0から数えます。完了したステップにはチェックが付き、読み上げでは「完了」と添えます。現在のステップは`aria-current="step"`で伝えます。',
              en: '`value` is the index of the current step, counted from 0. Completed steps show a check and are read as completed. The current step carries `aria-current="step"`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`${STEPS_CODE}

<Stepper aria-label="Sign-up" steps={steps} value={1} />`}
        >
          <Stepper aria-label="Sign-up" steps={STEPS} value={1} />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '完了したステップへの移動',
          en: 'Going back to a completed step',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`interactive`を付けると、完了したステップがボタンになります。押すと`changeAction`がその位置を受け取ります。先のステップへは飛べません。',
              en: 'With `interactive`, completed steps become buttons. Pressing one hands its index to `changeAction`. Steps ahead cannot be jumped to.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`const [step, setStep] = useState(2);

<Stepper
  aria-label="Sign-up"
  interactive
  changeAction={setStep}
  steps={steps}
  value={step}
/>`}
        >
          <StepperInteractivePreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '縦並び',
          en: 'Vertical',
        })}
      >
        <ComponentPreview
          code={`<Stepper
  aria-label="Sign-up"
  orientation="vertical"
  steps={steps}
  value={1}
/>`}
        >
          <Stepper
            aria-label="Sign-up"
            orientation="vertical"
            steps={STEPS}
            value={1}
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
