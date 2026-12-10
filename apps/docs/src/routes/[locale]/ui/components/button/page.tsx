import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';
import { ChevronRightIcon, MailIcon } from '@k8ordo/ui/icons';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import styles from '../../../../../styles/pages/ui/components/button.module.css';

export default function ButtonPage() {
  return (
    <ComponentPage
      description={pages.Button.description()}
      importCode="import { Button } from '@k8ordo/ui';"
      name="Button"
      story="components-buttons-button--primary"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<Button variant="solid" color="primary">
  Click me
</Button>`}
        >
          <Button color="primary" variant="solid">
            Click me
          </Button>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'バリアント',
          en: 'Variants',
        })}
      >
        <ComponentPreview
          code={`<Button variant="solid">Solid</Button>
<Button variant="outline">Outline</Button>
<Button variant="skeleton">Skeleton</Button>`}
        >
          <Button variant="solid">Solid</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="skeleton">Skeleton</Button>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '色',
          en: 'Colors',
        })}
      >
        <ComponentPreview
          code={`<Button color="primary">Primary</Button>
<Button color="secondary">Secondary</Button>
<Button color="base">Base</Button>`}
        >
          <Button color="primary">Primary</Button>
          <Button color="secondary">Secondary</Button>
          <Button color="base">Base</Button>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
        <ComponentPreview
          code={`<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}
        >
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'アイコン付き',
          en: 'With icons',
        })}
      >
        <ComponentPreview
          code={`import { ChevronRightIcon, MailIcon } from '@k8ordo/ui/icons';

<Button startIcon={<MailIcon size="sm" />}>
  Send Email
</Button>
<Button endIcon={<ChevronRightIcon size="sm" />}>
  Next
</Button>`}
        >
          <Button startIcon={<MailIcon size="sm" />}>Send Email</Button>
          <Button endIcon={<ChevronRightIcon size="sm" />}>Next</Button>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '全幅',
          en: 'Full width',
        })}
      >
        <ComponentPreview code='<Button width="full">Full Width Button</Button>'>
          <div className={styles.frame}>
            <Button width="full">Full Width Button</Button>
          </div>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview code="<Button disabled>Disabled</Button>">
          <Button disabled>Disabled</Button>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'リンク',
          en: 'As a link',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`href`を渡すと`<a>`をレンダーします。見た目はボタンと同じで、`download`などの属性は`<a>`に渡ります。新しいタブで開くときは、`target`の代わりに`openInNewTab`を渡します。`rel`と、新しいタブで開くことを読み上げる文言も付きます。フレームワークの`Link`のようなリンクのコンポーネントは、`renderAnchor`で受け取ったpropsを展開してレンダーします。',
              en: 'With `href`, it renders an `<a>` that looks the same, and attributes such as `download` go to the `<a>`. To open it in a new tab, pass `openInNewTab` instead of `target`; it adds `rel` and wording that tells a screen reader so. A framework’s link component, such as a `Link` is drawn through `renderAnchor`, spreading the props it receives.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Button href="https://example.com" variant="outline">
  Visit
</Button>`}
        >
          <Button href="https://example.com" variant="outline">
            Visit
          </Button>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
