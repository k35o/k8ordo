import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Progress, Separator } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/progress.module.css';

export default function ProgressPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Progress" />
      <div className={page.stack}>
        <Heading level="h1">Progress</Heading>
        <p className={page.lead}>
          <Rich>{pages.Progress.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-feedback-progress--primary`}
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
        <CodeBlock code="import { Progress } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code="<Progress max={100} value={60} />">
            <div className={styles.frame}>
              <Progress max={100} value={60} />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '値', en: 'Values' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'ラベル付き', en: 'With a label' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '不定の進み具合', en: 'Unknown progress' })}
            </Rich>
          </Heading>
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Progress')}
          items={propsOf('Progress')}
        />
      </section>
    </div>
  );
}
