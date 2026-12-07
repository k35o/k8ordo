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
    <div className={page.page}>
      <PageTitle name="Toolbar" />
      <div className={page.stack}>
        <Heading level="h1">Toolbar</Heading>
        <p className={page.lead}>
          <Rich>{pages.Toolbar.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-buttons-toolbar--default`}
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
        <CodeBlock code="import { Toolbar } from '@k8ordo/ui';" lang="ts" />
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
                ja: '`Tab`キーで止まるのは、ツールバーの中の1か所だけです。中は矢印キーで移動します。`Home`と`End`で端へ移り、無効な項目は飛ばします。外に出てから戻ると、最後にフォーカスのあった項目に戻ります。各項目は`Toolbar.Item`の`renderItem`で作ります。受け取った`ref`と`tabIndex`、`onFocus`を`Button`や`IconButton`に展開します。',
                en: 'It takes one Tab stop, and the arrow keys move inside it. `Home` and `End` jump to the ends, skipping disabled items. Returning focuses the item that was focused last. Each item is built in `Toolbar.Item`’s `renderItem`: spread the `ref`, `tabIndex` and `onFocus` it receives onto a `Button` or an `IconButton`.',
              })}
            </Rich>
          </p>
          <ComponentPreview code={CODE}>
            <ToolbarPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'トグル', en: 'Toggles' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '押した状態は`aria-pressed`で渡します。押された項目は背景色が濃くなります。',
                en: 'Pass the pressed state as `aria-pressed`. A pressed item gets a darker background.',
              })}
            </Rich>
          </p>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '縦並び', en: 'Vertical' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Toolbar.Root aria-label="Formatting" orientation="vertical">
  {/* … */}
</Toolbar.Root>`}
          >
            <ToolbarPreview orientation="vertical" />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">Toolbar.Root</Heading>
        <PropsTable
          inherits={inheritsOf('Toolbar.Root')}
          items={propsOf('Toolbar.Root')}
        />
        <Heading level="h3">Toolbar.Item</Heading>
        <PropsTable
          inherits={inheritsOf('Toolbar.Item')}
          items={propsOf('Toolbar.Item')}
        />
      </section>
    </div>
  );
}
