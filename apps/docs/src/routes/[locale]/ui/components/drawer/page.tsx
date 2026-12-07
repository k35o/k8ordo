import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  basicUsageTitle,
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
  DrawerBasicPreview,
  DrawerCustomContentPreview,
  DrawerLeftPreview,
} from '../../../../../demos/ui/components/drawer-previews';

import page from '../../../../../styles/page.module.css';

export default function DrawerPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Drawer" />
      <div className={page.stack}>
        <Heading level="h1">Drawer</Heading>
        <p className={page.lead}>
          <Rich>{pages.Drawer.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-drawer--default`}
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
        <CodeBlock code="import { Drawer } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{basicUsageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Drawer
  renderTrigger={(trigger) => (
    <Button {...trigger}>Open Drawer</Button>
  )}
  title="Menu"
>
  <nav className={styles.nav}>
    <a href="/">Home</a>
    <a href="/about">About</a>
    <a href="/contact">Contact</a>
  </nav>
</Drawer>`}
          >
            <DrawerBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '左から出す', en: 'From the left' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`side="left"`で左の端から出ます。`title`は閉じるボタンの付いた見出しになり、`description`は子の上に描かれて説明として読み上げられます。',
                en: '`side="left"` slides it in from the left edge. `title` becomes a heading with a close button, and `description` is drawn above the children and read out as the description.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Drawer
  description="Choose which items the list shows."
  renderTrigger={(trigger) => (
    <Button {...trigger}>Open Filters</Button>
  )}
  side="left"
  title="Filters"
>
  …
</Drawer>`}
          >
            <DrawerLeftPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '独自の中身', en: 'Custom content' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Drawer
  renderTrigger={(trigger) => (
    <Button {...trigger}>Open Navigation Drawer</Button>
  )}
  title="Navigation"
>
  <nav className={styles.nav}>
    <a className={styles.current} href="/">
      Dashboard
    </a>
    <a className={styles.link} href="/profile">
      Profile
    </a>
    <a className={styles.link} href="/settings">
      Settings
    </a>
    <hr className={styles.divider} />
    <a className={styles.link} href="/help">
      Help
    </a>
    <a className={styles.link} href="/logout">
      Sign Out
    </a>
  </nav>
</Drawer>`}
          >
            <DrawerCustomContentPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable items={propsOf('Drawer')} />
      </section>
    </div>
  );
}
