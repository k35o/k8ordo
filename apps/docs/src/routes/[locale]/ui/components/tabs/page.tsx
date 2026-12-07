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
import { propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import {
  TabsBasicPreview,
  TabsControlledPreview,
} from '../../../../../demos/ui/components/tabs-previews';

import page from '../../../../../styles/page.module.css';

export default function TabsPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Tabs" />
      <div className={page.stack}>
        <Heading level="h1">Tabs</Heading>
        <p className={page.lead}>
          <Rich>{pages.Tabs.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-navigation-tabs--primary`}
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
        <CodeBlock code="import { Tabs } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Tabs.Root defaultSelectedId="overview">
  <Tabs.List label="Navigation">
    <Tabs.Tab id="overview">Overview</Tabs.Tab>
    <Tabs.Tab id="settings">Settings</Tabs.Tab>
    <Tabs.Tab id="history">History</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id="overview">
    <p>Overview content goes here.</p>
  </Tabs.Panel>
  <Tabs.Panel id="settings">
    <p>Settings content goes here.</p>
  </Tabs.Panel>
  <Tabs.Panel id="history">
    <p>History content goes here.</p>
  </Tabs.Panel>
</Tabs.Root>`}
          >
            <TabsBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '選択を制御する', en: 'Controlling the selection' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`selectedId`と`changeAction`で選択を持ちます。制御しないときは`defaultSelectedId`が要ります。タブの印はすぐに切り替わり、パネルは選択の遅延値で入れ替わります。suspendするパネルは、用意できるまで前のパネルを残します。タブを選んだtransitionには`tabs`と、並びで後ろなら`tabs-forward`、前なら`tabs-backward`の種類が付きます。パネルが動くのはこのときだけで、タブのある側から少しずれて入ります。ページの移動では動かず、動きを減らす設定では止まります。',
                en: '`selectedId` and `changeAction` hold the selection; without them, `defaultSelectedId` is required. The selected tab is marked at once, and the panels follow a deferred copy of the selection, so a suspending panel keeps the previous one on screen until it is ready. Selecting a tab tags its transition `tabs`, plus `tabs-forward` or `tabs-backward` by whether the new tab comes after or before the old one. Only then do the panels move, sliding in a little from the side the tab lies on; they stay still in a page change and under reduced motion.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`const [selectedId, setSelectedId] = useState('settings');

<Tabs.Root changeAction={setSelectedId} selectedId={selectedId}>
  <Tabs.List label="Navigation">
    <Tabs.Tab id="overview">Overview</Tabs.Tab>
    <Tabs.Tab id="settings">Settings</Tabs.Tab>
    <Tabs.Tab id="history">History</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id="overview">
    <p>Overview content goes here.</p>
  </Tabs.Panel>
  <Tabs.Panel id="settings">
    <p>Settings content goes here.</p>
  </Tabs.Panel>
  <Tabs.Panel id="history">
    <p>History content goes here.</p>
  </Tabs.Panel>
</Tabs.Root>`}
          >
            <TabsControlledPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">Tabs.Root</Heading>
        <PropsTable items={propsOf('Tabs.Root')} />
        <Heading level="h3">Tabs.List</Heading>
        <PropsTable items={propsOf('Tabs.List')} />
        <Heading level="h3">Tabs.Tab</Heading>
        <PropsTable items={propsOf('Tabs.Tab')} />
        <Heading level="h3">Tabs.Panel</Heading>
        <PropsTable items={propsOf('Tabs.Panel')} />
      </section>
    </div>
  );
}
