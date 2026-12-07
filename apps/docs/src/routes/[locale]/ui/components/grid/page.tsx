import { text } from '@k8ordo/i18n';
import { Anchor, Card, Grid, Heading, Separator } from '@k8ordo/ui';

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
    <div className={page.page}>
      <PageTitle name="Grid" />
      <div className={page.stack}>
        <Heading level="h1">Grid</Heading>
        <p className={page.lead}>
          <Rich>{pages.Grid.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-layout-grid--default`}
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
        <CodeBlock code="import { Grid } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '列数の指定', en: 'Fixed columns' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'Auto-fill', en: 'Auto-fill' })}</Rich>
          </Heading>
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Grid')} items={propsOf('Grid')} />
      </section>
    </div>
  );
}
