import { DOCUMENT_HAND_OVER } from '@k8ordo/contracts';
import { useDeferredValue, useState } from 'react';
import type { FC } from 'react';
import { afterEach, beforeEach, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { loadDocument, redirectTo } from './detour';
import type { Detour } from './detour';
import { usePathname } from './location';
import { useInterceptedNavigation, usePendingPathname } from './navigation';

type Load = (url: URL) => string | Detour | Promise<string | Detour>;

const Host: FC<{ load: Load; refresh?: (url: URL) => boolean }> = ({
  load,
  refresh,
}) => {
  const [latest, setLatest] = useState('start');
  useInterceptedNavigation<string>({
    claim: () => true,
    load,
    apply: setLatest,
    ...(refresh === undefined ? {} : { refresh }),
  });
  const page = useDeferredValue(latest);
  return (
    <>
      <p data-testid="page">{page}</p>
      <p data-testid="pathname">{usePathname()}</p>
      <p data-testid="pending">{usePendingPathname() ?? 'none'}</p>
    </>
  );
};

const gated = (): { gate: Promise<undefined>; release: () => void } => {
  const { promise, resolve } = Promise.withResolvers<undefined>();
  return {
    gate: promise,
    release: () => {
      resolve(undefined);
    },
  };
};

// pathname を値にし、at だけは gate が開くまで答えない
const holdingAt =
  (at: string, gate: Promise<undefined>): Load =>
  async (url) => {
    if (url.pathname === at) await gate;
    return url.pathname;
  };
// /old は /new へのリダイレクトで答え、ほかは pathname を値にする
const redirectingOld: Load = (url) =>
  url.pathname === '/old' ? redirectTo('/new') : url.pathname;
// search の付いた URL は文書として読み込ませ、ほかは pathname を値にする
const documentWithSearch: Load = (url) =>
  url.searchParams.has('q') ? loadDocument() : url.pathname;
const currentIndex = (): number => navigation.currentEntry?.index ?? -1;

let home: string;
let start: string;
const cleanups: Array<() => void> = [];

type HandedOver = {
  url: string;
  navigationType: NavigationType;
  state: unknown;
  from: string;
};

// ブラウザに渡した遷移は文書の読み込みになり、テストの iframe ごと消えるので止める
const catchHandOvers = (): HandedOver[] => {
  const handed: HandedOver[] = [];
  const onNavigate = (event: NavigateEvent): void => {
    if (event.info !== DOCUMENT_HAND_OVER) return;
    handed.push({
      url: event.destination.url,
      navigationType: event.navigationType,
      state: event.destination.getState(),
      from: location.href,
    });
    event.preventDefault();
  };
  navigation.addEventListener('navigate', onNavigate);
  cleanups.push(() => {
    navigation.removeEventListener('navigate', onNavigate);
  });
  return handed;
};

const recordVisits = (): string[] => {
  const visited: string[] = [];
  const record = (): void => {
    visited.push(location.pathname);
  };
  navigation.addEventListener('currententrychange', record);
  cleanups.push(() => {
    navigation.removeEventListener('currententrychange', record);
  });
  return visited;
};

// ホストを外したあとの戻りは文書の読み込みになり、テストの iframe ごと消える
const interceptEverything = (event: NavigateEvent): void => {
  if (event.canIntercept) event.intercept();
};

beforeEach(() => {
  home = location.href;
  start = location.pathname;
});

afterEach(async () => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  navigation.addEventListener('navigate', interceptEverything);
  try {
    await navigation.navigate(home, { history: 'replace' }).finished;
  } finally {
    navigation.removeEventListener('navigate', interceptEverything);
  }
});

it('keeps the URL on the page showing until the next page has loaded', async () => {
  const { gate, release } = gated();
  const screen = await render(
    <Host
      load={async (url) => {
        await gate;
        return url.pathname;
      }}
    />,
  );

  const next = navigation.navigate('/next');
  await expect
    .element(screen.getByTestId('pending'))
    .toHaveTextContent('/next');

  expect(location.pathname).toBe(start);
  await expect.element(screen.getByTestId('pathname')).toHaveTextContent(start);
  await expect.element(screen.getByTestId('page')).toHaveTextContent('start');

  release();
  await next.finished;
  expect(location.pathname).toBe('/next');
  await expect.element(screen.getByTestId('page')).toHaveTextContent('/next');
});

const withoutPrecommitHandler = (): void => {
  const { intercept } = NavigateEvent.prototype;
  const controller = Object.getOwnPropertyDescriptor(
    window,
    'NavigationPrecommitController',
  );
  NavigateEvent.prototype.intercept = function (
    this: NavigateEvent,
    options?: NavigationInterceptOptions,
  ): void {
    const { precommitHandler: _, ...known } = options ?? {};
    intercept.call(this, known);
  };
  Reflect.deleteProperty(window, 'NavigationPrecommitController');
  cleanups.push(() => {
    NavigateEvent.prototype.intercept = intercept;
    if (controller !== undefined) {
      Object.defineProperty(
        window,
        'NavigationPrecommitController',
        controller,
      );
    }
  });
};

