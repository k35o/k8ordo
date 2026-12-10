import { text } from '@k8ordo/i18n';
import { CopyButton } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import { CopyButtonLazyValuePreview } from '../../../../../demos/ui/components/copy-button-previews';

import page from '../../../../../styles/page.module.css';

export default function CopyButtonPage() {
  return (
    <ComponentPage
      description={pages.CopyButton.description()}
      importCode="import { CopyButton } from '@k8ordo/ui';"
      name="CopyButton"
      story="components-buttons-copy-button--default"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'アイコンだけ',
          en: 'Icon only',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '押したときに作るテキスト',
          en: 'Text built on click',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`value`には関数も渡せ、Promiseを返してもかまいません。関数は押したときに呼ばれ、返したPromiseはそのまま`ClipboardItem`に渡ります。テキストが後から決まっても書き込みはクリックの中で始まるので、`await`のあとの書き込みを許可しないSafariでも動きます。',
              en: '`value` can also be a function, and it may return a Promise. It is called on the click, and the promise goes to a `ClipboardItem` as it is. The write starts inside the click even when the text comes later, so it works in Safari, which refuses a write that begins after an `await`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`'use client';

<CopyButton label="Copy link" value={() => window.location.href} />

<CopyButton
  label="Copy as Markdown"
  value={async () => (await fetch(\`/blog/\${slug}.md\`)).text()}
/>`}
        >
          <CopyButtonLazyValuePreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
