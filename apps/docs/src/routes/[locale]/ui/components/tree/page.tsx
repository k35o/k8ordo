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
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import {
  TreeControlledPreview,
  TreePreview,
} from '../../../../../demos/ui/components/tree-previews';

import page from '../../../../../styles/page.module.css';

export default function TreePage() {
  return (
    <div className={page.page}>
      <PageTitle name="Tree" />
      <div className={page.stack}>
        <Heading level="h1">Tree</Heading>
        <p className={page.lead}>
          <Rich>{pages.Tree.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-tree--keyboard`}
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
        <CodeBlock code="import { Tree } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '項目は`{ id, label, icon?, children? }`の木で渡します。上下の矢印で、見えている項目を移動します。右の矢印は閉じた枝を開き、開いた枝では最初の子へ移ります。左の矢印は開いた枝を閉じ、それ以外では親へ戻ります。`Home`と`End`で先頭と末尾へ移り、`Enter`か`Space`で選びます。文字を入力すると、その文字で始まる項目へ移ります。',
                en: 'Pass the nodes as a tree of `{ id, label, icon?, children? }`. Up and Down move between the visible nodes. Right opens a closed branch, and on an open one moves to its first child. Left closes an open branch, or moves to the parent. `Home` and `End` go to the first and last node, and `Enter` or `Space` selects. Typing a character moves to the next node starting with it.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Tree
  defaultExpandedIds={['src']}
  items={[
    {
      id: 'src',
      label: 'src',
      children: [
        {
          id: 'components',
          label: 'components',
          children: [{ id: 'button', label: 'button.tsx' }],
        },
        { id: 'index', label: 'index.ts' },
      ],
    },
    { id: 'readme', label: 'README.md' },
  ]}
  label="Files"
/>`}
          >
            <TreePreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '開閉と選択の制御',
                en: 'Controlled expansion and selection',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '開いている枝（`expandedIds`）と選択（`selectedId`）は、外から渡せます。`changeAction`は選んだ項目の`id`を受け取ります。',
                en: 'The open branches (`expandedIds`) and the selection (`selectedId`) can be passed in. `changeAction` receives the `id` of the node picked.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`const [expandedIds, setExpandedIds] = useState<readonly string[]>(['src']);
const [selectedId, setSelectedId] = useState<string | null>(null);

<Tree
  expandedIds={expandedIds}
  items={files}
  label="Files"
  changeAction={setSelectedId}
  onExpandedIdsChange={setExpandedIds}
  selectedId={selectedId}
/>`}
          >
            <TreeControlledPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Tree')} items={propsOf('Tree')} />
      </section>
    </div>
  );
}
