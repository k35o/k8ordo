import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const LOAD = `// vite.config.ts
export default defineConfig({
  test: { setupFiles: ['./vitest.setup.ts'] },
});

// vitest.setup.ts
import './src/i18n';`;

const NODE = `import { expect, it } from 'vitest';

import { locales } from '../i18n';
import { added } from './cart-text';

it('renders in the default locale', () => {
  expect(added('りんご')).toBe('りんごをカートに入れました');
});

it('renders in the locale run names', () => {
  expect(locales.run('en', () => added('apples'))).toBe(
    'Added apples to your cart',
  );
});

it('keeps the locale across awaits', async () => {
  const result = await locales.run('en', async () => {
    await Promise.resolve();
    return added('apples');
  });
  expect(result).toBe('Added apples to your cart');
});`;

const BROWSER = `import { afterEach, expect, it } from 'vitest';

import { locales } from '../i18n';
import { added } from './cart-text';

const initial = location.pathname;

afterEach(() => {
  history.replaceState(null, '', initial);
});

it('renders in the locale the URL names', () => {
  history.replaceState(null, '', '/en/cart');
  expect(locales.getLocale()).toBe('en');
  expect(added('apples')).toBe('Added apples to your cart');
});`;

const SET = `import { defineLocales } from '@k8ordo/i18n';
import { beforeEach } from 'vitest';

import { locales } from './src/i18n';

beforeEach(() => {
  defineLocales({ locales: locales.definitions, default: locales.default });
});`;

const TYPES = `import { text } from '@k8ordo/i18n';
import { expectTypeOf, it } from 'vitest';

it('takes text for every locale', () => {
  expectTypeOf(text).toBeCallableWith({ ja: '保存', en: 'Save' });
});

it('refuses text without every locale', () => {
  // @ts-expect-error
  expectTypeOf(text).toBeCallableWith({ ja: '保存' });
});`;

