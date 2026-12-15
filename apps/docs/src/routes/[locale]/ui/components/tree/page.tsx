import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';
import {
  TreeControlledPreview,
  TreePreview,
} from '../../../../../demos/ui/components/tree-previews';

import page from '../../../../../styles/page.module.css';

export default function TreePage() {
  return (
    <ComponentPage
      description={pages.Tree.description()}
      importCode="import { Tree } from '@k8ordo/ui';"
      name="Tree"
      story="components-data-display-tree--keyboard"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '開閉と選択の制御',
          en: 'Controlled expansion and selection',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: "開いている枝（`expandedIds`）と選択（`selectedId`）は、外から渡せます。何も選んでいない`selectedId`は`''`です。`changeAction`は選んだ項目の`id`を受け取ります。",
              en: "The open branches (`expandedIds`) and the selection (`selectedId`) can be passed in. A `selectedId` of `''` selects nothing. `changeAction` receives the `id` of the node picked.",
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`const [expandedIds, setExpandedIds] = useState<readonly string[]>(['src']);
const [selectedId, setSelectedId] = useState('');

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
      </ComponentExample>
    </ComponentPage>
  );
}
