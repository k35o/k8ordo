import { text } from '@k8ordo/i18n';
import { Badge, Stack } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

import styles from '../../../../../styles/pages/ui/components/stack.module.css';

const sampleItems = ['Active', 'Pending', 'Error'] as const;
const SAMPLE_TONE = ['success', 'warning', 'error'] as const;

export default function StackPage() {
  return (
    <ComponentPage
      description={pages.Stack.description()}
      importCode="import { Stack } from '@k8ordo/ui';"
      name="Stack"
      story="components-layout-stack--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Stack direction="row" gap="sm">
  <Badge label="Active" tone="success" />
  <Badge label="Pending" tone="warning" />
  <Badge label="Error" tone="error" />
</Stack>`}
        >
          <Stack direction="row" gap="sm">
            {sampleItems.map((label, i) => (
              <Badge key={label} label={label} tone={SAMPLE_TONE[i]} />
            ))}
          </Stack>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '方向',
          en: 'Direction',
        })}
      >
        <ComponentPreview
          code={`<Stack direction="column" gap="sm">…</Stack>
<Stack direction="row" gap="sm">…</Stack>`}
        >
          <Stack direction="column" gap="md">
            <Stack direction="column" gap="sm">
              {sampleItems.map((label, i) => (
                <Badge key={label} label={label} tone={SAMPLE_TONE[i]} />
              ))}
            </Stack>
            <Stack direction="row" gap="sm">
              {sampleItems.map((label, i) => (
                <Badge key={label} label={label} tone={SAMPLE_TONE[i]} />
              ))}
            </Stack>
          </Stack>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '間隔',
          en: 'Gap',
        })}
      >
        <ComponentPreview code='<Stack direction="row" gap="none|sm|md|lg|xl">…</Stack>'>
          <Stack direction="column" gap="md">
            {(['none', 'sm', 'md', 'lg', 'xl'] as const).map((g) => (
              <Stack direction="row" gap={g} key={g}>
                <Badge label={`gap=${g}`} tone="neutral" variant="outline" />
                <Badge label="A" tone="info" />
                <Badge label="B" tone="info" />
                <Badge label="C" tone="info" />
              </Stack>
            ))}
          </Stack>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '整列と配分',
          en: 'Align and justify',
        })}
      >
        <ComponentPreview code='<Stack direction="row" align="center" justify="between">…</Stack>'>
          <div className={styles.surface}>
            <Stack align="center" direction="row" gap="md" justify="between">
              <Badge label="L" tone="info" />
              <Badge label="C" tone="success" />
              <Badge label="R" tone="warning" />
            </Stack>
          </div>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
