import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, TableOfContents } from '@k8ordo/ui';
import type { ReactNode } from 'react';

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
import styles from '../../../../../styles/pages/ui/components/table-of-contents.module.css';

const activeTitle = () =>
  text({ ja: '現在の見出しの決め方', en: 'How the current heading is chosen' });

const USAGE = `<TableOfContents
  items={[
    { id: 'import', label: 'Import' },
    {
      id: 'usage',
      label: 'Usage',
      children: [{ id: 'active', label: 'How the current heading is chosen' }],
    },
    { id: 'props', label: 'Props' },
  ]}
/>`;

// 目次はこのページ自身の見出しを指す。Heading はクラスを受けないので、
// id と scroll-margin は包む要素に付ける
const Section = ({ id, children }: { id: string; children: ReactNode }) => (
  <div className={styles.section} id={id}>
    {children}
  </div>
);

const ITEMS = () => [
  { id: 'import', label: importTitle() },
  {
    id: 'usage',
    label: usageTitle(),
    children: [{ id: 'active', label: activeTitle() }],
  },
  { id: 'props', label: propsTitle() },
];

export default function TableOfContentsPage() {
  return (
    <div className={page.page}>
      <PageTitle name="TableOfContents" />
      <div className={page.stack}>
        <Heading level="h1">TableOfContents</Heading>
        <p className={page.lead}>
          <Rich>{pages.TableOfContents.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-navigation-table-of-contents--default`}
            openInNewTab
          >
            <Rich>{storybookLink()}</Rich>
          </Anchor>
        </div>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Section id="import">
          <Heading level="h2">
            <Rich>{importTitle()}</Rich>
          </Heading>
        </Section>
        <CodeBlock
          code="import { TableOfContents } from '@k8ordo/ui';"
          lang="ts"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Section id="usage">
            <Heading level="h2">
              <Rich>{usageTitle()}</Rich>
            </Heading>
          </Section>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '見出しは`{ id, label, children? }`の木で渡します。下の目次はこのページ自身の見出しを指しているので、スクロールすると現在の見出しが動きます。',
                en: 'Pass the headings as a tree of `{ id, label, children? }`. The contents below point at this page’s own headings, so the current one moves as you scroll.',
              })}
            </Rich>
          </p>
          <ComponentPreview code={USAGE}>
            <div className={styles.frame}>
              <TableOfContents items={ITEMS()} />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Section id="active">
            <Heading level="h3">
              <Rich>{activeTitle()}</Rich>
            </Heading>
          </Section>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '見出しの`scroll-margin-block-start`の位置を基準に、そこを最後に越えた見出しを現在の見出しとします。固定ヘッダーの高さを見出しの`scroll-margin`に指定しておけば、目次から飛んだ見出しがそのまま選ばれます。文書の終わりまで来たときは、最後の節が短くても最後の見出しを選びます。縦書きの文書では読む向きで決めます。`vertical-rl`なら右から左、`vertical-lr`なら左から右です。',
                en: 'The current heading is the last one whose `scroll-margin-block-start` position has scrolled past the top. Give the headings the scroll margin your sticky header needs, and a heading reached from the contents becomes current. At the end of the document the last heading is current even if its section is short. A vertical document is read in its own direction: right to left for `vertical-rl`, left to right for `vertical-lr`.',
              })}
            </Rich>
          </p>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Section id="props">
          <Heading level="h2">
            <Rich>{propsTitle()}</Rich>
          </Heading>
        </Section>
        <PropsTable
          inherits={inheritsOf('TableOfContents')}
          items={propsOf('TableOfContents')}
          messagesNote
        />
      </section>
    </div>
  );
}
