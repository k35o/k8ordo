import { text } from '@k8ordo/i18n';
import { Alert } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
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
    <ComponentPage
      description={pages.Alert.description()}
      importCode="import { Alert } from '@k8ordo/ui';"
      name="Alert"
      story="components-feedback-alert--success"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Alert message="This is an info alert." tone="info" />'>
          <Alert message="This is an info alert." tone="info" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'トーン',
          en: 'Tones',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '複数のメッセージ',
          en: 'Multiple messages',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '操作のリンク',
          en: 'Action link',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`action`の要素とそのスタイルは、アプリが持ちます。リンクにはライブラリと同じ見た目の`Anchor`を使うか、自分でスタイルを付けた`<a>`を渡します。ダイアログを開くような操作は`<button>`にします。',
              en: 'The app owns the `action` element and its style. For a link, use `Anchor` to match the library, or pass an `<a>` you style yourself. An action such as opening a dialog is a `<button>`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Alert
  message="A new version is available."
  tone="info"
  action={
    <Anchor href="https://example.com" openInNewTab>
      Learn more
    </Anchor>
  }
/>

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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '閉じられるアラート',
          en: 'Dismissible',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`onClose`を渡すと、行の終わりに閉じるボタンが付きます。`action`と一緒にも使えます。',
              en: 'Passing `onClose` adds a close button at the end of the row. It works together with `action`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`const [isVisible, setIsVisible] = useState(true);

<Alert
  message="..."
  onClose={() => setIsVisible(false)}
  tone="warning"
/>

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
      </ComponentExample>
    </ComponentPage>
  );
}
