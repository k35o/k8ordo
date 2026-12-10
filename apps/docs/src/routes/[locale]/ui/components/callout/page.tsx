import { text } from '@k8ordo/i18n';
import { Anchor, Callout, Code } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/callout.module.css';

export default function CalloutPage() {
  return (
    <ComponentPage
      description={pages.Callout.description()}
      importCode="import { Callout } from '@k8ordo/ui';"
      name="Callout"
      story="components-feedback-callout--info"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Callout label="Note" tone="info">
  <p>Values stay in the DOM, so typing never re-renders.</p>
</Callout>`}
        >
          <Callout label="Note" tone="info">
            <p>Values stay in the DOM, so typing never re-renders.</p>
          </Callout>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'トーン',
          en: 'Tones',
        })}
      >
        <ComponentPreview
          code={`<Callout label="Supported" tone="success">…</Callout>
<Callout label="Note" tone="info">…</Callout>
<Callout label="Pitfall" tone="warning">…</Callout>
<Callout label="Deprecated" tone="error">…</Callout>`}
        >
          <div className={styles.list}>
            <Callout label="Supported" tone="success">
              <p>Works in every core browser.</p>
            </Callout>
            <Callout label="Note" tone="info">
              <p>The browser checks the input before it is sent.</p>
            </Callout>
            <Callout label="Pitfall" tone="warning">
              <p>A controlled field is not restored by a form reset.</p>
            </Callout>
            <Callout label="Deprecated" tone="error">
              <p>This option goes away in the next major.</p>
            </Callout>
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '本文のコードとリンク',
          en: 'Code and links in the body',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '本文は`children`なので、段落を重ねたり`Code`や`Anchor`を入れたりできます。`label`を省くと、アイコンと本文だけになります。',
              en: 'The body is `children`, so it can hold several paragraphs, `Code` and `Anchor`. Leave out `label` and only the icon and the body remain.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Callout label="Pitfall" tone="warning">
  <p>
    Passing <Code>value</Code> makes the field controlled, and a form
    reset no longer restores it.
  </p>
  <p>
    Pass <Code>defaultValue</Code> instead. See{' '}
    <Anchor href="https://react.dev/reference/react-dom/components/input">
      the input reference
    </Anchor>
    .
  </p>
</Callout>

<Callout tone="info">
  <p>This article reflects the API as of July 2023.</p>
</Callout>`}
        >
          <div className={styles.list}>
            <Callout label="Pitfall" tone="warning">
              <p>
                Passing <Code>value</Code> makes the field controlled, and a
                form reset no longer restores it.
              </p>
              <p>
                Pass <Code>defaultValue</Code> instead. See{' '}
                <Anchor href="https://react.dev/reference/react-dom/components/input">
                  the input reference
                </Anchor>
                .
              </p>
            </Callout>
            <Callout tone="info">
              <p>This article reflects the API as of July 2023.</p>
            </Callout>
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '`Alert`との使い分け',
          en: '`Callout` or `Alert`',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Alert`は操作の結果やアプリの状態を知らせ、表示されるとスクリーンリーダーが読み上げます。記事やガイドの本文に置く補足には`Callout`を使います。`role="note"`なので、ページの読み込みやクライアントでの遷移で差し込まれても読み上げられません。',
              en: '`Alert` reports the result of an action or the state of the application, and a screen reader announces it when it appears. For a note in an article or a guide, use `Callout`. It has `role="note"`, so it is not announced when the page loads or a client navigation brings it in.',
            })}
          </Rich>
        </p>
      </ComponentExample>
    </ComponentPage>
  );
}
