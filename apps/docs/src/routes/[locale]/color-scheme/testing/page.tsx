import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const RESET = `import { resetColorScheme } from '@k8ordo/color-scheme/testing';
import { beforeEach } from 'vitest';

beforeEach(() => {
  resetColorScheme();
});`;

const RENDER = `import {
  ColorSchemeProvider,
  defineColorScheme,
  useColorScheme,
} from '@k8ordo/color-scheme';
import type { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { renderHook } from 'vitest-browser-react';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ColorSchemeProvider scheme={defineColorScheme()}>
    {children}
  </ColorSchemeProvider>
);

it('starts with nothing chosen', async () => {
  const { result } = await renderHook(() => useColorScheme(), {
    wrapper,
  });
  const [{ scheme, preference }] = result.current;

  expect(preference).toBeUndefined();
  expect(scheme).toBe('light');
});`;

const CHANGE = `it('stores a choice, and stores none for system', async () => {
  const { result } = await renderHook(() => useColorScheme(), {
    wrapper,
  });
  const [, update] = result.current;

  update({ preference: 'dark' });
  await vi.waitFor(() => {
    expect(result.current[0].scheme).toBe('dark');
  });
  expect(
    document.documentElement.classList.contains('dark'),
  ).toBe(true);
  expect(localStorage.getItem('k8ordo-state:color-scheme')).toBe(
    '{"preference":"dark"}',
  );

  update({ preference: undefined });
  await vi.waitFor(() => {
    expect(result.current[0].preference).toBeUndefined();
  });
  expect(
    localStorage.getItem('k8ordo-state:color-scheme'),
  ).toBe('{}');
});`;

const SYSTEM_DARK = `import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    browser: {
      enabled: true,
      provider: playwright({
        contextOptions: { colorScheme: 'dark' },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});`;

