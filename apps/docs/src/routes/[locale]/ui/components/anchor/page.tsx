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

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/anchor.module.css';

export default function AnchorPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Anchor" />
      <div className={page.stack}>
        <Heading level="h1">Anchor</Heading>
        <p className={page.lead}>
          <Rich>{pages.Anchor.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-navigation-anchor--external`}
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
        <CodeBlock code="import { Anchor } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Anchor href="https://example.com" openInNewTab>
  External Link
</Anchor>`}
          >
            <Anchor href="https://example.com" openInNewTab>
              External Link
            </Anchor>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '新しいタブで開くリンク',
                en: 'Opening in a new tab',
              })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`<Anchor href="#">
  Same Tab Link
</Anchor>
<Anchor href="https://example.com" openInNewTab>
  New Tab Link
</Anchor>`}
          >
            <Anchor href="#">Same Tab Link</Anchor>
            <Anchor href="https://example.com" openInNewTab>
              New Tab Link
            </Anchor>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '要素の差し替え', en: 'Replacing the element' })}
            </Rich>
          </Heading>
          <p className={styles.note}>
            <Rich>
              {text({
                ja: 'Next.jsの`Link`のように、フレームワークのリンクに差し替えるときは`renderAnchor`を渡します。受け取ったpropsは、`kind`を外してから差し替えた要素に展開します。`kind`は外部か内部かを示す値で、属性ではありません。',
                en: 'To swap in a framework link such as Next.js’s `Link`, pass `renderAnchor`. Spread the props it receives onto the replacement element, after taking out `kind`. It says whether the link is internal or external, and it is not an attribute.',
              })}
            </Rich>
          </p>
          <CodeBlock
            code={`// Swap in the Next.js Link
import Link from 'next/link';

<Anchor
  href="/about"
  renderAnchor={({ children, ...rest }) => (
    <Link {...rest}>{children}</Link>
  )}
>
  About
</Anchor>`}
            lang="tsx"
          />
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Anchor')} items={propsOf('Anchor')} />
      </section>
    </div>
  );
}
