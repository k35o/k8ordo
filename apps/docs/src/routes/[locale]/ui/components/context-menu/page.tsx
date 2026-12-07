import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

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
import { ContextMenuPreview } from '../../../../../demos/ui/components/context-menu-previews';

import page from '../../../../../styles/page.module.css';

const CODE = `<ContextMenu.Root>
  <ContextMenu.Trigger
    renderItem={(props) => (
      <div {...props} tabIndex={0}>
        report.pdf
      </div>
    )}
  />
  <ContextMenu.Content>
    <ContextMenu.Item label="Rename" onAction={rename} />
    <ContextMenu.SubMenu label="Move to">
      <ContextMenu.Item label="Archive" onAction={archive} />
      <ContextMenu.Item label="Drafts" onAction={toDrafts} />
    </ContextMenu.SubMenu>
    <ContextMenu.Item label="Delete" onAction={remove} />
  </ContextMenu.Content>
</ContextMenu.Root>`;

export default function ContextMenuPage() {
  return (
    <div className={page.page}>
      <PageTitle name="ContextMenu" />
      <div className={page.stack}>
        <Heading level="h1">ContextMenu</Heading>
        <p className={page.lead}>
          <Rich>{pages.ContextMenu.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-context-menu--opens-at-the-pointer`}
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
        <CodeBlock code="import { ContextMenu } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{usageTitle()}</Rich>
        </Heading>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '中身は`DropdownMenu`と同じ`Content`、`Item`、`SubMenu`です。違うのは開き方と出る位置だけです。キーボードでは、フォーカスのある領域で`Shift+F10`かコンテキストメニューキーで開きます。項目を選ぶか`Escape`で閉じると、開く前にフォーカスのあった要素に戻ります。',
              en: 'The inside is `DropdownMenu`’s: `Content`, `Item` and `SubMenu`. Only how it opens and where it appears differ. From the keyboard, press `Shift+F10` or the context-menu key on the focused area. When it closes from inside, with an item or `Escape`, focus returns to the element that had it before.',
            })}
          </Rich>
        </p>
        <ComponentPreview code={CODE}>
          <ContextMenuPreview />
        </ComponentPreview>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">ContextMenu.Root</Heading>
        <PropsTable
          inherits={inheritsOf('ContextMenu.Root')}
          items={propsOf('ContextMenu.Root')}
        />
        <Heading level="h3">ContextMenu.Trigger</Heading>
        <PropsTable
          inherits={inheritsOf('ContextMenu.Trigger')}
          items={propsOf('ContextMenu.Trigger')}
        />
        <Heading level="h3">ContextMenu.Item</Heading>
        <PropsTable
          inherits={inheritsOf('ContextMenu.Item')}
          items={propsOf('ContextMenu.Item')}
        />
        <Heading level="h3">ContextMenu.SubMenu</Heading>
        <PropsTable
          inherits={inheritsOf('ContextMenu.SubMenu')}
          items={propsOf('ContextMenu.SubMenu')}
        />
      </section>
    </div>
  );
}
