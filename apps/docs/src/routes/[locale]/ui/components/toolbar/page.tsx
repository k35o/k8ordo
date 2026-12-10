import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import { ToolbarPreview } from '../../../../../demos/ui/components/toolbar-previews';

import page from '../../../../../styles/page.module.css';

const CODE = `<Toolbar.Root aria-label="Formatting">
  <Toolbar.Item
    renderItem={(props) => (
      <IconButton {...props} label="Copy">
        <CopyIcon size="sm" />
      </IconButton>
    )}
  />
  <Toolbar.Item
    renderItem={(props) => (
      <IconButton
        {...props}
        aria-pressed={isList}
        label="Bulleted list"
        onClick={toggleList}
      >
        <ListIcon size="sm" />
      </IconButton>
    )}
  />
  <Toolbar.Separator />
  <Toolbar.Item
    renderItem={(props) => (
      <Button {...props} size="sm">
        Save
      </Button>
    )}
  />
</Toolbar.Root>`;

export default function ToolbarPage() {
  return (
    <ComponentPage
      description={pages.Toolbar.description()}
      importCode="import { Toolbar } from '@k8ordo/ui';"
      name="Toolbar"
      story="components-buttons-toolbar--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Tab`キーで止まるのは、ツールバーの中の1か所だけです。中は矢印キーで移動します。`Home`と`End`で端へ移り、無効な項目は飛ばします。外に出てから戻ると、最後にフォーカスのあった項目に戻ります。各項目は`Toolbar.Item`の`renderItem`で作ります。受け取った`ref`と`tabIndex`、`onFocus`を`Button`や`IconButton`に展開します。',
              en: 'It takes one Tab stop, and the arrow keys move inside it. `Home` and `End` jump to the ends, skipping disabled items. Returning focuses the item that was focused last. Each item is built in `Toolbar.Item`’s `renderItem`: spread the `ref`, `tabIndex` and `onFocus` it receives onto a `Button` or an `IconButton`.',
            })}
          </Rich>
        </p>
        <ComponentPreview code={CODE}>
          <ToolbarPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'トグル',
          en: 'Toggles',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '押した状態は`aria-pressed`で渡します。押された項目は背景色が濃くなります。',
              en: 'Pass the pressed state as `aria-pressed`. A pressed item gets a darker background.',
            })}
          </Rich>
        </p>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '縦並び',
          en: 'Vertical',
        })}
      >
        <ComponentPreview
          code={`<Toolbar.Root aria-label="Formatting" orientation="vertical">
  {/* … */}
</Toolbar.Root>`}
        >
          <ToolbarPreview orientation="vertical" />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
