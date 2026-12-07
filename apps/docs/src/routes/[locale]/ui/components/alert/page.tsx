import { text } from '@k8ordo/i18n';
import { Alert, Anchor, Heading, Separator } from '@k8ordo/ui';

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
import {
  AlertActionButtonPreview,
  AlertActionLinkPreview,
  AlertDismissiblePreview,
  AlertWithActionPreview,
} from '../../../../../demos/ui/components/alert-previews';

import page from '../../../../../styles/page.module.css';

export default function AlertPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Alert" />
      <div className={page.stack}>
        <Heading level="h1">Alert</Heading>
        <p className={page.lead}>
          <Rich>{pages.Alert.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-feedback-alert--success`}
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
        <CodeBlock code="import { Alert } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code='<Alert message="This is an info alert." tone="info" />'>
            <Alert message="This is an info alert." tone="info" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'トーン', en: 'Tones' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Alert message="Operation completed successfully." tone="success" />
<Alert message="Here is some useful information." tone="info" />
<Alert message="Please proceed with caution." tone="warning" />
<Alert message="Something went wrong." tone="error" />`}
          >
            <Alert message="Operation completed successfully." tone="success" />
            <Alert message="Here is some useful information." tone="info" />
            <Alert message="Please proceed with caution." tone="warning" />
            <Alert message="Something went wrong." tone="error" />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '複数のメッセージ', en: 'Multiple messages' })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`<Alert
  message={[
    "Password must be at least 8 characters.",
    "Password must include a number.",
    "Password must include a special character.",
  ]}
  tone="error"
/>`}
          >
            <Alert
              message={[
                'Password must be at least 8 characters.',
                'Password must include a number.',
                'Password must include a special character.',
              ]}
              tone="error"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '操作のリンク', en: 'Action link' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`// Navigation link — the consumer owns the element and its style.
// Use Anchor for a link that matches the library look, or any
// <a> / Next.js Link with your own className.
<Alert
  message="A new version is available."
  tone="info"
  action={
    <Anchor href="https://example.com" openInNewTab>
      Learn more
    </Anchor>
  }
/>

// Action button (open a dialog, etc.) — style it however you like.
<Alert
  message="Your profile setup is incomplete."
  tone="warning"
  action={
    <button className={styles.link} type="button" onClick={openSettings}>
      Open settings
    </button>
  }
/>`}
          >
            <AlertActionLinkPreview />
            <AlertActionButtonPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '閉じられるアラート', en: 'Dismissible' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`const [isVisible, setIsVisible] = useState(true);

// onClose renders an in-frame close (×) button at the row's end.
<Alert
  message="..."
  onClose={() => setIsVisible(false)}
  tone="warning"
/>

// onClose can be combined with action.
<Alert
  action={
    <button className={styles.link} type="button" onClick={openHelp}>
      Learn more
    </button>
  }
  message="..."
  onClose={() => setIsVisible(false)}
  tone="warning"
/>`}
          >
            <AlertDismissiblePreview />
            <AlertWithActionPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Alert')}
          items={propsOf('Alert')}
          messagesNote
        />
      </section>
    </div>
  );
}
