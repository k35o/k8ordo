import { text } from '@k8ordo/i18n';
import { Alert, Anchor, Heading, Prose, Separator } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/prose.module.css';

export default function ProsePage() {
  return (
    <div className={page.page}>
      <PageTitle name="Prose" />
      <div className={page.stack}>
        <Heading level="h1">Prose</Heading>
        <p className={page.lead}>
          <Rich>{pages.Prose.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-prose--default`}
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
        <CodeBlock code="import { Prose } from '@k8ordo/ui';" lang="ts" />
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
                ja: 'ベースのスタイルは見出しとリスト、余白、強調をリセットします。`Prose`の中でだけ、本文の組版が戻ります。行間は広め（`leading-loose`）で、見出しは詰め組み（`palt`）です。日本語の`em`は傍点で示します。',
                en: 'The base styles reset headings, lists, margins and emphasis. Inside `Prose`, the typesetting of body text comes back: loose leading (`leading-loose`), proportional kana in headings (`palt`), and emphasis dots for Japanese `em`.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<article>
  <Prose>
    <MDXContent />
  </Prose>
</article>`}
          >
            <div className={styles.frame} lang="ja">
              <Prose>
                <h2>はじめに</h2>
                <p>
                  本文の中の<strong>強い強調</strong>と<em>強調</em>、
                  <a href="https://ordo.k8o.me">リンク</a>、
                  <code>inline code</code> が、読みやすく並ぶ。
                </p>
                <ul>
                  <li>リセットで消えた黒丸が戻る</li>
                  <li>番号付きのリストも同じ</li>
                </ul>
                <blockquote>
                  <p>引用は罫線と控えめな文字色で示す。</p>
                </blockquote>
              </Prose>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'コンポーネントの配置', en: 'Components inside' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '組版が効くのは、クラスの無い素の要素だけです。コンポーネントはどれもクラスを持つので、自分の見た目のままです。前後の間隔だけが本文と同じになります。MDXで要素をコンポーネントに対応づければその見た目に、素のままなら本文の見た目になります。',
                en: 'Only bare elements, without a class, are typeset. Every component has a class, so it keeps its own look, and only the space around it follows the text. Map an MDX element to a component to give it the component’s look, or leave it bare to give it the text’s.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Prose>
  <p>A paragraph before the component.</p>
  <Alert message={['First note', 'Second note']} tone="info" />
  <p>A paragraph after it.</p>
</Prose>`}
          >
            <div className={styles.frame}>
              <Prose>
                <p>A paragraph before the component.</p>
                <Alert message={['First note', 'Second note']} tone="info" />
                <p>A paragraph after it.</p>
              </Prose>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '縦書き', en: 'Vertical writing' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`.writing-v`の中では、本の組み方にならって段落の頭を1字下げます。',
                en: 'Under `.writing-v`, each paragraph’s first line is indented one character, as a book is set.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<div className="writing-v">
  <Prose>
    <p>…</p>
  </Prose>
</div>`}
          >
            <div className={`writing-v ${styles.vertical}`} lang="ja">
              <Prose>
                <h2>縦書き</h2>
                <p>縦書きでは、段落の頭を一字下げて組む。</p>
                <p>二つ目の段落も、同じく一字下げる。</p>
              </Prose>
            </div>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Prose')} items={propsOf('Prose')} />
      </section>
    </div>
  );
}
