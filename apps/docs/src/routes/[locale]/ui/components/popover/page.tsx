import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import {
  PopoverBasicPreview,
  PopoverPlacementPreview,
} from '../../../../../demos/ui/components/popover-previews';

export default function PopoverPage() {
  return (
    <ComponentPage
      description={pages.Popover.description()}
      importCode="import { Popover } from '@k8ordo/ui';"
      name="Popover"
      story="components-overlays-popover--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Popover.Root>
  <Popover.Trigger
    renderItem={(props) => (
      <Button {...props} type="button">
        Open Popover
      </Button>
    )}
  />
  <Popover.Content label="Details">
    <p className={styles.body}>Popover content goes here.</p>
  </Popover.Content>
</Popover.Root>`}
        >
          <PopoverBasicPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '配置',
          en: 'Placement',
        })}
      >
        <ComponentPreview
          code={`<Popover.Root placement="top">
  <Popover.Trigger
    renderItem={(props) => (
      <Button {...props} type="button">Top</Button>
    )}
  />
  <Popover.Content label="Top placement">
    <p className={styles.body}>Top placement</p>
  </Popover.Content>
</Popover.Root>`}
        >
          <PopoverPlacementPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
