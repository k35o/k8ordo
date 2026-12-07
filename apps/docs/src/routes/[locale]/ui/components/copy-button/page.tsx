import { text } from '@k8ordo/i18n';
import { Anchor, CopyButton, Heading, Separator } from '@k8ordo/ui';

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
import { propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import { CopyButtonLazyValuePreview } from '../../../../../demos/ui/components/copy-button-previews';

import page from '../../../../../styles/page.module.css';

export default function CopyButtonPage() {
  return (
    <div className={page.page}>
      <PageTitle name="CopyButton" />
      <div className={page.stack}>
        <Heading level="h1">CopyButton</Heading>
        <p className={page.lead}>
          <Rich>{pages.CopyButton.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-buttons-copy-button--default`}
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
        <CodeBlock code="import { CopyButton } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '押すとアイコンが2秒間チェックに変わります。隣のライブリージョンを通じて、スクリーンリーダーが「コピーしました」と読み上げます。書き込みに失敗したときはエラーのアイコンになります。ボタンの名前は変わりません。',
                en: 'When pressed, its icon turns into a check for two seconds, and a screen reader announces “Copied” through a live region beside it. If the write fails, the icon becomes an error icon. The button keeps its name.',
              })}
            </Rich>
          </p>
          <ComponentPreview code='<CopyButton value="pnpm add @k8ordo/ui" label="Copy command" size="sm" />'>
            <CopyButton
              label="Copy command"
              size="sm"
              value="pnpm add @k8ordo/ui"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'アイコンだけ', en: 'Icon only' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`iconOnly`を付けるとスケルトンの`IconButton`になります。`label`はツールチップと読み上げの名前になります。',
                en: 'With `iconOnly` it becomes a skeleton `IconButton`. `label` becomes its tooltip and accessible name.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<CopyButton value={code} label="Copy code" iconOnly size="sm" />
<CopyButton value={code} label="Copy code" iconOnly />
<CopyButton value={code} label="Copy code" iconOnly size="lg" />`}
          >
            <CopyButton
              iconOnly
              label="Copy code"
              size="sm"
              value="const answer = 42;"
            />
            <CopyButton iconOnly label="Copy code" value="const answer = 42;" />
            <CopyButton
              iconOnly
              label="Copy code"
              size="lg"
              value="const answer = 42;"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '押したときに作るテキスト',
                en: 'Text built on click',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`value`には関数も渡せ、Promiseを返してもかまいません。関数は押したときに呼ばれ、返したPromiseはそのまま`ClipboardItem`に渡ります。テキストが後から決まっても書き込みはクリックの中で始まるので、`await`のあとの書き込みを拒むSafariでも動きます。',
                en: '`value` can also be a function, and it may return a Promise. It is called on the click, and the promise goes to a `ClipboardItem` as it is. The write starts inside the click even when the text comes later, so it works in Safari, which refuses a write that begins after an `await`.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`'use client';

<CopyButton label="Copy link" value={() => window.location.href} />

// A promise is fine too: the write still starts inside the click
<CopyButton
  label="Copy as Markdown"
  value={async () => (await fetch(\`/blog/\${slug}.md\`)).text()}
/>`}
          >
            <CopyButtonLazyValuePreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable items={propsOf('CopyButton')} />
      </section>
    </div>
  );
}
