import { text } from '@k8ordo/i18n';
import * as icons from '@k8ordo/ui/icons';
import type { ReactNode } from 'react';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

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
    <ComponentPage
      description={pages.Icons.description()}
      importCode="import { CheckIcon, XIcon } from '@k8ordo/ui/icons';"
      name="Icons"
      story="components-icons--sizes"
    >
      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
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
      </ComponentExample>

      <ComponentExample title={basicUsageTitle()}>
        <div className={styles.grid}>
          {Object.entries(shapes).map(([name, Icon]) => (
            <IconCard key={name} name={name}>
              <Icon />
            </IconCard>
          ))}
        </div>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '独自のアイコン',
          en: 'Your own icons',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ロゴはここにありません。ロゴや、ここに無い絵は`BaseIcon`の`renderItem`で`<svg>`をレンダーします。`size`の刻みと`aria-hidden`が、ほかのアイコンと同じになります。',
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
      </ComponentExample>
    </ComponentPage>
  );
}
