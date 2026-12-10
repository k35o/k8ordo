import { text } from '@k8ordo/i18n';
import { Progress } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/progress.module.css';

export default function ProgressPage() {
  return (
    <ComponentPage
      description={pages.Progress.description()}
      importCode="import { Progress } from '@k8ordo/ui';"
      name="Progress"
      story="components-feedback-progress--primary"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code="<Progress max={100} value={60} />">
          <div className={styles.frame}>
            <Progress max={100} value={60} />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '値',
          en: 'Values',
        })}
      >
        <ComponentPreview
          code={`<Progress max={100} value={20} />
<Progress max={100} value={50} />
<Progress max={100} value={80} />
<Progress max={100} value={100} />`}
        >
          <div className={styles.column}>
            <Progress max={100} value={20} />
            <Progress max={100} value={50} />
            <Progress max={100} value={80} />
            <Progress max={100} value={100} />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ラベル付き',
          en: 'With a label',
        })}
      >
        <ComponentPreview
          code={`<Progress
  label="Upload progress"
  max={100}
  value={75}
/>`}
        >
          <div className={styles.frame}>
            <Progress label="Upload progress" max={100} value={75} />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '不定の進み具合',
          en: 'Unknown progress',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'バーがトラックの中を往復します。読み上げでは値を持たず、名前は`label`です。`label`を省くと、組み込みの「読み込み中」になります。動きを減らす設定では、往復をやめて明滅だけにします。',
              en: 'The bar moves back and forth along the track. It carries no value for assistive technology and is named by `label`, or by the built-in “loading” wording without one. With reduced motion it stops moving and only pulses.',
            })}
          </Rich>
        </p>
        <ComponentPreview code='<Progress label="Uploading" />'>
          <div className={styles.frame}>
            <Progress label="Uploading" />
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
