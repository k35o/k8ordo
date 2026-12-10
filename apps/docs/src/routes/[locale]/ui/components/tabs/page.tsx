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
  TabsBasicPreview,
  TabsControlledPreview,
} from '../../../../../demos/ui/components/tabs-previews';

import page from '../../../../../styles/page.module.css';

export default function TabsPage() {
  return (
    <ComponentPage
      description={pages.Tabs.description()}
      importCode="import { Tabs } from '@k8ordo/ui';"
      name="Tabs"
      story="components-navigation-tabs--primary"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '選択を制御する',
          en: 'Controlling the selection',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
