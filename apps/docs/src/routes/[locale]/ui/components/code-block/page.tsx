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
import {
  InstallCommand,
  peerVersionOf,
} from '../../../../../components/install';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { inheritsOf, propsOf } from '../../../../../data/component-props';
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
    <div className={page.page}>
      <PageTitle name="CodeBlock" />
      <div className={page.stack}>
        <Heading level="h1">CodeBlock</Heading>
        <p className={page.lead}>
          <Rich>{pages.CodeBlock.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-code-block--default`}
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
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'ハイライトはサーバーで済ませるので、shikiはブラウザに送られません。`server-only`をimportしているので、Client Componentから読み込むとビルドがエラーになります。',
              en: 'Highlighting happens on the server, so shiki never reaches the browser. It imports `server-only`, so importing it from a Client Component fails the build.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code="import { CodeBlock } from '@k8ordo/ui/code-block';"
          lang="ts"
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: `shikiは任意のpeerなので、\`@k8ordo/ui/code-block\`を使うアプリが\`shiki\`の${peerVersionOf('@k8ordo/ui', 'shiki')}以上を入れます。`,
              en: `shiki is an optional peer: the application that uses \`@k8ordo/ui/code-block\` installs \`shiki\` ${peerVersionOf('@k8ordo/ui', 'shiki')} or later.`,
            })}
          </Rich>
        </p>
        <InstallCommand packages="shiki" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            stage="article"
            code='<CodeBlock code={source} lang="tsx" />'
          >
            <div className={styles.frame}>
              <CodeBlock code={SAMPLE} lang="tsx" />
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'ファイル名', en: 'File name' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '行の印', en: 'Line marks' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '注記', en: 'Callouts' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '色とダークモード', en: 'Colors and dark mode' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '色はk8oのブログと同じ固定の値で、デザイントークンは使いません。ライトはshikiの`one-light`、ダークは`plastic`です。色は`light-dark()`で書いているので、`.dark`が切り替える`color-scheme`に従います。外枠の線は無く、言語名かファイル名は同じ背景の上に小さなラベルとして置きます。shikiが知らない言語名のコードは、色を付けずに描きます。',
                en: 'The colors are fixed values matching k8o’s blog, not design tokens: shiki’s `one-light` in light and `plastic` in dark. They are written as `light-dark()`, so they follow the `color-scheme` that `.dark` switches. There is no outer border, and the language or the file name sits as a small label at the top of the same background. A language shiki does not know renders as plain text.',
              })}
            </Rich>
          </p>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('CodeBlock')}
          items={propsOf('CodeBlock')}
          messagesNote
        />
      </section>
    </div>
  );
}