it('commits the URL first and then shows the next page in an engine without precommitHandler', async () => {
  withoutPrecommitHandler();
  const { gate, release } = gated();
  const screen = await render(
    <Host
      load={async (url) => {
        await gate;
        return url.pathname;
      }}
    />,
  );

  const next = navigation.navigate('/next');
  await next.committed;
  await expect.element(screen.getByTestId('page')).toHaveTextContent('start');

  release();
  await next.finished;
  await expect.element(screen.getByTestId('page')).toHaveTextContent('/next');
});

it('resolves committed once the next page has loaded, not before', async () => {
  const { gate, release } = gated();
  let loaded = false;
  await render(
    <Host
      load={async (url) => {
        await gate;
        loaded = true;
        return url.pathname;
      }}
    />,
  );

  const next = navigation.navigate('/next');
  setTimeout(release, 50);
  await next.committed;

  expect(loaded).toBe(true);
  await next.finished;
});

it('leaves the URL and the history as they were when the next page fails to load', async () => {
  const entries = navigation.entries().length;
  const screen = await render(
    <Host
      load={() => {
        throw new Error('the page could not be read');
      }}
    />,
  );

  const next = navigation.navigate('/next');
  await expect(next.committed).rejects.toThrow('the page could not be read');
  await expect(next.finished).rejects.toThrow('the page could not be read');

  expect(location.pathname).toBe(start);
  expect(navigation.entries()).toHaveLength(entries);
  await expect.element(screen.getByTestId('page')).toHaveTextContent('start');
  await expect.element(screen.getByTestId('pending')).toHaveTextContent('none');
});

it('never moves the URL to a page change another one overtook while it loaded', async () => {
  const { gate, release } = gated();
  const screen = await render(<Host load={holdingAt('/overtaken', gate)} />);
  const visited = recordVisits();

  const overtaken = navigation.navigate('/overtaken');
  const committed = overtaken.committed?.catch((error: unknown) => error);
  overtaken.finished?.catch(() => undefined);
  await expect
    .element(screen.getByTestId('pending'))
    .toHaveTextContent('/overtaken');
  await navigation.navigate('/winner').finished;
  release();

  expect(await committed).toMatchObject({ name: 'AbortError' });
  expect(visited).toStrictEqual(['/winner']);
  await expect.element(screen.getByTestId('page')).toHaveTextContent('/winner');
});

it('follows a redirect the load answers with before the URL commits, in the same entry', async () => {
  const screen = await render(<Host load={redirectingOld} />);
  const index = currentIndex();
  const visited = recordVisits();

  await navigation.navigate('/old').finished;

  expect(location.pathname).toBe('/new');
  expect(visited).toStrictEqual(['/new']);
  expect(navigation.currentEntry?.index).toBe(index + 1);
  await expect.element(screen.getByTestId('page')).toHaveTextContent('/new');
});

it('hands a page only a document can show to the browser from the URL on screen, as the same kind of navigation', async () => {
  const handed = catchHandOvers();
  await render(<Host load={() => loadDocument()} />);

  const next = navigation.navigate('/next', {
    history: 'replace',
    state: { kept: true },
  });

  await expect(next.committed).rejects.toMatchObject({ name: 'AbortError' });
  await expect(next.finished).rejects.toMatchObject({ name: 'AbortError' });
  expect(handed).toStrictEqual([
    {
      url: new URL('/next', home).href,
      navigationType: 'replace',
      state: { kept: true },
      from: home,
    },
  ]);
  expect(location.href).toBe(home);
});

it('hands a redirect to another origin to the browser', async () => {
  const handed = catchHandOvers();
  await render(
    <Host load={() => redirectTo('https://elsewhere.example/landing')} />,
  );

  const next = navigation.navigate('/next');
  await expect(next.committed).rejects.toMatchObject({ name: 'AbortError' });
  await expect(next.finished).rejects.toMatchObject({ name: 'AbortError' });

  expect(handed.map(({ url }) => url)).toStrictEqual([
    'https://elsewhere.example/landing',
  ]);
  expect(location.href).toBe(home);
});

it('stops following redirects after twenty and hands the next one to the browser', async () => {
  const handed = catchHandOvers();
  const loads: string[] = [];
  await render(
    <Host
      load={(url) => {
        loads.push(url.pathname);
        return redirectTo(`/r${loads.length}`);
      }}
    />,
  );

  const next = navigation.navigate('/r0');
  await expect(next.committed).rejects.toMatchObject({ name: 'AbortError' });
  await expect(next.finished).rejects.toMatchObject({ name: 'AbortError' });

  expect(loads).toHaveLength(21);
  expect(handed.map(({ url }) => new URL(url).pathname)).toStrictEqual([
    '/r21',
  ]);
  expect(location.href).toBe(home);
});

it('loads the document again when a page loaded again in place can only be shown as a document', async () => {
  const handed = catchHandOvers();
  await render(<Host load={documentWithSearch} refresh={() => true} />);
  const there = new URL(home);
  there.searchParams.set('q', '1');

  await expect(
    navigation.navigate(there.href, { history: 'replace' }).finished,
  ).rejects.toMatchObject({ name: 'AbortError' });

  expect(
    handed.map(({ url, navigationType }) => [url, navigationType]),
  ).toStrictEqual([[there.href, 'reload']]);
});
