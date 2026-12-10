import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import {
  DrawerBasicPreview,
  DrawerCustomContentPreview,
  DrawerLeftPreview,
} from '../../../../../demos/ui/components/drawer-previews';

import page from '../../../../../styles/page.module.css';

export default function DrawerPage() {
  return (
    <ComponentPage
      description={pages.Drawer.description()}
      importCode="import { Drawer } from '@k8ordo/ui';"
      name="Drawer"
      story="components-overlays-drawer--default"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '左から出す',
          en: 'From the left',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`side="left"`で左の端から出ます。`title`は閉じるボタンの付いた見出しになり、`description`は子の上に表示されて説明として読み上げられます。',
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '独自の中身',
          en: 'Custom content',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
