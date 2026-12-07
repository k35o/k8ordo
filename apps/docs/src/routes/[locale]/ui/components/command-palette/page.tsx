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
import { CommandPalettePreview } from '../../../../../demos/ui/components/command-palette-previews';

import page from '../../../../../styles/page.module.css';

const USAGE = `const [isOpen, setIsOpen] = useState(false);

<CommandPalette
  isOpen={isOpen}
  onChange={setIsOpen}
  items={[
    {
      id: 'new-file',
      label: 'New file',
      group: 'File',
      shortcut: ['⌘', 'N'],
      onAction: createFile,
    },
    {
      id: 'theme',
      label: 'Toggle theme',
      group: 'View',
      keywords: ['dark', 'light'],
      onAction: toggleTheme,
    },
  ]}
/>`;

const SHORTCUT = `useEffect(() => {
  const listener = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      setIsOpen(true);
    }
  };
  document.addEventListener('keydown', listener);
  return () => {
    document.removeEventListener('keydown', listener);
  };
}, []);`;

export default function CommandPalettePage() {
  return (
    <div className={page.page}>
      <PageTitle name="CommandPalette" />
      <div className={page.stack}>
        <Heading level="h1">CommandPalette</Heading>
        <p className={page.lead}>
          <Rich>{pages.CommandPalette.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-command-palette--default`}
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
        <CodeBlock
          code="import { CommandPalette } from '@k8ordo/ui';"
          lang="ts"
        />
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
                ja: '`label`と`keywords`を、アプリの言語の規則で大文字と小文字を区別せずに絞り込みます。`↓`と`↑`で移動し、端では反対側へ回ります。`Enter`かクリックでパレットを閉じてから`onAction`を呼びます。フォーカスは検索欄に置いたままです。同じ`group`の項目は見出しの下にまとまり、`shortcut`のキーは`Kbd`で添えます。',
                en: 'It filters on `label` and `keywords`, ignoring case by the rules of the app’s language. `↓` and `↑` move through the matches and wrap around. `Enter` or a click closes the palette and then calls `onAction`. Focus stays in the search field. Items that share a `group` gather under its heading, and `shortcut` keys are drawn with `Kbd`.',
              })}
            </Rich>
          </p>
          <ComponentPreview code={USAGE}>
            <CommandPalettePreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: 'キーでの開閉',
                en: 'Opening and closing from a key',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '開閉は`Dialog`と同じく`isOpen`と`onChange`で行います。⌘KやCtrl+Kのようなキーは、アプリ側で割り当てます。閉じるとフォーカスは開く前の場所へ戻り、次に開いたときは空の検索から始まります。',
                en: 'Open and close it like `Dialog`, with `isOpen` and `onChange`. A key such as ⌘K or Ctrl+K is the application’s to wire. Closing returns focus to where it was, and the next opening starts from an empty search.',
              })}
            </Rich>
          </p>
          <CodeBlock code={SHORTCUT} lang="tsx" />
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('CommandPalette')}
          items={propsOf('CommandPalette')}
          messagesNote
        />
      </section>
    </div>
  );
}
