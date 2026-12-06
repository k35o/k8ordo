import { prepareForm } from '@k8ordo/form/server';
import { cookies, requestHeaders } from '@k8ordo/framework/server';

import { Counter } from '../components/counter';
import { GuestbookForm } from '../components/guestbook-form';
import { compact } from '../lib/compact';
import { listEntries } from '../lib/guestbook';
import { guestbookForm } from '../lib/guestbook-definition';
import { leave } from '../lib/leave';
import { prefsState } from '../lib/prefs-state';

// cookie と header は、guard や Server Action と同じく cookies() と
// requestHeaders() で読む。static モードはこの import ごと拒む
export default async function HomePage() {
  // サーバーモードなのでリクエストごとに読み直される
  const entries = await listEntries();
  const { density } = prefsState.parseCookies(cookies());
  return (
    <>
      <h1 data-testid="title">home</h1>
      <p data-testid="rendered-at">rendered on the server</p>
      <p data-testid="request">
        {`visitor:${cookies().get('visitor') ?? '-'} language:${requestHeaders().get('accept-language') ?? '-'}`}
      </p>
      <Counter />
      <GuestbookForm prepared={prepareForm(guestbookForm)} />
      <form action={leave} data-testid="leave-form">
        <button type="submit">leave</button>
      </form>
      <form action={compact} data-testid="density-form">
        <p data-testid="density">{`density:${density}`}</p>
        <button type="submit">compact</button>
      </form>
      <ul data-testid="entries">
        {entries.map((name, index) => (
          <li key={`${name}-${String(index)}`}>{name}</li>
        ))}
      </ul>
    </>
  );
}
