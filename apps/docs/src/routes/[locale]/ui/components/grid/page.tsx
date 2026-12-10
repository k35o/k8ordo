import { text } from '@k8ordo/i18n';
import { Card, Grid } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/grid.module.css';

function Cell({ children }: { children: string }) {
  return (
    <Card variant="outline">
      <div className={styles.cell}>{children}</div>
    </Card>
  );
}

export default function GridPage() {
  return (
    <ComponentPage
      description={pages.Grid.description()}
      importCode="import { Grid } from '@k8ordo/ui';"
      name="Grid"
      story="components-layout-grid--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Grid cols={3} gap="md">
  {items.map((label) => <Card>{label}</Card>)}
</Grid>`}
        >
          <Grid cols={3} gap="md">
            {['A', 'B', 'C', 'D', 'E', 'F'].map((label) => (
              <Cell key={label}>{label}</Cell>
            ))}
          </Grid>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '列数の指定',
          en: 'Fixed columns',
        })}
      >
        <ComponentPreview
          code={`<Grid cols={2} gap="sm">…</Grid>
<Grid cols={4} gap="sm">…</Grid>`}
        >
          <div className={page.stack}>
            {[2, 4].map((c) => (
              <Grid cols={c as 2 | 4} gap="sm" key={c}>
                {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((label) => (
                  <Cell key={label}>{label}</Cell>
                ))}
              </Grid>
            ))}
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '幅に合わせた列数',
          en: 'Auto-fill',
        })}
      >
        <p className={styles.note}>
          <Rich>
            {text({
              ja: '`cols`が`"auto-fill"`か`"auto-fit"`のときは、`minItemSize`でセルの最小の幅を決めます。列の数は幅に合わせて変わります。',
              en: 'With `cols="auto-fill"` or `"auto-fit"`, `minItemSize` sets the minimum width of a cell. The number of columns then follows the width.',
            })}
          </Rich>
        </p>
        <ComponentPreview code='<Grid cols="auto-fill" minItemSize={32} gap="md">…</Grid>'>
          <Grid cols="auto-fill" gap="md" minItemSize={32}>
            {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((label) => (
              <Cell key={label}>{label}</Cell>
            ))}
          </Grid>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
