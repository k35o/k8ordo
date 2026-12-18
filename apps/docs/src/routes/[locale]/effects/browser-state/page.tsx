import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const ONLINE = `'use client';

import { useOnline } from '@k8ordo/effects';

export function OfflineNotice() {
  const online = useOnline();
  return online ? null : <p>You are offline.</p>;
}`;

const SCROLL = `'use client';

import { useScrollDirection } from '@k8ordo/effects';

export function Header() {
  const direction = useScrollDirection({ threshold: 64 });
  return (
    <header data-hidden={direction === 'down'}>
      <a href="/">Home</a>
    </header>
  );
}`;

export default function EffectsBrowserStatePage() {
  const onlineTitle = text({ ja: 'オンライン', en: 'Online' });
  const scrollDirection = text({
    ja: 'スクロールの向き',
    en: 'Scroll direction',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'オンラインかどうかと、どちらへスクロールしたかを読みます。',
        en: 'Read whether the browser is online and which way it scrolled.',
      })}
      path="/:locale/effects/browser-state"
    >
      <LearnSection id="online" title={onlineTitle}>
        <CodeCard
          code={ONLINE}
          lang="tsx"
          marks={[6]}
          title="src/components/offline-notice.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useOnline`は`navigator.onLine`の値を返します。`online`と`offline`のイベントが来るたびに、値を読み直します。',
              en: '`useOnline` returns `navigator.onLine`, and reads it again on every `online` and `offline` event.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーとハイドレーションのレンダーでは`true`で、その後にブラウザの値になります。ハイドレーションの後にマウントしたコンポーネントは、最初のレンダーからブラウザの値を読みます。',
              en: 'It is `true` on the server and while hydrating, then the browser’s value. A component mounted after hydration reads the browser’s value from its first render.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="scroll" title={scrollDirection}>
        <CodeCard
          code={SCROLL}
          lang="tsx"
          marks={[6, 8]}
          title="src/components/header.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`useScrollDirection`は、ページが最後にスクロールした向きを`'up'`か`'down'`で返します。まだスクロールしていないときと、サーバーとハイドレーションのレンダーでは`null`です。",
              en: "`useScrollDirection` returns which way the page last scrolled, `'up'` or `'down'`. It is `null` until the page scrolls, and on the server and while hydrating.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`threshold`を渡すと、ページの上端からその距離までは、下へスクロールしても向きが変わりません。例では、上端から64pxまでは`data-hidden`が`false`のままです。上へのスクロールは、どこでも`'up'`になります。",
              en: "With `threshold`, scrolling down within that distance of the top leaves the direction as it was. Here, `data-hidden` stays `false` within 64px of the top. Scrolling up is `'up'` anywhere.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じ`threshold`を渡したコンポーネントは、どれも同じ向きを読みます。後からマウントしたコンポーネントも同じです。',
              en: 'Every component that passes the same `threshold` reads the same direction, a component mounted later included.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: '読むのは`window`の縦のスクロールだけです。ページの中でスクロールする要素の向きは読みません。',
                en: 'It reads only the window’s vertical scroll. An element that scrolls inside the page is not seen.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
    </LearnPage>
  );
}
