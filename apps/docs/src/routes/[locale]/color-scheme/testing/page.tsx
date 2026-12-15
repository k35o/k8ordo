import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const WRAP = `import {
  ColorSchemeProvider,
  defineColorScheme,
} from '@k8ordo/color-scheme';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

import { SchemeToggle } from './scheme-toggle';

const scheme = defineColorScheme();

test('stores the choice', async () => {
  const screen = await render(<SchemeToggle />, {
    wrapper: ({ children }) => (
      <ColorSchemeProvider scheme={scheme}>
        {children}
      </ColorSchemeProvider>
    ),
  });
  await screen.getByRole('button', { name: 'Dark' }).click();
  await expect
    .poll(() => document.documentElement.getAttribute('data-color-scheme'))
    .toBe('dark');
});`;

const RESET = `import { resetColorScheme } from '@k8ordo/color-scheme/testing';
import { afterEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';

afterEach(() => {
  cleanup();
  resetColorScheme();
});`;

export default function ColorSchemeTestingPage() {
  const wrappingInTheProvider = text({
    ja: 'プロバイダで包んだテスト',
    en: 'Wrapping in the provider',
  });
  const cleaningUpBetweenTests = text({
    ja: 'テストごとのクリーンアップ',
    en: 'Cleaning up between tests',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '配色を使うコンポーネントを、プロバイダで包んでテストします。',
        en: 'Test components that use the scheme by wrapping them in the provider.',
      })}
      path="/:locale/color-scheme/testing"
    >
      <LearnSection id="wrap" title={wrappingInTheProvider}>
        <CodeCard
          code={WRAP}
          lang="tsx"
          marks={[15, 20, 22]}
          title="src/components/scheme-toggle.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useColorScheme`は、上に`ColorSchemeProvider`が無いとエラーを投げます。テストでも、`wrapper`でプロバイダに包みます。',
              en: '`useColorScheme` throws with no `ColorSchemeProvider` above it, so wrap the component in one through `wrapper` in a test too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "テストのブラウザの`prefers-color-scheme`は、テストランナーでダークにしない限り`light`です。例の`defineColorScheme()`は`defaultPreference`が`'system'`なのでライトになり、ボタンの名前は最初`Dark`です。",
              en: "The test browser’s `prefers-color-scheme` is `light` unless the test runner emulates dark. The example’s `defineColorScheme()` defaults to `'system'`, which resolves to light, so the button starts as `Dark`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'テストでレンダーしたコンポーネントでは、スクリプトは動きません。テストで確かめる`data-color-scheme`は、プロバイダが書いたものです。',
              en: 'The script does not run in a component a test renders. The `data-color-scheme` the test sees is the provider’s.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: '`localStorage.setItem`で配色を書いても、同じタブでは`storage`イベントが起きないので、プロバイダの配色は変わりません。テストでは、`update`かコンポーネントの操作で配色を変えます。',
                en: 'A `localStorage.setItem` of your own fires no `storage` event in the same tab, so the provider’s scheme does not change. In a test, change the choice through `update` or by using the component.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection id="reset" title={cleaningUpBetweenTests}>
        <CodeCard
          code={RESET}
          lang="ts"
          marks={[6, 7]}
          title="vitest.setup.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`resetColorScheme`は、保存した配色と`data-color-scheme`とtheme-colorの`<meta>`を消して、初めて開いた状態に戻します。',
              en: '`resetColorScheme` removes the stored choice, the `data-color-scheme` attribute and the theme-color `<meta>`, back to a first visit.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '続けて',
              en: 'It then calls ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/state">
            <InlineCode>@k8ordo/state</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の`resetState()`を呼ぶので、ほかのstateの値も消えます。',
              en: '’s `resetState()`, so every other state is emptied too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '先に`cleanup()`でコンポーネントをアンマウントします。マウントされたままのコンポーネントは、値を持ち続けます。',
              en: 'Unmount the components with `cleanup()` first. A component still mounted keeps its values.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
