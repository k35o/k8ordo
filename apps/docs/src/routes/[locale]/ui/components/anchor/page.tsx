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
      story="components-navigation-anchor--open-in-new-tab"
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
        <p className={styles.note}>
          <Rich>
            {text({
              ja: '新しいタブで開くのは`openInNewTab`を渡したときだけです。別のサイトへのURLでも、渡さなければ同じタブで開きます。',
              en: 'A link opens in a new tab only with `openInNewTab`. Without it, even a URL to another site opens in the same tab.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Anchor href="https://example.com">
  Same Tab Link
</Anchor>
<Anchor href="https://example.com" openInNewTab>
  New Tab Link
</Anchor>`}
        >
          <Anchor href="https://example.com">Same Tab Link</Anchor>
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
              ja: 'フレームワークの`Link`のようなリンクに差し替えるときは`renderAnchor`を渡します。受け取ったpropsは、`kind`を外してから差し替えた要素に展開します。`kind`は`Link`に渡せるリンクかを示す値で、属性ではありません。同じタブで開くホストの無いURL（パスなど）は`internal`、ホストのあるURLと`openInNewTab`のリンクは`external`です。',
              en: 'To swap in a framework’s link component, pass `renderAnchor`. Spread the props it receives onto the replacement element, after taking out `kind`. It says whether a `Link` can take the link, and it is not an attribute: `internal` for a URL with no host (such as a path) that opens in the same tab, `external` for a URL with a host and for a link with `openInNewTab`.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={`import Link from 'next/link';

<Anchor
  href="/about"
  renderAnchor={({ kind, children, ...rest }) =>
    kind === 'internal' ? (
      <Link {...rest}>{children}</Link>
    ) : (
      <a {...rest}>{children}</a>
    )
  }
>
  About
</Anchor>`}
          lang="tsx"
        />
      </ComponentExample>
    </ComponentPage>
  );
}
