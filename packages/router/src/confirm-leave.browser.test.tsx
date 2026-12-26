import type { FC } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import type { Mock } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { useConfirmLeave } from './confirm-leave';
import { useInterceptedNavigation } from './navigation';

const Guard: FC<{ message: string | null }> = ({ message }) => {
  useConfirmLeave(message);
  return null;
};

const Host: FC<{ messages: ReadonlyArray<string | null> }> = ({ messages }) => {
  useInterceptedNavigation({
    claim: (url) => !url.pathname.startsWith('/file'),
    load: () => null,
    apply: () => undefined,
  });
  return (
    <>
      {messages.map((message, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- the list never reorders
        <Guard key={index} message={message} />
      ))}
      <a href="/next">
        <span>next</span>
      </a>
      <a href="?tab=2">same page</a>
      <a href="/file">outside the table</a>
      <button
        type="button"
        onClick={() => {
          navigation.navigate('/saved');
        }}
      >
        by code
      </button>
    </>
  );
};

let home: string;
let start: string;
let confirm: Mock<typeof window.confirm>;
const cleanups: Array<() => void> = [];

const interceptEverything = (event: NavigateEvent): void => {
  if (event.canIntercept) event.intercept();
};

beforeEach(() => {
  home = location.href;
  start = location.pathname;
  confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
});

afterEach(async () => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  confirm.mockRestore();
  navigation.addEventListener('navigate', interceptEverything);
  try {
    await navigation.navigate(home, { history: 'replace' }).finished;
  } finally {
    navigation.removeEventListener('navigate', interceptEverything);
  }
});

// 閉じるときにブラウザが聞くのは、beforeunload が取り消されたとき
const browserAsks = (): boolean =>
  !window.dispatchEvent(new Event('beforeunload', { cancelable: true }));

// 横取りされない遷移は文書の読み込みになり、テストの iframe ごと消えるので止める
const holdDocumentLoads = (): Mock<() => void> => {
  const held = vi.fn<() => void>();
  const hold = (event: NavigateEvent): void => {
    if (new URL(event.destination.url).pathname.startsWith('/file')) {
      event.preventDefault();
      held();
    }
  };
  navigation.addEventListener('navigate', hold);
  cleanups.push(() => {
    navigation.removeEventListener('navigate', hold);
  });
  return held;
};

// Firefox と WebKit は、click() が戻った後のタスクで遷移を始める
const follow = (locator: { element: () => Element }): void => {
  (locator.element() as HTMLElement).click();
};

it('stays on the page when the visitor answers a link with no', async () => {
  const screen = await render(<Host messages={['Leave the draft?']} />);

  follow(screen.getByText('next'));

  await expect
    .poll(() => confirm.mock.calls)
    .toStrictEqual([['Leave the draft?']]);
  expect(location.pathname).toBe(start);
});

it('follows the link when the visitor answers yes', async () => {
  confirm.mockReturnValue(true);
  const screen = await render(<Host messages={['Leave the draft?']} />);

  follow(screen.getByText('next'));

  await expect.poll(() => location.pathname).toBe('/next');
});

it('asks nothing while there is nothing to lose', async () => {
  const screen = await render(<Host messages={['Leave the draft?']} />);
  await screen.rerender(<Host messages={[null]} />);

  follow(screen.getByText('next'));

  await expect.poll(() => location.pathname).toBe('/next');
  expect(confirm).not.toHaveBeenCalled();
  expect(browserAsks()).toBe(false);
});

it('asks once for everything on the page that has something to lose', async () => {
  const screen = await render(
    <Host messages={['Leave the draft?', null, 'Stop?', 'Stop?']} />,
  );

  follow(screen.getByText('next'));

  await expect
    .poll(() => confirm.mock.calls)
    .toStrictEqual([['Leave the draft?\nStop?']]);
});

it('does not ask about a move the code makes', async () => {
  const screen = await render(<Host messages={['Leave the draft?']} />);

  follow(screen.getByRole('button', { name: 'by code' }));

  await expect.poll(() => location.pathname).toBe('/saved');
  expect(confirm).not.toHaveBeenCalled();
});

it('does not ask about a link that keeps the page', async () => {
  const screen = await render(<Host messages={['Leave the draft?']} />);

  follow(screen.getByText('same page'));

  await expect.poll(() => location.search).toBe('?tab=2');
  expect(confirm).not.toHaveBeenCalled();
  expect(browserAsks()).toBe(true);
});

it('leaves a link the router does not take to the question the browser asks', async () => {
  const held = holdDocumentLoads();
  const screen = await render(<Host messages={['Leave the draft?']} />);

  follow(screen.getByText('outside the table'));

  await expect.poll(() => held.mock.calls.length).toBe(1);
  expect(confirm).not.toHaveBeenCalled();
  expect(browserAsks()).toBe(true);
});

it('lets the code load a document without the browser asking, once', async () => {
  holdDocumentLoads();
  await render(<Host messages={['Leave the draft?']} />);

  const { committed, finished } = navigation.navigate('/file');
  await Promise.allSettled([committed, finished]);

  expect(browserAsks()).toBe(false);
  expect(browserAsks()).toBe(true);
});

it('refuses an empty message by name', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  try {
    await expect(render(<Host messages={['']} />)).rejects.toThrow(
      new TypeError(
        'useConfirmLeave: the message is empty. Pass the question to ask, or null when there is nothing to lose',
      ),
    );
  } finally {
    error.mockRestore();
  }
});
