import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { DropdownMenu } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import {
  DropdownMenuBasicPreview,
  DropdownMenuIconTriggerPreview,
  DropdownMenuPlacementPreview,
  DropdownMenuRadioPreview,
  DropdownMenuSizesPreview,
} from '../../../../../demos/ui/components/dropdown-menu-previews';

export default function DropdownMenuPage() {
  return (
    <ComponentPage
      description={pages.DropdownMenu.description()}
      importCode="import { DropdownMenu } from '@k8ordo/ui';"
      name="DropdownMenu"
      story="components-overlays-dropdown-menu--default"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'アイコンのトリガー',
          en: 'Icon trigger',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`icon`は名前の前に描きます。`iconOnly`を付けるとアイコンだけのボタンになり、`label`は読み上げの名前になります。開いたメニューと重なるので、ツールチップは出しません。',
              en: '`icon` is drawn before the name. With `iconOnly` the button shows the icon alone, and `label` becomes its accessible name. It shows no tooltip, which would cover the menu it opens.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`import { MoonIcon } from '@k8ordo/ui/icons';

<DropdownMenu.Root>
  <DropdownMenu.Trigger icon={<MoonIcon size="sm" />} label="Theme" />
  <DropdownMenu.Content>
    <DropdownMenu.Item label="Light" onAction={() => {}} />
    <DropdownMenu.Item label="Dark" onAction={() => {}} />
    <DropdownMenu.Item label="System" onAction={() => {}} />
  </DropdownMenu.Content>
</DropdownMenu.Root>

<DropdownMenu.Root>
  <DropdownMenu.Trigger
    icon={<MoonIcon size="lg" />}
    iconOnly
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'リンクの項目',
          en: 'Link items',
        })}
      >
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
    <DropdownMenu.Item href="/ui/styling" label="Styling" />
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
                href={href('/:locale/ui/styling')}
                label="Styling"
              />
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '1つを選ぶ項目',
          en: 'Picking one',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`RadioGroup`に並べた`RadioItem`は`<button role="menuitemradio">`になり、グループの`value`と同じ項目に印が付きます。印の無い項目を選ぶと`changeAction`をその`value`で呼んでメニューを閉じ、印の付いた項目を選ぶと閉じるだけです。`changeAction`が返したPromiseを待つあいだ、項目は選べません。フォームで送る値は`Select`で選びます。',
              en: 'A `RadioItem` in a `RadioGroup` renders a `<button role="menuitemradio">`, checked when its `value` is the group\'s. Choosing an unchecked item calls `changeAction` with its `value` and closes the menu; choosing the checked one only closes it. While a promise `changeAction` returned is pending, no item can be chosen. A value a form submits is picked with a `Select`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`const [version, setVersion] = useState('2');

<DropdownMenu.Root>
  <DropdownMenu.Trigger label={\`Version \${version}\`} />
  <DropdownMenu.Content>
    <DropdownMenu.RadioGroup
      changeAction={setVersion}
      label="Version shown"
      value={version}
    >
      <DropdownMenu.RadioItem label="Version 1" value="1" />
      <DropdownMenu.RadioItem label="Version 2" value="2" />
      <DropdownMenu.RadioItem label="Version 3" value="3" />
    </DropdownMenu.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>`}
        >
          <DropdownMenuRadioPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '配置',
          en: 'Placement',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
