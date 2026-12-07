import { text } from '@k8ordo/i18n';
import { Anchor, Card, Heading, Separator } from '@k8ordo/ui';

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
import { CardActionPreview } from '../../../../../demos/ui/components/card-previews';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/card.module.css';

export default function CardPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Card" />
      <div className={page.stack}>
        <Heading level="h1">Card</Heading>
        <p className={page.lead}>
          <Rich>{pages.Card.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-card--primary`}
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
        <CodeBlock code="import { Card } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Card>
  <div className={styles.body}>Card content</div>
</Card>`}
          >
            <Card>
              <div className={styles.body}>Card content</div>
            </Card>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '幅', en: 'Width' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Card width="full">
  <div className={styles.body}>Full width</div>
</Card>
<Card width="fit">
  <div className={styles.body}>Fit content</div>
</Card>`}
          >
            <div className={styles.frame}>
              <Card width="full">
                <div className={styles.body}>Full width</div>
              </Card>
            </div>
            <Card width="fit">
              <div className={styles.body}>Fit content</div>
            </Card>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'リンクとボタン', en: 'Link and button' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`href`を渡すとカード全体が1つのリンクに、`action`を渡すと1つのボタンになります。キーボードでも押せて、読み上げではカードの中の文字が名前になります。中のリンクやボタンは、その上で別に押せます。',
                en: 'With `href` the whole card is one link, and with `action` one button. A keyboard reaches it, and a screen reader names it by the text in the card. Links and buttons inside the card stay pressable on their own.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Card href="/articles/1">
  <div className={styles.body}>
    <Heading level="h4">Article title</Heading>
    <a href="/tags/react">React</a>
  </div>
</Card>
<Card action={choose}>
  <div className={styles.body}>Go with this plan</div>
</Card>`}
          >
            <Card href="https://example.com/articles/1">
              <div className={styles.body}>
                <Heading level="h4">Article title</Heading>
                <div className={styles.tags}>
                  <a href="https://example.com/tags/react">React</a>
                </div>
              </div>
            </Card>
            <CardActionPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">Interactive</Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`interactive`は見た目だけを付けます。ホバーで少し大きく、押すと少し小さくなります。中身を自分のリンクで包むときに使います。',
                en: '`interactive` gives the look alone: the card grows a little on hover and shrinks a little when pressed. Use it when you wrap the content in a link of your own.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Card interactive>
  <a className={styles.body} href="https://example.com">
    Hover to scale up
  </a>
</Card>`}
          >
            <Card interactive>
              <a className={styles.link} href="https://example.com">
                Hover to scale up
              </a>
            </Card>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">Appearance</Heading>
          <ComponentPreview
            code={`<Card variant="shadow">
  <div className={styles.body}>Shadow</div>
</Card>
<Card variant="outline">
  <div className={styles.body}>Bordered</div>
</Card>`}
          >
            <Card variant="shadow">
              <div className={styles.body}>Shadow</div>
            </Card>
            <Card variant="outline">
              <div className={styles.body}>Bordered</div>
            </Card>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Card')} items={propsOf('Card')} />
      </section>
    </div>
  );
}
