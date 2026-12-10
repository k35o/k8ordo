import { text } from '@k8ordo/i18n';
import { TableOfContents } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/table-of-contents.module.css';

const USAGE = `<TableOfContents
  items={[
    {
      id: 'usage',
      label: 'Basic usage',
      children: [{ id: 'active', label: 'How the current heading is chosen' }],
    },
  ]}
/>`;

const howTheCurrentHeading = () =>
  text({
    ja: '現在の見出しの決め方',
    en: 'How the current heading is chosen',
  });

const ITEMS = () => [
  {
    id: 'usage',
    label: basicUsageTitle(),
    children: [
      {
        id: 'active',
        label: howTheCurrentHeading(),
      },
    ],
  },
];

export default function TableOfContentsPage() {
  return (
    <ComponentPage
      description={pages.TableOfContents.description()}
      importCode="import { TableOfContents } from '@k8ordo/ui';"
      name="TableOfContents"
      story="components-navigation-table-of-contents--default"
    >
      <ComponentExample id="usage" title={basicUsageTitle()}>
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
      </ComponentExample>
      <ComponentExample id="active" title={howTheCurrentHeading()}>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '見出しの`scroll-margin-block-start`の位置を基準に、そこを最後に越えた見出しを現在の見出しとします。固定ヘッダーの高さを見出しの`scroll-margin`に指定しておけば、目次から飛んだ見出しがそのまま選ばれます。ページの終わりまで来たときは、最後の節が短くても最後の見出しを選びます。縦書きのページでは読む向きで決めます。`vertical-rl`なら右から左、`vertical-lr`なら左から右です。',
              en: 'The current heading is the last one whose `scroll-margin-block-start` position has scrolled past the top. Give the headings the scroll margin your sticky header needs, and a heading reached from the contents becomes current. At the end of the document the last heading is current even if its section is short. A vertical document is read in its own direction: right to left for `vertical-rl`, left to right for `vertical-lr`.',
            })}
          </Rich>
        </p>
      </ComponentExample>
    </ComponentPage>
  );
}
