import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import {
  ListBoxBasicPreview,
  ListBoxIconTriggerPreview,
  ListBoxSizesPreview,
} from '../../../../../demos/ui/components/list-box-previews';

export default function ListBoxPage() {
  return (
    <ComponentPage
      description={pages.ListBox.description()}
      importCode="import { ListBox } from '@k8ordo/ui';"
      name="ListBox"
      story="components-overlays-list-box--default"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
        <ComponentPreview
          code={`<ListBox label="Fruit (sm)" options={OPTIONS} size="sm" />
<ListBox label="Fruit (md)" options={OPTIONS} size="md" />
<ListBox label="Fruit (lg)" options={OPTIONS} size="lg" />`}
        >
          <ListBoxSizesPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'アイコンのトリガー',
          en: 'Icon trigger',
        })}
      >
        <ComponentPreview
          code={`import { ListIcon } from '@k8ordo/ui/icons';

<ListBox icon={<ListIcon />} label="Fruit" options={OPTIONS} />`}
        >
          <ListBoxIconTriggerPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
