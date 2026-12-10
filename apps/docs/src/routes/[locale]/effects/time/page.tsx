import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const INTERVAL = `'use client';

import { useInterval } from '@k8ordo/effects';
import { useState } from 'react';

export function Countdown({ from }: { from: number }) {
  const [left, setLeft] = useState(from);
  useInterval(left === 0 ? null : 1000, () => setLeft(left - 1));
  return <p>{left}</p>;
}`;

const TIMEOUT = `'use client';

import { useTimeout } from '@k8ordo/effects';
import { useState } from 'react';

export function Notice({ message }: { message: string }) {
  const [shown, setShown] = useState(true);
  const restart = useTimeout(5000, () => setShown(false));
  if (!shown) return null;
  return (
    <p onPointerMove={restart} role="status">
      {message}
    </p>
  );
}`;

const FRAME = `'use client';

import { useAnimationFrame } from '@k8ordo/effects';
import { useState } from 'react';

export function Spinner({ spinning }: { spinning: boolean }) {
  const [angle, setAngle] = useState(0);
  useAnimationFrame(spinning, (time) => setAngle((time / 10) % 360));
  return <span style={{ rotate: \`\${angle}deg\` }}>↻</span>;
}`;

export default function EffectsTimePage() {
  const onAnInterval = text({
    ja: '一定の間隔での呼び出し',
    en: 'Calling on an interval',
  });
  const afterAWait = text({
    ja: '待ってからの呼び出し',
    en: 'Calling after a wait',
  });
  const onEveryFrame = text({
    ja: 'フレームごとの呼び出し',
    en: 'Calling on every frame',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '関数を一定の間隔ごとか、待った後に1回か、フレームごとに呼びます。',
        en: 'Call a function on an interval, once after a wait, or on every frame.',
      })}
      path="/:locale/effects/time"
    >
      <LearnSection id="interval" title={onAnInterval}>
        <CodeCard
          code={INTERVAL}
          lang="tsx"
          marks={[8]}
          title="src/components/countdown.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useInterval`は、1つ目の引数のミリ秒ごとに関数を呼びます。例では、1秒ごとに`left`を1つ減らします。',
              en: '`useInterval` calls the function at the interval its first argument gives in milliseconds. Here, `left` goes down by one every second.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`null`を渡すと止まります。例では、`left`が0になると止まります。1つ目の引数が変わると、そこから数え直します。',
              en: '`null` stops it, as it does here once `left` reaches 0. A different first argument starts the count again.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="timeout" title={afterAWait}>
        <CodeCard
          code={TIMEOUT}
          lang="tsx"
          marks={[8, 11]}
          title="src/components/notice.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useTimeout`は、コンポーネントがマウントされてから1つ目の引数のミリ秒だけ待ち、関数を1回呼びます。例では、5秒後にお知らせを隠します。`null`を渡すと、待つのをやめます。',
              en: 'Once the component mounts, `useTimeout` waits the milliseconds its first argument gives, then calls the function once. Here, the notice hides after five seconds. `null` cancels the wait.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useTimeout`は、待ち直す関数`restart`を返します。例では、お知らせの上でポインタが動くたびに待ち直します。お知らせは、ポインタが最後に動いてから5秒後に隠れます。',
              en: '`useTimeout` returns `restart`, which starts the wait again. Here, every pointer move over the notice restarts it, so the notice hides five seconds after the pointer last moved.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'コンポーネントが`<Activity>`で隠れている間は、`useInterval`も`useTimeout`も動きません。また見えるようになると、どちらも最初から数え直します。',
                en: 'While hidden by `<Activity>`, neither `useInterval` nor `useTimeout` runs. When shown again, both count from the start.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="frame" title={onEveryFrame}>
        <CodeCard
          code={FRAME}
          lang="tsx"
          marks={[8]}
          title="src/components/spinner.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useAnimationFrame`は、1つ目の引数が`true`の間、ブラウザが画面を更新するフレームごとに関数を呼びます。関数には、そのフレームの時刻が渡されます。',
              en: '`useAnimationFrame` calls the function on every frame the browser draws, while the first argument is `true`. The function receives the frame’s timestamp.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`false`を渡すと止まります。例では、`spinning`が`false`になると回転が止まります。マウントされている間ずっと呼ぶときは、`true`を渡します。',
              en: '`false` stops it, so the spinner stops turning here when `spinning` is `false`. Pass `true` to run for as long as the component is mounted.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
