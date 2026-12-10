import { text } from '@k8ordo/i18n';
import { Anchor } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import styles from '../../../../../styles/pages/ui/components/anchor.module.css';

export default function AnchorPage() {
  return (
    <ComponentPage
      description={pages.Anchor.description()}
      importCode="import { Anchor } from '@k8ordo/ui';"
      name="Anchor"
      story="components-navigation-anchor--external"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Anchor href="https://example.com" openInNewTab>
  External Link
</Anchor>`}
        >
          <Anchor href="https://example.com" openInNewTab>
            External Link
          </Anchor>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '新しいタブで開くリンク',
          en: 'Opening in a new tab',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '要素の差し替え',
          en: 'Replacing the element',
        })}
      >
        <p className={styles.note}>
          <Rich>
            {text({
              ja: 'フレームワークの`Link`のようなリンクに差し替えるときは`renderAnchor`を渡します。受け取ったpropsは、`kind`を外してから差し替えた要素に展開します。`kind`は外部か内部かを示す値で、属性ではありません。',
              en: 'To swap in a framework’s link component, pass `renderAnchor`. Spread the props it receives onto the replacement element, after taking out `kind`. It says whether the link is internal or external, and it is not an attribute.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={`import Link from 'next/link';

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
      </ComponentExample>
    </ComponentPage>
  );
}
