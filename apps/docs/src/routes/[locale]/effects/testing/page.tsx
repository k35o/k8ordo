import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const CLOCK = `import { afterEach, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { Countdown } from './countdown';

afterEach(() => {
  vi.useRealTimers();
});

test('counts down every second', async () => {
  vi.useFakeTimers();
  const screen = await render(<Countdown from={5} />);
  await vi.advanceTimersByTimeAsync(1000);
  await expect.element(screen.getByText('4')).toBeVisible();
});`;

const NETWORK = `import { afterEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

import { OfflineNotice } from './offline-notice';

afterEach(() => {
  Reflect.deleteProperty(navigator, 'onLine');
});

test('shows a notice when offline', async () => {
  const screen = await render(<OfflineNotice />);
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => false,
  });
  window.dispatchEvent(new Event('offline'));
  await expect
    .element(screen.getByText('You are offline.'))
    .toBeVisible();
});`;

const TABS = `const otherTab = new BroadcastChannel('player');
otherTab.postMessage('playing');`;

const RESET = `import { resetResources } from '@k8ordo/effects/testing';
import { afterEach } from 'vitest';
import { cleanup } from 'vitest-browser-react';

afterEach(() => {
  cleanup();
  resetResources();
});`;

export default function EffectsTestingPage() {
  const advancingTime = text({ ja: 'タイマー', en: 'Advancing time' });
  const goingOffline = text({ ja: 'オフライン', en: 'Going offline' });
  const fromAnotherTab = text({
    ja: 'ほかのタブからのメッセージ',
    en: 'Sending from another tab',
  });
  const cleaningUpResources = text({
    ja: 'リソースのクリーンアップ',
    en: 'Cleaning up resources',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'タイマーやネットワーク、ほかのタブをテストから動かし、リソースをテストごとにクリーンアップします。',
        en: 'Drive timers, the network and other tabs from a test, and clear resources after each one.',
      })}
      path="/:locale/effects/testing"
    >
      <LearnSection id="clock" title={advancingTime}>
        <CodeCard
          code={CLOCK}
          lang="tsx"
          marks={[11, 13]}
          title="src/components/countdown.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useInterval`と`useTimeout`、`usePolling`の待ち時間は、偽のタイマーで進めます。例では、`vi.advanceTimersByTimeAsync`で1秒進めると、`Countdown`が5から4に減ります。',
              en: 'Fake timers drive `useInterval`, `useTimeout` and the waits of `usePolling`. Here, advancing one second with `vi.advanceTimersByTimeAsync` takes `Countdown` from 5 to 4.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`usePolling`は関数が返したPromiseを待つので、`vi.advanceTimersByTimeAsync`で進めます。`useAnimationFrame`を進めるときは、`vi.useFakeTimers`の`toFake`に`requestAnimationFrame`と`cancelAnimationFrame`、`performance`も足します。',
              en: '`usePolling` waits for the promise its function returns, so advance it with `vi.advanceTimersByTimeAsync`. To drive `useAnimationFrame`, add `requestAnimationFrame`, `cancelAnimationFrame` and `performance` to the `toFake` of `vi.useFakeTimers` too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '例の`Countdown`は、1秒ごとに数を1つ減らすコンポーネントです。作り方は、',
              en: 'The `Countdown` here goes down by one every second. It is built in ',
            })}
          </Rich>
          <PageLink path="/:locale/effects/time" />
          <Rich>
            {text({
              ja: 'のページにあります。',
              en: '.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="network" title={goingOffline}>
        <CodeCard
          code={NETWORK}
          lang="tsx"
          marks={[7, 12, 16]}
          title="src/components/offline-notice.test.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'テストのブラウザは、オフラインにできません。`navigator.onLine`をgetterで定義し直して、`window`に`offline`のイベントを送ります。',
              en: 'A test browser cannot go offline. Define `navigator.onLine` again with a getter, and dispatch `offline` on `window`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'テストの後は、定義した`navigator.onLine`を消して元に戻します。',
              en: 'After the test, delete the `navigator.onLine` you defined to put it back.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="tabs" title={fromAnotherTab}>
        <CodeCard code={TABS} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '同じページで同じ名前の`BroadcastChannel`を作ると、ほかのタブの代わりになります。このチャンネルの`postMessage`で送ったメッセージは、フックの`onMessage`に渡ります。',
              en: 'A second `BroadcastChannel` of the same name in the same page stands in for another tab. What its `postMessage` sends reaches the hook’s `onMessage`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'フックが`post`で送ったメッセージは、このチャンネルの`onmessage`で受け取れます。',
              en: 'What the hook sends with `post` arrives at this channel’s `onmessage`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="reset" title={cleaningUpResources}>
        <CodeCard code={RESET} lang="ts" marks={[7]} title="vitest.setup.ts" />
        <p>
          <Rich>
            {text({
              ja: 'リソースは、ページを開いている間、読み込んだ値を持ち続けます。`@k8ordo/effects/testing`の`resetResources`は、どのリソースの値も消します。次に読むときは、`load`がまた呼ばれます。',
              en: 'A resource keeps what it loaded for the life of the page. `resetResources` from `@k8ordo/effects/testing` empties every resource, so the next read calls `load` again.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのフックは、次のテストに何も残しません。リスナーとチャンネル、タイマーは、`cleanup`でアンマウントすると外れます。',
              en: 'Nothing else is kept between tests: listeners, channels and timers go when `cleanup` unmounts the component.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
