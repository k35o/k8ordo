import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import {
  ToastBasicPreview,
  ToastCloseAllPreview,
} from '../../../../../demos/ui/components/toast-previews';

import page from '../../../../../styles/page.module.css';

export default function ToastPage() {
  return (
    <ComponentPage
      description={pages.Toast.description()}
      importCode="import { ToastProvider, useToast } from '@k8ordo/ui';"
      name="Toast"
      story="components-feedback-toast--primary"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<ToastProvider>
  <ToastDemo />
</ToastProvider>

function ToastDemo() {
  const { open } = useToast();

  return (
    <div className={styles.actions}>
      <Button onClick={() => open('success', 'Operation completed')}>
        Success
      </Button>
      <Button onClick={() => open('info', 'Here is some information')}>
        Info
      </Button>
      <Button onClick={() => open('warning', 'Please check your input')}>
        Warning
      </Button>
      <Button onClick={() => open('error', 'Something went wrong')}>
        Error
      </Button>
    </div>
  );
}`}
        >
          <ToastBasicPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '`useToast`',
          en: '`useToast`',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`open`はトーストを表示し、そのIDを返します。IDを`close`に渡すとそのトーストだけが閉じ、`closeAll`はすべてを閉じます。',
              en: '`open` shows a toast and returns its ID. Pass that ID to `close` to close that toast alone, or call `closeAll` to close them all.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={`const { open, close, closeAll } = useToast();

open('success', 'Saved successfully');

const toastId = open('info', 'Syncing…', {
  duration: Number.POSITIVE_INFINITY,
});
close(toastId);

closeAll();`}
          lang="tsx"
        />
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '`closeAll`',
          en: '`closeAll`',
        })}
      >
        <ComponentPreview
          code={`function CloseAllDemo() {
  const { open, closeAll } = useToast();

  return (
    <div className={styles.actions}>
      <Button onClick={() => open('info', 'Notification 1')}>
        Add Toast
      </Button>
      <Button onClick={() => open('success', 'Notification 2')}>
        Add Another
      </Button>
      <Button onClick={closeAll}>Close All</Button>
    </div>
  );
}`}
        >
          <ToastCloseAllPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
