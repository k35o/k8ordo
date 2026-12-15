import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/code-block.module.css';

const SAMPLE = `export function Total({ items }: { items: Item[] }) {
  const done = items.filter((item) => item.done).length;
  return <p>{done} / {items.length}</p>;
}`;

const RATE = `const done = items.filter((item) => item.done).length;
const rate = done / items.length;
const rate = items.length === 0 ? 0 : done / items.length;`;

export default function CodeBlockPage() {
  return (
    <ComponentPage
      description={pages.CodeBlock.description()}
      importCode="import { CodeBlock } from '@k8ordo/ui/code-block';"
      name="CodeBlock"
      story="components-data-display-code-block--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          stage="article"
          code='<CodeBlock code={source} lang="tsx" />'
        >
          <div className={styles.frame}>
            <CodeBlock code={SAMPLE} lang="tsx" />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ファイル名',
          en: 'File name',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`title`を渡すと、見出しの行に言語名の代わりに表示します。見出しは`figure`の`figcaption`になります。',
              en: 'With `title`, the header shows it in place of the language. The header becomes the figure’s `figcaption`.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          stage="article"
          code='<CodeBlock code={source} lang="tsx" title="total.tsx" />'
        >
          <div className={styles.frame}>
            <CodeBlock code={SAMPLE} lang="tsx" title="total.tsx" />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '行の印',
          en: 'Line marks',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`marks`は、1から数える行番号に`highlight`か`add`、`remove`を付けます。追加と削除は、色のほかに`+`と`−`でも示します。',
              en: '`marks` marks lines by their 1-based number with `highlight`, `add` or `remove`. Additions and removals are shown with `+` and `−` as well as color.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          stage="article"
          code={`<CodeBlock
  code={source}
  lang="ts"
  marks={{ 1: 'highlight', 2: 'remove', 3: 'add' }}
/>`}
        >
          <div className={styles.frame}>
            <CodeBlock
              code={RATE}
              lang="ts"
              marks={{ 1: 'highlight', 2: 'remove', 3: 'add' }}
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '注記',
          en: 'Callouts',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`callouts`は、行の直後にその行の字下げにそろえて注記を置きます。配列を渡すと、書いた順に並びます。コピーされるのは`code`そのもので、印や注記は含まれません。',
              en: '`callouts` puts a note right under a line, indented like the line. An array puts several, in order. The copy button copies `code` exactly, without the marks or the notes.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          stage="article"
          code={`<CodeBlock
  callouts={{ 3: 'Guard the division when the list is empty' }}
  code={source}
  lang="ts"
/>`}
        >
          <div className={styles.frame}>
            <CodeBlock
              callouts={{ 3: 'Guard the division when the list is empty' }}
              code={RATE}
              lang="ts"
            />
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '色とダークモード',
          en: 'Colors and dark mode',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '色はk8oのブログと同じ固定の値で、デザイントークンは使いません。ライトはshikiの`one-light`、ダークは`plastic`です。色は`light-dark()`で書いているので、OSの設定と`data-color-scheme`が決める`color-scheme`に従います。外枠の線は無く、言語名かファイル名は同じ背景の上に小さなラベルとして置きます。shikiに無い言語名のコードは、色を付けずに表示します。',
              en: 'The colors are fixed values matching k8o’s blog, not design tokens: shiki’s `one-light` in light and `plastic` in dark. They are written as `light-dark()`, so they follow the `color-scheme` that the OS setting and `data-color-scheme` decide. There is no outer border, and the language or the file name sits as a small label at the top of the same background. A language shiki does not know renders as plain text.',
            })}
          </Rich>
        </p>
      </ComponentExample>
    </ComponentPage>
  );
}
