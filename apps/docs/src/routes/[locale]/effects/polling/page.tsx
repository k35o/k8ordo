import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const POLL = `'use client';

import { usePolling } from '@k8ordo/effects';
import { useState } from 'react';

export function JobStatus({ jobId }: { jobId: string }) {
  const [done, setDone] = useState(false);
  usePolling(jobId, async (id, signal) => {
    const response = await fetch(\`/api/jobs/\${id}\`, { signal });
    const job: { done: boolean } = await response.json();
    setDone(job.done);
    return job.done ? null : 1000;
  });
  return <p>{done ? 'Done' : 'Running…'}</p>;
}`;

const KEY = `usePolling(paused ? null : jobId, async (id, signal) => {
  …
});`;

const RETRY = `usePolling(jobId, async (id, signal) => {
  try {
    const response = await fetch(\`/api/jobs/\${id}\`, { signal });
    const job: { done: boolean } = await response.json();
    setDone(job.done);
    return job.done ? null : 1000;
  } catch {
    return 5000;
  }
});`;

export default function EffectsPollingPage() {
  const untilDone = text({
    ja: '終わるまでの問い合わせ',
    en: 'Polling until done',
  });
  const abortAndRestart = text({
    ja: '中断とやり直し',
    en: 'Aborting and restarting',
  });
  const whenACallFails = text({
    ja: '失敗したとき',
    en: 'When a call fails',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '時間のかかるジョブを、終わるまでサーバーに問い合わせます。',
        en: 'Ask a server about a long job until it is done.',
      })}
      path="/:locale/effects/polling"
    >
      <LearnSection id="next" title={untilDone}>
        <CodeCard
          code={POLL}
          lang="tsx"
          marks={[8, 12]}
          title="src/components/job-status.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`usePolling`は、コンポーネントがマウントされるとすぐに2つ目の引数の関数を呼びます。その関数が返したミリ秒だけ待って、また呼びます。例では、1秒ごとにジョブの状態を問い合わせ、終わったら`null`を返して止めます。',
              en: '`usePolling` calls the function given as the second argument as soon as the component mounts. It waits the milliseconds the function resolves to, then calls it again. Here, it asks about the job every second, and resolves to `null` to stop once the job is done.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '待ち始めるのは、前の問い合わせが終わってからです。そのため、問い合わせは重なりません。間隔を延ばすのも縮めるのも、返す値で決めます。',
              en: 'The wait starts after the previous call resolves, so calls never overlap. Backing off or asking sooner is just the value it resolves to.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`usePolling`は何も返しません。問い合わせの結果は、例の`setDone`のように関数の中でstateに入れます。',
              en: '`usePolling` returns nothing. Put what a call learns into state inside the function, as `setDone` does here.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="key" title={abortAndRestart}>
        <CodeCard code={KEY} lang="tsx" marks={[1]} />
        <p>
          <Rich>
            {text({
              ja: '1つ目の引数は、問い合わせをやり直すきっかけになるキーです。`jobId`が変わると、実行中の問い合わせを`signal`で中断し、新しい`jobId`で最初から問い合わせます。アンマウントされたときも、同じように中断します。',
              en: 'The first argument is the key that polling restarts on. When `jobId` changes, the call in flight is aborted through `signal`, and polling starts again with the new `jobId`. Unmounting aborts it the same way.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`paused`が`true`の間のように、キーが`null`のときは問い合わせません。',
              en: 'While the key is `null`, as when `paused` is `true` here, nothing is polled.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'キーは、文字列か数か真偽値です。オブジェクトを渡すと型エラーになります。レンダーのたびに作ったオブジェクトは毎回別の値になり、そのたびにやり直してしまうためです。',
              en: 'A key is a string, a number or a boolean. An object is a type error, since one built during a render would be a new value, and restart polling, on every render.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: '開発中の`<StrictMode>`では、マウントの直後に関数が2回呼ばれます。1回目の`signal`は、すぐに中断されます。',
                en: 'In development under `<StrictMode>`, the function is called twice on mount, and the first call’s `signal` is aborted at once.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="fail" title={whenACallFails}>
        <CodeCard code={RETRY} lang="tsx" marks={[7, 8]} />
        <p>
          <Rich>
            {text({
              ja: '関数がエラーを投げるか、返したPromiseがrejectされると、問い合わせは止まります。エラーは次のレンダーで投げられ、一番近いエラーバウンダリに渡ります。',
              en: 'When the function throws or its promise rejects, polling stops. The error is thrown again in the next render, to the nearest error boundary.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '失敗しても続けるときは、関数の中でエラーを捕まえて、次まで待つミリ秒を返します。例では、失敗すると5秒後にまた問い合わせます。',
              en: 'To keep polling after a failure, catch it inside the function and resolve to a delay. Here, a failed call is tried again five seconds later.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '中断した後のrejectは無視され、エラーバウンダリには渡りません。`fetch`が中断で投げる`AbortError`も同じです。',
              en: 'A rejection after the abort is ignored and never reaches an error boundary, the `AbortError` that `fetch` throws on an abort included.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