export default function ColorSchemeTestingPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'Vitestのブラウザモードで、テストごとに状態を戻し、プロバイダの下でフックを描画して確かめられるようになります。',
        en: 'With Vitest’s browser mode, you reset the state before each test and render the hook under the provider to check it.',
      })}
      path="/:locale/color-scheme/testing"
    >
      <DocSection
        id="reset"
        title={text({
          ja: 'テストごとの初期化',
          en: 'Resetting between tests',
        })}
      >
        <CodeBlock
          callouts={{
            5: text({
              ja: '前のテストが残した選択とクラス、ストアを片付ける',
              en: 'Clears what an earlier test left: the choice, the class and the store',
            }),
          }}
          code={RESET}
          lang="ts"
          title="color-scheme.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'localStorageに保存した選択と`<html>`のクラス、`@k8ordo/state`のストアは、どれもテストをまたいで残ります。`resetColorScheme()`は、これらを初めて訪れたときの状態に戻します。インラインスクリプトが書いたtheme-colorの`<meta>`も消します。',
              en: 'The choice stored in localStorage, the class on `<html>` and the `@k8ordo/state` store all persist across tests. `resetColorScheme()` puts them back as a first visit finds them, and removes the theme-color `<meta>` the inline script wrote too.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '好みのストアは`@k8ordo/state`のレジストリにあるので、`resetColorScheme()`はレジストリごと空にします。ほかのstateのストアも消えます。呼ぶのは、フックを使うコンポーネントをアンマウントしてからです。マウントされたままのフックは古いストアを持ち続けます。vitest-browser-reactなら、前のテストの描画は各テストの前に片付けられます。',
                en: 'The preference’s store lives in the `@k8ordo/state` registry, so `resetColorScheme()` empties the whole registry, and every other state’s store goes with it. Call it after every component using the hook is unmounted: a hook that stays mounted keeps its old store. With vitest-browser-react, the previous test’s render is cleaned up before each test.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="render"
        title={text({ ja: 'フックの描画', en: 'Rendering the hook' })}
      >
        <CodeBlock
          code={RENDER}
          lang="tsx"
          marks={{ 11: 'highlight', 17: 'highlight' }}
          title="color-scheme.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useColorScheme()`をプロバイダの外で呼ぶと、`useColorScheme: no <ColorSchemeProvider> above it`で始まるエラーになります。`defineColorScheme()`の定義を渡したプロバイダを、`renderHook`の`wrapper`にして描画します。',
              en: 'Calling `useColorScheme()` outside the provider throws an error starting with `useColorScheme: no <ColorSchemeProvider> above it`. Render it with a provider given a `defineColorScheme()` definition as `renderHook`’s `wrapper`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`result.current`は、コンポーネントで受け取るのと同じ`[{ scheme, preference }, update]`です。何も保存していないので、`preference`は`undefined`です。',
              en: '`result.current` is the same `[{ scheme, preference }, update]` a component receives. Nothing is stored, so `preference` is `undefined`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="change"
        title={text({ ja: '選択の変更', en: 'Changing the preference' })}
      >
        <CodeBlock
          code={CHANGE}
          lang="tsx"
          marks={{ 7: 'highlight', 18: 'highlight' }}
          title="color-scheme.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`update`を呼んでも、その場では再描画されません。localStorageへの書き込みも同じタスクの終わりにまとめて行われ、再描画までには終わっています。',
              en: 'Calling `update` does not re-render on the spot. The write to localStorage is batched to the end of the same task, and is done before the re-render.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`scheme`か`preference`が変わるまで`vi.waitFor`で待ってから、保存した値とクラスを確かめます。保存した値は、localStorageの`k8ordo-state:color-scheme`にあります。',
              en: 'Wait with `vi.waitFor` until `scheme` or `preference` changes, then check the stored value and the class. The stored value is under `k8ordo-state:color-scheme` in localStorage.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update({ preference: undefined })`で選択を消すと、保存した値は`{}`になります。`update`に渡す値ごとの保存した値は',
              en: 'Clearing the choice with `update({ preference: undefined })` leaves `{}` as the stored value. What each `update` stores is listed in ',
            })}
          </Rich>
          <PageLink path="/:locale/color-scheme/storage" />
          <Rich>{text({ ja: 'にあります。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="system"
        title={text({
          ja: 'OSがダークのブラウザ',
          en: 'Dark system preference',
        })}
      >
        <CodeBlock
          code={SYSTEM_DARK}
          lang="ts"
          marks={{ 9: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "`'system'`がどちらになるかは、テストを動かすブラウザの`prefers-color-scheme`で決まります。Playwrightで起動したブラウザは、指定しなければライトを好みます。`'system'`がOSの設定に従うことを確かめるときは、9行目の`colorScheme: 'dark'`でブラウザのほうをダークにします。",
              en: "What `'system'` resolves to depends on the test browser’s `prefers-color-scheme`. A browser Playwright launches prefers light unless told otherwise. To check that `'system'` follows the OS setting, make the browser dark with `colorScheme: 'dark'` on line 9.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "この設定は、そのブラウザで動くすべてのテストにかかります。既定値から始まることだけを確かめるなら、`defineColorScheme({ defaultPreference: 'dark' })`を渡したプロバイダを`wrapper`にすれば足ります。",
              en: "The setting applies to every test that runs in that browser. To check only that the hook starts from the default, a `wrapper` whose provider gets `defineColorScheme({ defaultPreference: 'dark' })` is enough.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="script"
        title={text({ ja: 'インラインスクリプト', en: 'The inline script' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'テストのようにサーバーを通さずブラウザだけで描画すると、`ColorSchemeScript`のインラインスクリプトは実行されません。Reactは、ブラウザで自分が作ったインラインの`<script>`を実行しません。',
              en: 'When it renders only in the browser with no server render, as in a test, `ColorSchemeScript`’s inline script does not run. React never executes an inline `<script>` it creates in the browser.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '描画すると、開発ビルドのReactは`Encountered a script tag while rendering React component`で始まるエラーをコンソールに出します。フックのテストでは`ColorSchemeScript`を描かず、プロバイダだけを`wrapper`に渡します。',
              en: 'Rendered, it makes React’s development build log an error starting with `Encountered a script tag while rendering React component`. A test of the hook leaves `ColorSchemeScript` out and passes only the provider as the `wrapper`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'テストで確かめる`<html>`のクラスは、プロバイダのeffectが付けたクラスです。スクリプトが最初の描画の前にクラスを付けることは、パッケージ側のテストで確かめています。',
              en: 'The class a test sees on `<html>` is the one the provider’s effect wrote. That the script adds the class before the first paint is covered by this package’s own tests.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
