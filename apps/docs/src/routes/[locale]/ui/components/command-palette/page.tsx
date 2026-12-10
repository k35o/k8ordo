import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../../components/code-block';
import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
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
    <ComponentPage
      description={pages.CommandPalette.description()}
      importCode="import { CommandPalette } from '@k8ordo/ui';"
      name="CommandPalette"
      story="components-overlays-command-palette--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`label`と`keywords`を、アプリの言語の規則で大文字と小文字を区別せずに絞り込みます。`↓`と`↑`で移動し、端では反対側へ回ります。`Enter`かクリックでパレットを閉じてから`onAction`を呼びます。フォーカスは検索フィールドに置いたままです。同じ`group`の項目は見出しの下にまとまり、`shortcut`のキーは`Kbd`で添えます。',
              en: 'It filters on `label` and `keywords`, ignoring case by the rules of the app’s language. `↓` and `↑` move through the matches and wrap around. `Enter` or a click closes the palette and then calls `onAction`. Focus stays in the search field. Items that share a `group` gather under its heading, and `shortcut` keys are drawn with `Kbd`.',
            })}
          </Rich>
        </p>
        <ComponentPreview code={USAGE}>
          <CommandPalettePreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'キーでの開閉',
          en: 'Opening and closing from a key',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '開閉は`Dialog`と同じく`isOpen`と`onChange`で行います。⌘KやCtrl+Kのようなキーは、アプリ側で割り当てます。閉じるとフォーカスは開く前の場所へ戻り、次に開いたときは空の検索から始まります。',
              en: 'Open and close it like `Dialog`, with `isOpen` and `onChange`. A key such as ⌘K or Ctrl+K is the application’s to wire. Closing returns focus to where it was, and the next opening starts from an empty search.',
            })}
          </Rich>
        </p>
        <CodeBlock code={SHORTCUT} lang="tsx" />
      </ComponentExample>
    </ComponentPage>
  );
}
