import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';
import * as icons from '@k8ordo/ui/icons';
import type { ReactNode } from 'react';

import { CodeBlock } from '../../../../../components/code-block';
import {
  importTitle,
  propsTitle,
  storybookLink,
  usageTitle,
} from '../../../../../components/component-page';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/icons.module.css';

const { BaseIcon, ...shapes } = icons;
const { CheckIcon } = shapes;

const IconCard = ({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) => (
  <div className={styles.card}>
    {children}
    <p className={styles.name}>{name}</p>
  </div>
);

export default function IconsPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Icons" />
      <div className={page.stack}>
        <Heading level="h1">Icons</Heading>
        <p className={page.lead}>
          <Rich>{pages.Icons.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-icons--sizes`}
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
        <CodeBlock
          code="import { CheckIcon, XIcon } from '@k8ordo/ui/icons';"
          lang="ts"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
        </Heading>
        <div className={styles.sizes}>
          {(['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const).map(
            (size) => (
              <div key={size} className={styles.size}>
                <CheckIcon size={size} />
                <p className={styles.note}>{size}</p>
              </div>
            ),
          )}
        </div>
        <CodeBlock
          code={`<CheckIcon size="xs" />  {/* 12px */}
<CheckIcon size="sm" />  {/* 16px */}
<CheckIcon size="md" />  {/* 24px (default) */}
<CheckIcon size="lg" />  {/* 32px */}
<CheckIcon size="xl" />  {/* 40px */}
<CheckIcon size="2xl" /> {/* 48px */}
<CheckIcon size="3xl" /> {/* 56px */}`}
          lang="tsx"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{usageTitle()}</Rich>
        </Heading>
        <div className={styles.grid}>
          {Object.entries(shapes).map(([name, Icon]) => (
            <IconCard key={name} name={name}>
              <Icon />
            </IconCard>
          ))}
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: '自分のアイコン', en: 'Your own icons' })}</Rich>
        </Heading>
        <p>
          <Rich>
            {text({
              ja: 'ロゴはここにありません。ロゴや、ここに無い絵は`BaseIcon`の上に描きます。`size`の刻みと`aria-hidden`が、ほかのアイコンと同じになります。',
              en: 'There are no logos here. Draw a logo, or any shape this set lacks, on `BaseIcon`. It gets the same `size` steps and the same `aria-hidden` as the other icons.',
            })}
          </Rich>
        </p>
        <div className={styles.sizes}>
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <BaseIcon
              key={size}
              renderItem={(props) => (
                <svg {...props} fill="currentColor" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="5" />
                </svg>
              )}
              size={size}
            />
          ))}
        </div>
        <CodeBlock
          code={`import { BaseIcon } from '@k8ordo/ui/icons';
import type { BaseIconProps } from '@k8ordo/ui/icons';

export const DotIcon = ({ size = 'md' }: Partial<BaseIconProps>) => (
  <BaseIcon
    renderItem={(props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="5" />
      </svg>
    )}
    size={size}
  />
);`}
          lang="tsx"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <p className={styles.note}>
          <Rich>
            {text({
              ja: 'アイコンが受け取るのは`size`だけです。向きや状態で形を変えたいときは、`ChevronDownIcon`や`TriangleAlertIcon`のように、その形のアイコンを選びます。`BaseIcon`は`renderItem`に渡した`<svg>`へ、大きさのクラスと`aria-hidden`を渡します。',
              en: 'Every icon takes `size` and nothing else. To change the shape with a direction or a status, pick the icon of that shape, such as `ChevronDownIcon` or `TriangleAlertIcon`. `BaseIcon` hands the size class and `aria-hidden` to the `<svg>` you return from `renderItem`.',
            })}
          </Rich>
        </p>
        <PropsTable items={propsOf('CheckIcon')} />
        <Heading level="h3">BaseIcon</Heading>
        <PropsTable items={propsOf('BaseIcon')} />
      </section>
    </div>
  );
}
