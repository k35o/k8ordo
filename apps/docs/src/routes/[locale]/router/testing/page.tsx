import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const PURE = `import { href } from '@k8ordo/router';
import { expect, test } from 'vitest';

import { routes } from './routes';

test('a product page matches its id', () => {
  expect(routes.match('/products/42')?.params).toEqual({ id: '42' });
  expect(href('/products/:id', { id: 42 })).toBe('/products/42');
});`;

const BROWSER = `import { Router } from '@k8ordo/router';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

import { routes } from './routes';

test('a link opens the product page', async () => {
  const screen = await render(<Router routes={routes} />);
  await screen.getByRole('link', { name: 'Keyboard' }).click();
  const heading = screen.getByRole('heading', { name: 'Keyboard' });
  await expect.element(heading).toBeVisible();
});`;

const CLEANUP = `import { resetRouter } from '@k8ordo/router/testing';
import { afterEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';

const start = location.href;

const intercept = (event: NavigateEvent) => {
  if (event.canIntercept) event.intercept();
};

afterEach(async () => {
  await cleanup();
  navigation.addEventListener('navigate', intercept);
  await navigation.navigate(start, { history: 'replace' }).finished;
  navigation.removeEventListener('navigate', intercept);
  resetRouter();
});`;

export default function RouterTestingPage() {
  const tableAndLinks = text({
    ja: '対応表とリンク',
    en: 'The table and links',
  });
  const pageChanges = text({ ja: 'ページの切り替え', en: 'Page changes' });
  const cleaningUp = text({
    ja: 'テストごとのクリーンアップ',
    en: 'Cleaning up after each test',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'URLとページの対応表やリンクはNodeで、ページの切り替えはブラウザでテストします。',
        en: 'Test the table and the links in Node, and page changes in a browser.',
      })}
      path="/:locale/router/testing"
    >
      <LearnSection id="pure" title={tableAndLinks}>
        <CodeCard
          code={PURE}
          lang="ts"
          marks={[7, 8]}
          title="src/routes.test.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineRoutes`と`routes.match`、`matchPath`、`href`はブラウザが無くても動きます。テストは、Nodeで実行できます。',
              en: '`defineRoutes`, `routes.match`, `matchPath` and `href` run without a browser, so test them in Node.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`href`は、Viteの`import.meta.env.BASE_URL`を読みます。ベースのパスの下で試すときは、`vi.stubEnv('BASE_URL', '/docs/')`で置き換えます。",
              en: "`href` reads Vite’s `import.meta.env.BASE_URL`. To test under a base path, stub it with `vi.stubEnv('BASE_URL', '/docs/')`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="browser" title={pageChanges}>
        <CodeCard
          code={BROWSER}
          lang="tsx"
          marks={[8, 9]}
          title="src/app.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページの切り替えは、ブラウザで動くテストで`<Router>`をマウントして確かめます。リンクをクリックするか、`navigation.navigate()`を呼んでページを切り替えます。',
              en: 'Test page changes in a browser test, with `<Router>` mounted. Follow a link or call `navigation.navigate()` to change the page.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'FirefoxとWebKitでは、テストランナーのiframeの中で`navigation.back()`や`navigation.forward()`を呼んでも、スクロール位置が戻りません。スクロール位置が戻ることは、iframeに入れずにPlaywrightで開いたページで確かめます。',
                en: 'Inside the test runner’s iframe, Firefox and WebKit do not restore the scroll position on back and forward. Test that on a page Playwright opens directly.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection id="cleanup" title={cleaningUp}>
        <CodeCard
          code={CLEANUP}
          lang="ts"
          marks={[8, 14, 16]}
          title="vitest.setup.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページを切り替えたテストの後は、テストのページのURLが変わったままです。`afterEach`で、テストを始めたときのURLに戻します。',
              en: 'A test that changes the page leaves the test page at another URL. Return to the start URL in `afterEach`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<Router>`が横取りしないナビゲーションは、テストのページ全体を読み込み直します。読み込み直すと、テストの実行が終わります。`cleanup`の後は`<Router>`が無いので、URLを戻すあいだだけ`navigate`イベントを`intercept()`して、読み込み直しを止めます。',
              en: 'A navigation that no `<Router>` takes reloads the whole test page, which ends the run. After `cleanup` there is no `<Router>`, so intercept the `navigate` event while the URL goes back.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`resetRouter`は、記録したスクロール位置を`sessionStorage`の分も含めて消します。読み込みの途中でアンマウントされた`<Router>`が残した、`usePendingPathname`の値も消します。`cleanup`でアンマウントしてから呼びます。',
              en: '`resetRouter` forgets every recorded scroll position, the copy in `sessionStorage` included, and the path a `<Router>` unmounted mid-load leaves behind. Call it after `cleanup` has unmounted what you rendered.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
