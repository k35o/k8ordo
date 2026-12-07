import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';

import styles from '../../../styles/pages/effects.module.css';

const HERO_HEADER = `'use client';

import { useOnline, useScrollDirection } from '@k8ordo/effects';

export function Header() {
  const online = useOnline();
  const hidden = useScrollDirection({ threshold: 64 }) === 'down';

  return (
    <header data-hidden={hidden}>
      {online ? null : <p>You are offline.</p>}
    </header>
  );
}`;

const CLAIM_EVENTS = `useWindowEvent('keydown', (event) => {
  if (event.key === 'Escape') setPresenting(false);
});

useDocumentEvent('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save(draft);
});`;

const CLAIM_ONLINE = `'use client';

import { useOnline } from '@k8ordo/effects';

export function OfflineNotice() {
  const online = useOnline();
  return online ? null : <p role="status">You are offline.</p>;
}`;

const CLAIM_POLLING = `usePolling(threadId, async (id, signal) => {
  const response = await fetch(\`/api/threads/\${id}\`, { signal });
  const thread = await parseThread(response);
  if (thread.status === 'running') return 2000;
  onSettled(thread);
  return null;
});`;

export default function EffectsPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <CodeBlock
            code={HERO_HEADER}
            lang="tsx"
            title="src/components/header.tsx"
          />
        }
        directory="effects"
        install="@k8ordo/effects"
        name="@k8ordo/effects"
        tagline={text({
          ja: '`useEffect`を書かずにブラウザやタブ、タイマーと同期するReactのフック集',
          en: 'React hooks that sync with the browser, tabs and timers without `useEffect`',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`useWindowEvent`は`window`のイベントと、`useDocumentEvent`は`document`のイベントと同期します。名前を変えただけの`useEffect`になる`useMount`のようなフックはありません。',
            en: '`useWindowEvent` syncs with `window`’s events, and `useDocumentEvent` with `document`’s. There is no `useMount` or the like, which would be a `useEffect` under another name.',
          }),
          text({
            ja: '依存配列は書きません。ハンドラは呼ばれる時点で最新の描画のものになるので、いまの`draft`を読めます。',
            en: 'There is no dependency array. A handler is the latest render’s when it runs, so it reads the current `draft`.',
          }),
        ]}
        title={text({
          ja: '同期する相手の名前を持つフック',
          en: 'Hooks named for what they sync with',
        })}
      >
        <CodeBlock code={CLAIM_EVENTS} lang="tsx" title="presenter.tsx" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '値を返すフックは、サーバーとハイドレーションの描画ではサーバーの値を返します。ブラウザの値を返すのは、そのすぐあとの描画からです。',
            en: 'A value hook returns the server’s value on the server and in the hydration render. The browser’s value comes from the render right after.',
          }),
          text({
            ja: '`useResource`を使うサブツリーは、ブラウザだけで描画されます。サーバーは`<Suspense>`のfallbackをHTMLに書きます。',
            en: 'A subtree that calls `useResource` renders in the browser alone. The server writes the `<Suspense>` fallback into its HTML.',
          }),
        ]}
        title={text({
          ja: 'ハイドレーションで食い違わない値',
          en: 'Values that hydrate without a mismatch',
        })}
      >
        <CodeBlock
          code={CLAIM_ONLINE}
          lang="tsx"
          marks={{ 6: 'highlight' }}
          title="src/components/offline-notice.tsx"
        />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: 'リスナーとチャンネル、タイマー、ポーリングはコンポーネントのマウントで始まります。アンマウントすると、どれも止まります。',
            en: 'Listeners, channels, timers and polls start when the component mounts and stop when it unmounts.',
          }),
          text({
            ja: 'アンマウントやキーの変更があると、実行中の`poll`は受け取った`signal`で中断されます。',
            en: 'On unmount, or when the key changes, a poll in flight is aborted through the `signal` it received.',
          }),
        ]}
        title={text({
          ja: 'コンポーネントと一緒に止まる同期',
          en: 'Sync that stops with the component',
        })}
      >
        <CodeBlock code={CLAIM_POLLING} lang="tsx" title="thread-status.tsx" />
      </LandingClaim>
    </div>
  );
}
