import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const WORKER = `/// <reference lib="webworker" />
import { titleOf } from './lib/notification';

declare const self: ServiceWorkerGlobalScope;

self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification(titleOf(event.data?.json())),
  );
});`;

const SUBSCRIBE = `const registration = await navigator.serviceWorker.ready;
await registration.pushManager.subscribe({ userVisibleOnly: true });`;

const REMOVE = `/// <reference lib="webworker" />
export {};
declare const self: ServiceWorkerGlobalScope;

self.addEventListener('install', () => {
  void self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.registration.unregister());
});`;

export default function FrameworkServiceWorkerPage() {
  const writing = text({
    ja: 'Service Workerを書く',
    en: 'Writing a service worker',
  });
  const using = text({ ja: 'ページから使う', en: 'Using it from a page' });
  const removing = text({ ja: 'やめるとき', en: 'Taking it away' });
  return (
    <LearnPage
      introduction={text({
        ja: '`src/service-worker.ts`を置くと、フレームワークが1つのファイルに束ねて配り、登録まで行います。',
        en: 'Write `src/service-worker.ts`, and the framework bundles it into one file, serves it and registers it.',
      })}
      path="/:locale/framework/service-worker"
    >
      <LearnSection id="write" title={writing}>
        <CodeCard code={WORKER} lang="ts" title="src/service-worker.ts" />
        <p>
          <Rich>
            {text({
              ja: '`/service-worker.js`で配るので、すべてのページが対象になります。URLはデプロイしても変わらず、内容が変わるとブラウザが新しい版に入れ替えます。',
              en: 'It is served at `/service-worker.js`, so it covers every page. The URL stays the same from one deployment to the next, and the browser takes the new version when the content changes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '最初の行と`declare`は、Service Workerの型を使うためのものです。何もimportしないファイルには、`export {};`も書きます。tsconfigでは`skipLibCheck`を`true`にしておきます。',
              en: 'The first line and the `declare` bring in the types of a service worker. A file that imports nothing needs `export {};` too. Keep `skipLibCheck` on in your tsconfig.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのモジュールは、いつものようにimportできます。画像などのファイルは、`public/`に置いてURLで指定してください。',
              en: 'Import other modules as usual. Put a file such as an image in `public/`, and name its URL.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="use" title={using}>
        <CodeCard code={SUBSCRIBE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '登録は、ページの読み込みが終わってからフレームワークが行います。使うところでは`navigator.serviceWorker.ready`を待ちます。',
              en: 'The framework registers it once the page has loaded. Where you use it, await `navigator.serviceWorker.ready`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="remove" title={removing}>
        <CodeCard code={REMOVE} lang="ts" title="src/service-worker.ts" />
        <p>
          <Rich>
            {text({
              ja: 'ファイルを消しても、すでに登録したブラウザにはService Workerが残ります。先に、自分の登録を外すだけのService Workerを配ってください。',
              en: 'Deleting the file leaves the worker in the browsers that have it. First deploy one that only removes itself.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
