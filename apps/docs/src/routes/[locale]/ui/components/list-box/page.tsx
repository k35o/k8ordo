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
  ListBoxBasicPreview,
  ListBoxIconTriggerPreview,
  ListBoxSizesPreview,
} from '../../../../../demos/ui/components/list-box-previews';

import page from '../../../../../styles/page.module.css';

export default function ListBoxPage() {
  return (
    <div className={page.page}>
      <PageTitle name="ListBox" />
      <div className={page.stack}>
        <Heading level="h1">ListBox</Heading>
        <p className={page.lead}>
          <Rich>{pages.ListBox.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-list-box--default`}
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
        <CodeBlock code="import { ListBox } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`const OPTIONS: readonly Option[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
  { value: 'melon', label: 'Melon' },
];

const [selected, setSelected] = useState<string>();

<ListBox
  label="Fruit"
  onChange={(value) => setSelected(value)}
  options={OPTIONS}
  value={selected}
/>`}
          >
            <ListBoxBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<ListBox label="Fruit (sm)" options={OPTIONS} size="sm" />
<ListBox label="Fruit (md)" options={OPTIONS} size="md" />
<ListBox label="Fruit (lg)" options={OPTIONS} size="lg" />`}
          >
            <ListBoxSizesPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'アイコンのトリガー', en: 'Icon trigger' })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`import { ListIcon } from '@k8ordo/ui/icons';

<ListBox icon={<ListIcon />} label="Fruit" options={OPTIONS} />`}
          >
            <ListBoxIconTriggerPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable items={propsOf('ListBox')} />
      </section>
    </div>
  );
}
