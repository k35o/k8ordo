import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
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
    <ComponentPage
      description={pages.ContextMenu.description()}
      importCode="import { ContextMenu } from '@k8ordo/ui';"
      name="ContextMenu"
      story="components-overlays-context-menu--opens-at-the-pointer"
    >
      <ComponentExample title={basicUsageTitle()}>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '中身は`DropdownMenu`と同じ`Content`と`Item`、`SubMenu`です。`DropdownMenu`と異なり、右クリックした位置に開きます。タッチやペンでは、0.5秒長押しした位置に開きます。キーボードでは、フォーカスのある領域で`Shift+F10`かコンテキストメニューキーで開きます。項目を選ぶか`Escape`で閉じると、開く前にフォーカスのあった要素に戻ります。メニューがあることは画面に出ないので、同じ操作をボタンから開く`DropdownMenu`などにも置いてください。',
              en: 'The inside is `DropdownMenu`’s: `Content`, `Item` and `SubMenu`. Only how it opens and where it appears differ. With a finger or a pen, press and hold for half a second. From the keyboard, press `Shift+F10` or the context-menu key on the focused area. When it closes from inside, with an item or `Escape`, focus returns to the element that had it before. Nothing on screen shows that the menu is there, so put the same actions somewhere visible too, such as a `DropdownMenu` behind a button.',
            })}
          </Rich>
        </p>
        <ComponentPreview code={CODE}>
          <ContextMenuPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
