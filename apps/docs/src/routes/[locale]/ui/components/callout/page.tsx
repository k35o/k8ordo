import { text } from '@k8ordo/i18n';
import { Anchor, Callout, Code, Heading, Separator } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/callout.module.css';

export default function CalloutPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Callout" />
      <div className={page.stack}>
        <Heading level="h1">Callout</Heading>
        <p className={page.lead}>
          <Rich>{pages.Callout.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-feedback-callout--info`}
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
        <CodeBlock code="import { Callout } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Callout label="Note" tone="info">
  <p>Values stay in the DOM, so typing never re-renders.</p>
</Callout>`}
          >
            <Callout label="Note" tone="info">
              <p>Values stay in the DOM, so typing never re-renders.</p>
            </Callout>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'トーン', en: 'Tones' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '本文のコードとリンク',
                en: 'Code and links in the body',
              })}
            </Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '`Alert`との使い分け', en: '`Callout` or `Alert`' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`Alert`は操作の結果やアプリの状態を知らせ、表示されるとスクリーンリーダーが読み上げます。記事やガイドの本文に置く補足には`Callout`を使います。`role="note"`なので、ページの読み込みやクライアントでの遷移で差し込まれても読み上げられません。',
                en: '`Alert` reports the result of an action or the state of the application, and a screen reader announces it when it appears. For a note in an article or a guide, use `Callout`. It has `role="note"`, so it is not announced when the page loads or a client navigation brings it in.',
              })}
            </Rich>
          </p>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Callout')}
          items={propsOf('Callout')}
          messagesNote
        />
      </section>
    </div>
  );
}
