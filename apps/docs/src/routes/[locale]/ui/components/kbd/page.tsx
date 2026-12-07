import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Kbd, Separator } from '@k8ordo/ui';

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
import styles from '../../../../../styles/pages/ui/components/kbd.module.css';

export default function KbdPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Kbd" />
      <div className={page.stack}>
        <Heading level="h1">Kbd</Heading>
        <p className={page.lead}>
          <Rich>{pages.Kbd.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-kbd--default`}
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
        <CodeBlock code="import { Kbd } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview code="<Kbd>Esc</Kbd>">
            <Kbd>Esc</Kbd>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'キーの組み合わせ', en: 'Key combinations' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '同時に押すキーは、1キーずつ`Kbd`を並べます。',
                en: 'For keys pressed together, place one `Kbd` per key side by side.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Kbd>Ctrl</Kbd>
<Kbd>Shift</Kbd>
<Kbd>P</Kbd>`}
          >
            <span className={styles.keys}>
              <Kbd>Ctrl</Kbd>
              <Kbd>Shift</Kbd>
              <Kbd>P</Kbd>
            </span>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '記号のキー', en: 'Symbol keys' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`⌘`や`⇧`のような記号は、そのまま読み上げても意味が通りません。`label`を渡すと、見た目は記号のまま、読み上げには`label`を使います。',
                en: 'A symbol such as `⌘` or `⇧` makes no sense read aloud. Pass `label`: the symbol stays on screen, and the label is what a screen reader says.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Kbd label="Command">⌘</Kbd>
<Kbd>K</Kbd>`}
          >
            <span className={styles.keys}>
              <Kbd label="Command">⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable inherits={inheritsOf('Kbd')} items={propsOf('Kbd')} />
      </section>
    </div>
  );
}
