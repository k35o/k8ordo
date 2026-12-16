import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const TOGGLE = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  return (
    <button
      onClick={() =>
        update({ preference: scheme === 'dark' ? 'light' : 'dark' })
      }
      type="button"
    >
      {scheme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
}`;

const SELECT = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeSelect() {
  const [{ preference }, update] = useColorScheme();
  return (
    <select
      onChange={(event) => {
        const value = event.target.value;
        update({
          preference:
            value === 'light' || value === 'dark' ? value : undefined,
        });
      }}
      value={preference ?? 'system'}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}`;

const ICON = `import { MoonIcon, SunIcon } from './icons';

export function SchemeIcon() {
  return (
    <>
      <SunIcon className="icon-light" />
      <MoonIcon className="icon-dark" />
    </>
  );
}`;

const ICON_CSS = `[data-color-scheme='dark'] .icon-light,
[data-color-scheme='light'] .icon-dark {
  display: none;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-color-scheme]) .icon-light {
    display: none;
  }
}

@media (prefers-color-scheme: light) {
  :root:not([data-color-scheme]) .icon-dark {
    display: none;
  }
}`;

export default function ColorSchemeSwitcherPage() {
  const twoWayButton = text({ ja: '2択のボタン', en: 'A two-way button' });
  const threeWaysWithThe = text({
    ja: 'システムを含む3択',
    en: 'Three ways, with the system',
  });
  const iconForTheScheme = text({
    ja: '配色に合わせたアイコン',
    en: 'An icon for the scheme',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '2択のボタンと、システムを含む3択の切り替えを作り、配色に合わせたアイコンを出します。',
        en: 'Build a two-way button and a three-way switch that includes the system, and show an icon that matches the scheme.',
      })}
      path="/:locale/color-scheme/switcher"
    >
      <LearnSection id="toggle" title={twoWayButton}>
        <CodeCard
          code={TOGGLE}
          lang="tsx"
          marks={[6, 10]}
          title="src/components/scheme-toggle.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`scheme`は、画面に出ている配色です。ボタンを押すと、反対の配色を`update`に渡します。',
              en: '`scheme` is the scheme on screen. A press passes the other one to `update`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '押した後は、ユーザーが選んだ配色として保存されます。OSの設定が変わっても、選んだ配色のままです。',
              en: 'After a press it is stored as the visitor’s choice. It stays when the OS setting changes.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="select" title={threeWaysWithThe}>
        <CodeCard
          code={SELECT}
          lang="tsx"
          marks={[6, 13, 16]}
          title="src/components/scheme-select.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`preference`は、ユーザーが選んだ配色です。何も選んでいないときは`undefined`です。',
              en: '`preference` is what the visitor chose, and `undefined` while nothing is chosen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`system`を選ぶと、`update({ preference: undefined })`で保存した配色を消します。ページは、またOSの設定に従います。',
              en: 'Picking `system` calls `update({ preference: undefined })`, which removes the choice. The page follows the OS again.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`<select>`の`value`には、`preference ?? 'system'`を渡します。何も選んでいないときは、`system`が選ばれて見えます。",
              en: "The `<select>` takes `preference ?? 'system'` as its `value`, so `system` shows as selected while nothing is chosen.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="icon" title={iconForTheScheme}>
        <CodeCard
          code={ICON}
          lang="tsx"
          marks={[6, 7]}
          title="src/components/scheme-icon.tsx"
        />
        <CodeCard
          code={ICON_CSS}
          lang="css"
          marks={[1, 2, 7, 13]}
          title="src/styles.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'アイコンを両方レンダーし、`<html>`の`data-color-scheme`で、それが無いときはOSの設定でどちらかを隠します。属性はページが表示される前にスクリプトが書き、OSの設定はCSSが読むので、最初の画面から配色に合ったアイコンが出ます。',
              en: 'Draw both icons and hide one by `data-color-scheme` on `<html>`, or by the OS setting where there is none. The script writes the attribute before the page paints, and the stylesheet reads the OS setting itself, so the right icon shows from the first screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`scheme`でアイコンを選ぶと、ダークを選んだユーザーにも一瞬ライトのアイコンが見えます。サーバーとハイドレーションのレンダーでは、`scheme`は`defaultPreference`で決まり、`'system'`なら`'light'`です。",
              en: "An icon picked by `scheme` shows the light one to a dark visitor for a moment. On the server and in the hydration render, `scheme` is the default: `'light'` for `'system'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションの直後に、`scheme`は選んだ配色かOSの設定に合わせた配色へ変わります。',
              en: 'Right after hydration, `scheme` turns to the visitor’s choice, or to the OS setting.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
