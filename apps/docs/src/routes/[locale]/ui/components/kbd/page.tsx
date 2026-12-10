import { text } from '@k8ordo/i18n';
import { Kbd } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/kbd.module.css';

export default function KbdPage() {
  return (
    <ComponentPage
      description={pages.Kbd.description()}
      importCode="import { Kbd } from '@k8ordo/ui';"
      name="Kbd"
      story="components-data-display-kbd--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code="<Kbd>Esc</Kbd>">
          <Kbd>Esc</Kbd>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'キーの組み合わせ',
          en: 'Key combinations',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '記号のキー',
          en: 'Symbol keys',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
