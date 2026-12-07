import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, SideNav } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/side-nav.module.css';

export default function SideNavPage() {
  return (
    <div className={page.page}>
      <PageTitle name="SideNav" />
      <div className={page.stack}>
        <Heading level="h1">SideNav</Heading>
        <p className={page.lead}>
          <Rich>{pages.SideNav.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-navigation-side-nav--default`}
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
        <CodeBlock code="import { SideNav } from '@k8ordo/ui';" lang="ts" />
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
                ja: '`@k8ordo/ui`はルーターを持たないので、どのリンクが今のページかは`current`で渡します。そのリンクには`aria-current="page"`が付き、傍線で示されます。',
                en: '`@k8ordo/ui` has no router, so you say which link is current with `current`. That link gets `aria-current="page"` and the bar.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<SideNav.Root label="Guide">
  <SideNav.Group title="Getting started">
    <SideNav.Link current href="/get-started">
      Get started
    </SideNav.Link>
    <SideNav.Link href="/theming">Theming</SideNav.Link>
  </SideNav.Group>
  <SideNav.Group title="Components">
    <SideNav.Link href="/button">Button</SideNav.Link>
  </SideNav.Group>
</SideNav.Root>`}
          >
            <div className={styles.frame}>
              <SideNav.Root label="Guide">
                <SideNav.Group title="Getting started">
                  <SideNav.Link current href="#get-started">
                    Get started
                  </SideNav.Link>
                  <SideNav.Link href="#theming">Theming</SideNav.Link>
                </SideNav.Group>
                <SideNav.Group title="Components">
                  <SideNav.Link href="#button">Button</SideNav.Link>
                </SideNav.Group>
              </SideNav.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: 'ルーターのリンクへの差し替え',
                en: 'Using your router’s link',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`renderAnchor`は、リンクの要素そのものを差し替えます。受け取るpropsには`href`と`className`、`children`、`aria-current`が入っています。ドロワーを閉じる`onClick`のように、渡した属性もすべて入っています。',
                en: '`renderAnchor` replaces the link element itself. The props it receives hold `href`, `className`, `children` and `aria-current`, plus every attribute you passed, such as an `onClick` that closes a drawer.',
              })}
            </Rich>
          </p>
          <CodeBlock
            code={`<SideNav.Link
  current={matchPath(item.path, pathname) !== null}
  href={href(item.path)}
  onClick={closeDrawer}
  renderAnchor={({ children, ...props }) => (
    <Link {...props}>{children}</Link>
  )}
>
  {item.name}
</SideNav.Link>`}
            lang="tsx"
          />
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">SideNav.Root</Heading>
        <PropsTable
          inherits={inheritsOf('SideNav.Root')}
          items={propsOf('SideNav.Root')}
        />
        <Heading level="h3">SideNav.Group</Heading>
        <PropsTable
          inherits={inheritsOf('SideNav.Group')}
          items={propsOf('SideNav.Group')}
        />
        <Heading level="h3">SideNav.Link</Heading>
        <PropsTable
          inherits={inheritsOf('SideNav.Link')}
          items={propsOf('SideNav.Link')}
        />
      </section>
    </div>
  );
}
