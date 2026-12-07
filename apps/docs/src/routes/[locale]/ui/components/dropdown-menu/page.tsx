import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Anchor, DropdownMenu, Heading, Separator } from '@k8ordo/ui';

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
import {
  DropdownMenuBasicPreview,
  DropdownMenuIconTriggerPreview,
  DropdownMenuPlacementPreview,
  DropdownMenuSizesPreview,
} from '../../../../../demos/ui/components/dropdown-menu-previews';

import page from '../../../../../styles/page.module.css';

export default function DropdownMenuPage() {
  return (
    <div className={page.page}>
      <PageTitle name="DropdownMenu" />
      <div className={page.stack}>
        <Heading level="h1">DropdownMenu</Heading>
        <p className={page.lead}>
          <Rich>{pages.DropdownMenu.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-dropdown-menu--default`}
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
        <CodeBlock
          code="import { DropdownMenu } from '@k8ordo/ui';"
          lang="ts"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<DropdownMenu.Root>
  <DropdownMenu.Trigger label="Actions" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Duplicate" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>`}
          >
            <DropdownMenuBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'アイコンのトリガー', en: 'Icon trigger' })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`import { MoonIcon } from '@k8ordo/ui/icons';

<DropdownMenu.Root>
  <DropdownMenu.IconTrigger
    icon={<MoonIcon size="lg" />}
    label="Theme"
  />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Light" onAction={() => {}} />
    <DropdownMenu.Item label="Dark" onAction={() => {}} />
    <DropdownMenu.Item label="System" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>`}
          >
            <DropdownMenuIconTriggerPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'リンクの項目', en: 'Link items' })}</Rich>
          </Heading>
          <p>
            <Rich>
              {text({
                ja: '`href`を渡した項目は`<a role="menuitem">`になります。選ぶとメニューを閉じ、遷移はブラウザに任せます。中クリックや新しいタブで開くこともできます。ボタンの項目と同じく、Spaceでも選べます。',
                en: 'An item with `href` renders an `<a role="menuitem">`. Choosing it closes the menu and leaves the navigation to the browser, so a middle click or opening in a new tab works too. Like a button item, it can be chosen with Space.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<DropdownMenu.Root>
  <DropdownMenu.Trigger label="Guide" />
  <DropdownMenu.Content>
    <DropdownMenu.Item href="/ui/get-started" label="Get started" />
    <DropdownMenu.Item href="/ui/theming" label="Theming" />
  </DropdownMenu.Content>
</DropdownMenu.Root>`}
          >
            <DropdownMenu.Root>
              <DropdownMenu.Trigger label="Guide" />
              <DropdownMenu.Content>
                <DropdownMenu.Item
                  href={href('/:locale/ui/get-started')}
                  label="Get started"
                />
                <DropdownMenu.Item
                  href={href('/:locale/ui/theming')}
                  label="Theming"
                />
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<DropdownMenu.Root>
  <DropdownMenu.Trigger label="Small" size="sm" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>

<DropdownMenu.Root>
  <DropdownMenu.Trigger label="Medium" size="md" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>

<DropdownMenu.Root>
  <DropdownMenu.Trigger label="Large" size="lg" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>`}
          >
            <DropdownMenuSizesPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '配置', en: 'Placement' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<DropdownMenu.Root placement="bottom-start">
  <DropdownMenu.Trigger label="Bottom Start" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>

<DropdownMenu.Root placement="bottom-end">
  <DropdownMenu.Trigger label="Bottom End" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>

<DropdownMenu.Root placement="top-start">
  <DropdownMenu.Trigger label="Top Start" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Edit" onAction={() => {}} />
    <DropdownMenu.Item label="Delete" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>`}
          >
            <DropdownMenuPlacementPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">DropdownMenu.Root</Heading>
        <PropsTable items={propsOf('DropdownMenu.Root')} />
        <Heading level="h3">DropdownMenu.Trigger</Heading>
        <PropsTable items={propsOf('DropdownMenu.Trigger')} />
        <Heading level="h3">DropdownMenu.IconTrigger</Heading>
        <PropsTable items={propsOf('DropdownMenu.IconTrigger')} />
        <Heading level="h3">DropdownMenu.Content</Heading>
        <PropsTable items={propsOf('DropdownMenu.Content')} />
        <Heading level="h3">DropdownMenu.Item</Heading>
        <PropsTable items={propsOf('DropdownMenu.Item')} />
        <Heading level="h3">DropdownMenu.SubMenu</Heading>
        <PropsTable items={propsOf('DropdownMenu.SubMenu')} />
      </section>
    </div>
  );
}
