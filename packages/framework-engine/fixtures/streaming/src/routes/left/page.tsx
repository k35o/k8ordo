import { cacheSignal, Suspense } from 'react';

import { record } from '../../lib/left';
import { wait } from '../../lib/wait';

function Deeper() {
  record('rendered deeper');
  return <p>deeper</p>;
}

async function Late() {
  cacheSignal()?.addEventListener('abort', () => {
    record('aborted');
  });
  await wait(600);
  return <Deeper />;
}

// 描いている途中で訪問者が去るページ。Late のデータが後から届いても、描画が
// 止まっていれば Deeper は描かれない
export default function LeftPage() {
  return (
    <>
      <h1>left</h1>
      <Suspense fallback={<p>streaming…</p>}>
        <Late />
      </Suspense>
    </>
  );
}
