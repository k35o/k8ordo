import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const RESET = `import { resetResources } from '@k8ordo/effects/testing';
import { afterEach } from 'vitest';

afterEach(() => {
  resetResources();
});`;

const TIMERS = `import { afterEach, beforeEach, vi } from 'vitest';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});`;

const OFFLINE = `import { afterEach } from 'vitest';

const goOffline = () => {
  Object.defineProperty(navigator, 'onLine', {
    configurable: true,
    get: () => false,
  });
  window.dispatchEvent(new Event('offline'));
};

afterEach(() => {
  Reflect.deleteProperty(navigator, 'onLine');
});`;

export default function EffectsTestingPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'リソースのキャッシュをテストごとに空にし、タイマーとネットワークの状態をテストから動かせるようになります。',
        en: 'Empty the resource cache between tests, and drive the timers and the network state from a test.',
      })}
      path="/:locale/effects/testing"
    >
      <DocSection
        id="resources"
        title={text({ ja: 'リソースのキャッシュ', en: 'The resource cache' })}
      >
        <CodeBlock code={RESET} lang="ts" marks={{ 5: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: 'リソースは読み込んだ値をページを開いている間ずっと残すので、テストをまたいでも残ります。`resetResources()`はすべてのリソースのキャッシュを空にし、次の読み取りでもう一度読み込ませます。',
              en: 'A resource keeps what it loaded for the life of the page, which in a test run means across tests. `resetResources()` empties every resource’s cache, so the next read loads again.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じリソースを読むテストの間で呼びます。`resetResources()`は、テスト用の入り口`@k8ordo/effects/testing`からimportします。',
              en: 'Call it between tests that read the same resource. It comes from `@k8ordo/effects/testing`, the entry for tests.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="others"
        title={text({ ja: 'ほかのフック', en: 'The other hooks' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ほかのフックは、テストの間に何も残しません。リスナーとチャンネル、タイマーは、コンポーネントのアンマウントで消えます。',
              en: 'The other hooks keep nothing between tests: their listeners, channels and timers go when the component unmounts.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="timers" title={text({ ja: 'タイマー', en: 'Timers' })}>
        <CodeBlock code={TIMERS} lang="ts" marks={{ 4: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`useInterval`と`useTimeout`、`usePolling`の待ち時間は、Vitestのフェイクタイマーで進められます。`vi.advanceTimersByTime()`で時間を進めると、その間に呼ばれるはずだったコールバックが呼ばれます。',
              en: 'Vitest’s fake timers drive the delays of `useInterval`, `useTimeout` and `usePolling`. Advance them with `vi.advanceTimersByTime()`, and the callbacks due in that time run.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`poll`はPromiseを返すので、`usePolling`は`vi.advanceTimersByTimeAsync()`で進めます。Promiseの解決を待ちながら時間を進めます。',
              en: '`poll` returns a promise, so advance `usePolling` with `vi.advanceTimersByTimeAsync()`, which lets promises settle as it goes.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="online"
        title={text({ ja: 'オフライン', en: 'Going offline' })}
      >
        <CodeBlock
          code={OFFLINE}
          lang="ts"
          marks={{ 4: 'highlight', 8: 'highlight', 12: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザのテストでは、ネットワークを切れません。`useOnline`を確かめるときは、`navigator.onLine`を定義し直してから`offline`イベントを発火させます。',
              en: 'A browser test cannot take the network away. To test `useOnline`, define `navigator.onLine` and dispatch the `offline` event.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'テストのあとは、定義したプロパティを消して元の`navigator.onLine`に戻します。',
              en: 'After each test, delete the property to get the real `navigator.onLine` back.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