export default function I18nTestingPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`text`と`getLocale()`が読むロケールは、テストの実行環境で決まります。Nodeでは`locales.run`で、ブラウザではURLでロケールを選びます。',
        en: 'The locale that `text` and `getLocale()` read depends on where the test runs. Under Node, `locales.run` selects it; in a browser, the URL does.',
      })}
      path="/:locale/i18n/testing"
    >
      <DocSection
        id="load-set"
        title={text({ ja: '集合を先に読み込む', en: 'Load the set first' })}
      >
        <CodeBlock code={LOAD} lang="ts" marks={{ 7: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: 'テストランナーとStorybookは、`@k8ordo/framework`の入口を通りません。集合を定義するモジュールを読み込まないまま`text`を呼ぶと、`text: no locale set is defined in this browser`（Node.jsでは`on this server`）のエラーになります。',
              en: 'A test runner and Storybook do not go through `@k8ordo/framework`’s entries. `text` called before the module defining the set has loaded throws `text: no locale set is defined in this browser` (`on this server` under Node.js).',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "Vitestの`setupFiles`に挙げたファイルの先頭で、`src/i18n.ts`をimportします。Storybookでは、`.storybook/preview.tsx`の先頭に`import '../src/i18n';`と書きます。",
              en: "Import `src/i18n.ts` at the top of a file listed in Vitest’s `setupFiles`. In Storybook, put `import '../src/i18n';` at the top of `.storybook/preview.tsx`.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="node"
        title={text({ ja: 'Nodeのテスト', en: 'Tests under Node' })}
      >
        <CodeBlock
          code={NODE}
          lang="ts"
          marks={{ 11: 'highlight', 17: 'highlight' }}
          title="src/lib/cart-text.test.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ロケールを指定しなければ、`added`の中の`text`は既定のロケールの文を返します。別のロケールで確かめるときは、`locales.run`の中で呼びます。',
              en: 'With no locale named, the `text` inside `added` returns the default locale’s text. To check another locale, call it inside `locales.run`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'async関数を渡しても、`await`をまたいでロケールは保たれます。同時に動く`run`どうしのロケールが互いに影響することもありません。',
              en: 'An async function keeps its locale across `await`. Concurrent `run` calls keep their locales apart.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="params-schema"
        title={text({
          ja: '`[locale]`の下のテスト',
          en: 'Code under `[locale]`',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`locales.params`は`field.object({ … })`のデータで、読んでもロケールは設定されません。受け付けたロケールを今のロケールにするのは、ルートのパラメータを読む`@k8ordo/framework`です。',
              en: '`locales.params` is a `field.object({ … })` declaration: data, which sets no locale when it is read. What makes an accepted locale the current one is `@k8ordo/framework`, as it reads a route’s params.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'そのため、`[locale]`の下で描画するコードのテストでは、URLが名指すロケールを`run`で渡します。`run`を抜けるとロケールは元に戻るので、後のテストには残りません。',
              en: 'So a test of code that renders under `[locale]` puts the locale its URL would name with `run`. The locale is restored when `run` returns, so it does not reach the tests after it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'URLからロケールが決まることは、`@k8ordo/framework`のビルドを通して確かめます。書き方は`@k8ordo/framework`の',
              en: 'That a URL renders in its locale is tested through `@k8ordo/framework`’s build. See `@k8ordo/framework`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="browser"
        title={text({ ja: 'ブラウザのテスト', en: 'Tests in a browser' })}
      >
        <CodeBlock
          code={BROWSER}
          lang="ts"
          marks={{ 9: 'highlight', 13: 'highlight' }}
          title="src/lib/cart-text.browser.test.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Vitestのブラウザモードのような本物のブラウザでは、`location.pathname`の先頭の区間がロケールになります。`history.replaceState`でパスを書き換え、`afterEach`で元に戻します。',
              en: 'In a real browser, such as Vitest’s browser mode, the first segment of `location.pathname` is the locale. Change it with `history.replaceState`, and restore it in `afterEach`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザで`run`を呼ぶと、`locales.run: in the browser the URL is the locale — navigate instead`というエラーになります。jsdomやhappy-domのように`document`を定義する環境もブラウザとして扱うので、同じようにURLでロケールを決めます。',
              en: 'Calling `run` in a browser fails with `locales.run: in the browser the URL is the locale — navigate instead`. An environment that defines `document`, such as jsdom or happy-dom, counts as a browser, so set the locale with the URL there too.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="set"
        title={text({
          ja: 'テストの中の`defineLocales`',
          en: '`defineLocales` inside a test',
        })}
      >
        <CodeBlock
          code={SET}
          lang="ts"
          marks={{ 7: 'highlight' }}
          title="vitest.setup.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'テストの中で`defineLocales`を呼ぶと、`text`が読む集合は最後に定義したものに置き換わります。',
              en: 'Calling `defineLocales` in a test replaces the set `text` reads; the last one defined wins.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'テストではアプリの`locales`をimportして使います。別の集合を定義するテストがあるなら、セットアップファイルの`beforeEach`でアプリの集合を定義し直します。',
              en: 'Tests import the app’s `locales`. If some test defines a set of its own, define the app’s set again in a `beforeEach` in the setup file.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="types"
        title={text({ ja: '型のテスト', en: 'Type tests' })}
      >
        <CodeBlock
          code={TYPES}
          lang="ts"
          marks={{ 5: 'highlight', 10: 'highlight' }}
          title="src/i18n.test.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`Register`の登録と、ロケールが欠けたときの型エラーは、型のテストで確かめられます。`expectTypeOf`は型だけを確かめ、実行時に`text`を呼びません。',
              en: 'Type tests can check that `Register` is in place and that a missing locale is a type error. `expectTypeOf` checks types only, and never calls `text` at run time.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'すべてのロケールを書いた呼び出しは、`Register`にロケールの型がある限り通ります。登録が外れると、この行が型エラーになります。`@ts-expect-error`を付けた行は、ロケールが欠けて型エラーになる限り通ります。',
              en: 'The call with every locale passes as long as `Register` carries the locale type, and fails once it does not. The line under `@ts-expect-error` passes as long as the missing locale is a type error.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
