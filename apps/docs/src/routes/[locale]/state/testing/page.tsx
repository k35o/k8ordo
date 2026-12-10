import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const MOUNT = `import { mountPageUrl } from '@k8ordo/state/testing';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

let restore: () => void;
beforeEach(() => {
  restore = mountPageUrl({ search: 'page=2' });
});
afterEach(() => {
  restore();
});

test('shows the page number in the URL', async () => {
  const screen = await render(<Pager />);
  await expect.element(screen.getByText('2')).toBeVisible();
});`;

const RESET = `import { resetState } from '@k8ordo/state/testing';
import { afterEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';

afterEach(() => {
  cleanup();
  resetState();
  localStorage.clear();
});`;

export default function StateTestingPage() {
  return (
    <LearnPage
      introduction={text({
        ja: 'stateを使うコンポーネントを、URLや保存した値を用意してテストします。',
        en: 'Test components that use a state by setting up the URL and the saved values first.',
      })}
      path="/:locale/state/testing"
    >
      <LearnSection
        id="url"
        title={text({
          ja: 'テスト用のURL',
          en: 'Setting up the URL',
        })}
      >
        <CodeCard
          code={MOUNT}
          lang="tsx"
          marks={[7, 10]}
          title="pager.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/state/testing`の`mountPageUrl`は、URLにクエリと`#`の後ろを足して、ルーターの代わりをします。URLを書き換える`update`も、テストのページを読み込み直さずに動きます。',
              en: '`mountPageUrl` from `@k8ordo/state/testing` adds a query and the part after `#` to the URL, and stands in for the router. An `update` that rewrites the URL works without reloading the test page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '返ってくる関数を呼ぶと、URLと`entry`の値がテストの前に戻ります。コンポーネントをアンマウントしてから呼びます。',
              en: 'Calling the function it returns puts the URL and the `entry` values back as they were before the test. Unmount the components before calling it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="reset"
        title={text({
          ja: 'テストごとのクリーンアップ',
          en: 'Cleaning up after each test',
        })}
      >
        <CodeCard
          code={RESET}
          lang="ts"
          marks={[6, 7, 8]}
          title="vitest.setup.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'stateの値はモジュールの中に残るので、テストごとに`resetState`でクリーンアップします。次に読むときは、URLや保存した値から読み直します。メモリのstateは`initial`の値に戻ります。',
              en: 'A state’s values stay inside the module, so clean them up with `resetState` after each test. The next read starts again from the URL and the saved values, and a memory state from its `initial` values.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'マウントしたままのコンポーネントはクリーンアップ前のstateを使い続けるので、先に`cleanup`でアンマウントします。',
              en: 'A component still mounted keeps the state it read, so unmount with `cleanup` first.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`resetState`は、URLとストレージ、Cookieには触れません。localStorageに書くテストでは、`localStorage.clear()`でストレージも消します。',
              en: '`resetState` leaves the URL, the storage and the cookies alone. A test that writes to localStorage clears it with `localStorage.clear()` as well.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
