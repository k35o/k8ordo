import { text } from '@k8ordo/i18n';
import { Anchor, Button, Heading, Separator } from '@k8ordo/ui';
import { ChevronRightIcon, MailIcon } from '@k8ordo/ui/icons';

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
import styles from '../../../../../styles/pages/ui/components/button.module.css';

export default function ButtonPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Button" />
      <div className={page.stack}>
        <Heading level="h1">Button</Heading>
        <p className={page.lead}>
          <Rich>{pages.Button.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-buttons-button--primary`}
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
        <CodeBlock code="import { Button } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Button variant="solid" color="primary">
  Click me
</Button>`}
          >
            <Button color="primary" variant="solid">
              Click me
            </Button>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'バリアント', en: 'Variants' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Button variant="solid">Solid</Button>
<Button variant="outline">Outline</Button>
<Button variant="skeleton">Skeleton</Button>`}
          >
            <Button variant="solid">Solid</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="skeleton">Skeleton</Button>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '色', en: 'Colors' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Button color="primary">Primary</Button>
<Button color="secondary">Secondary</Button>
<Button color="base">Base</Button>`}
          >
            <Button color="primary">Primary</Button>
            <Button color="secondary">Secondary</Button>
            <Button color="base">Base</Button>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'サイズ', en: 'Sizes' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}
          >
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'アイコン付き', en: 'With icons' })}</Rich>
          </Heading>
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
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '全幅', en: 'Full width' })}</Rich>
          </Heading>
          <ComponentPreview code='<Button width="full">Full Width Button</Button>'>
            <div className={styles.frame}>
              <Button width="full">Full Width Button</Button>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview code="<Button disabled>Disabled</Button>">
            <Button disabled>Disabled</Button>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'リンク', en: 'As a link' })}</Rich>
          </Heading>
          <p>
            <Rich>
              {text({
                ja: '`href`を渡すと`<a>`を描きます。見た目はボタンと同じで、`download`などの属性は`<a>`に渡ります。新しいタブで開くときは、`target`の代わりに`openInNewTab`を渡します。`rel`と、新しいタブで開くことを読み上げる文言も付きます。Next.jsの`Link`のようなリンク部品は、`renderAnchor`で受け取ったpropsを展開して描きます。',
                en: 'With `href`, it renders an `<a>` that looks the same, and attributes such as `download` go to the `<a>`. To open it in a new tab, pass `openInNewTab` instead of `target`; it adds `rel` and wording that tells a screen reader so. A link component such as Next.js’s `Link` is drawn through `renderAnchor`, spreading the props it receives.',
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
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Button')} items={propsOf('Button')} />
      </section>
    </div>
  );
}
