import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const SETUP = `import './src/i18n';`;

const NODE = `import { expect, test } from 'vitest';

import { locales } from '../i18n';
import { added } from './cart-text';

test('reads in English', () => {
  expect(locales.run('en', () => added('Tea'))).toBe('Added Tea');
});`;

const BROWSER = `import { afterEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

import { Cart } from './cart';

const start = location.href;

afterEach(() => {
  history.replaceState(null, '', start);
});

test('shows the cart in English', async () => {
  history.replaceState(null, '', '/en/cart');
  const screen = await render(<Cart />);
  await expect.element(screen.getByText('Your cart')).toBeVisible();
});`;

const RESET = `import { resetLocales } from '@k8ordo/i18n/testing';
import { beforeEach } from 'vitest';

beforeEach(() => {
  resetLocales();
});`;

export default function I18nTestingPage() {
  const loadingTheSet = text({ ja: '定義の読み込み', en: 'Loading the set' });
  const inNode = text({ ja: 'Nodeのテスト', en: 'Tests in Node' });
  const inTheBrowser = text({
    ja: 'ブラウザのテスト',
    en: 'Tests in the browser',
  });
  const removingTheSet = text({ ja: '定義の削除', en: 'Removing the set' });
  return (
    <LearnPage
      introduction={text({
        ja: '文言を使うコンポーネントを、ロケールを決めてテストします。',
        en: 'Test components that use `text`, with the locale set up first.',
      })}
      path="/:locale/i18n/testing"
    >
      <LearnSection id="setup" title={loadingTheSet}>
        <CodeCard code={SETUP} lang="ts" title="vitest.setup.ts" />
        <p>
          <Rich>
            {text({
              ja: 'テストではフレームワークが`src/i18n.ts`を読み込まないので、`setupFiles`のファイルでimportします。Storybookでは、`.storybook/preview.tsx`の先頭でimportします。',
              en: 'No framework loads `src/i18n.ts` in a test, so import it in a `setupFiles` file. In Storybook, import it at the top of `.storybook/preview.tsx`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="node" title={inNode}>
        <CodeCard
          code={NODE}
          lang="ts"
          marks={[7]}
          title="src/lib/cart-text.test.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Nodeで動くテストでは、`locales.run`でロケールを決め、渡した関数の中で文言を読みます。`added`は`src/lib/cart-text.ts`に書いた関数で、中で`text`を呼びます。',
              en: 'In a test that runs in Node, set the locale with `locales.run` and read the text inside the function passed to it. `added` is a function `src/lib/cart-text.ts` exports, which calls `text`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="browser" title={inTheBrowser}>
        <CodeCard
          code={BROWSER}
          lang="tsx"
          marks={[9, 13]}
          title="src/components/cart.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでは、URLの最初の区切りが現在のロケールです。ブラウザで動くテストでは、`history.replaceState`でURLを`/en/cart`のように変えます。テストが終わったら、URLを元に戻します。',
              en: 'In the browser, the URL’s first segment is the current locale. A browser test changes the URL with `history.replaceState`, to `/en/cart` for example, and puts it back afterwards.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`locales.run`は、ブラウザでは例外を投げます。jsdomとhappy-domも、ブラウザとして扱われます。',
              en: '`locales.run` throws in a browser. jsdom and happy-dom count as browsers.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="reset" title={removingTheSet}>
        <CodeCard code={RESET} lang="ts" marks={[5]} />
        <p>
          <Rich>
            {text({
              ja: '`resetLocales`はロケールの定義を消し、定義の無いアプリと同じ状態にします。この後の`text`は、例外を投げます。',
              en: '`resetLocales` removes the set, so what runs next reads as an application with none. A `text` call after it throws.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/ui">
            <InlineCode>@k8ordo/ui</InlineCode>
          </LocaleAnchor>
          <Rich>{text({ ja: 'と', en: ' and ' })}</Rich>
          <LocaleAnchor path="/:locale/form">
            <InlineCode>@k8ordo/form</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'に組み込まれた文言は、定義が無いときは日本語になります。',
              en: ' show their built-in words in Japanese when no set is defined.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: '`text`が読むのは、最後に`defineLocales`で作った定義です。テストファイルで別の定義を作ると、アプリの定義が置き換わります。そのファイルでは、`beforeEach`で`defineLocales`をもう一度呼び、アプリの定義に戻します。',
                en: '`text` reads the set `defineLocales` made last. A test file that defines another set replaces the application’s, so define the application’s set again in `beforeEach`.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
    </LearnPage>
  );
}
