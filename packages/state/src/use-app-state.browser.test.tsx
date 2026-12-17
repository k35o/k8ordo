import {
  normalizePathname,
  startPageChange,
  TreePathname,
} from '@k8ordo/contracts';
import { field } from '@k8ordo/field';
import type { FC, ReactElement, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { defineCookieState } from './cookie-state';
import { defineMemoryState } from './memory-state';
import { definePageState } from './page-state';
import { StateSeed } from './state-seed';
import { defineLocalState, defineSessionState } from './storage-state';
import type { UpdateHandle } from './store/core';
import { mountPageUrl } from './testing';
import { useAppState } from './use-app-state';

const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
});

let home: string;
let restore: () => void;
let navigations = 0;
const countNavigations = () => {
  navigations += 1;
};

beforeEach(() => {
  home = location.href;
  navigations = 0;
  renders.pager = 0;
  renders.query = 0;
  lastHandle = undefined;
  // The library assumes a router that intercepts the Navigation API; the
  // tests play that router with what the package hands its users for it.
  restore = mountPageUrl();
  navigation.addEventListener('navigate', countNavigations);
});

afterEach(async () => {
  navigation.removeEventListener('navigate', countNavigations);
  restore();
  localStorage.removeItem('k8ordo-state:prefs');
  localStorage.removeItem('k8ordo-state:escaped');
  sessionStorage.removeItem('k8ordo-state:prefs');
  await cookieStore.delete('k8ordo-state.density');
  await cookieStore.delete('k8ordo-state.note');
  await cookieStore.delete('k8ordo-state.counter');
  localStorage.removeItem('k8ordo-state:versioned');
  await cookieStore.delete('k8ordo-state.versioned');
});

const renders: Record<string, number> = {};
let lastHandle: UpdateHandle | undefined;

const Pager: FC = () => {
  const [{ page }, update] = useAppState(listState, ['page']);
  useEffect(() => {
    renders.pager = (renders.pager ?? 0) + 1;
  });
  return (
    <>
      <p data-testid="page">{page}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ page: page + 1 });
        }}
      >
        next
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ page: page + 1 }, { history: 'push' });
        }}
      >
        push next
      </button>
      <button
        type="button"
        onClick={() => {
          update({ q: 'shoes' });
          update((current) => ({ page: current.page + 1 }));
        }}
      >
        both
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ page });
        }}
      >
        same
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ page: 0 });
        }}
      >
        zero
      </button>
    </>
  );
};

const QueryViewer: FC = () => {
  const [{ q }] = useAppState(listState, ['q']);
  useEffect(() => {
    renders.query = (renders.query ?? 0) + 1;
  });
  return <p data-testid="q">{q}</p>;
};

const panelState = definePageState('panel', {
  url: { tab: field.enum(['a', 'b'], { default: 'a' }) },
  entry: { expanded: field.list(field.string()) },
});

const Panel: FC = () => {
  const [{ tab, expanded }, update] = useAppState(panelState);
  return (
    <>
      <p data-testid="tab">{tab}</p>
      <p data-testid="expanded">{expanded.join(',')}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ expanded: [...expanded, 'x'] });
        }}
      >
        expand
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update(
            { tab: 'b', expanded: ['y'] },
            { history: 'push' },
          );
        }}
      >
        tab and expand
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ tab: 'b' });
        }}
      >
        tab only
      </button>
    </>
  );
};

const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    pageSize: field.number({ default: 20 }),
  },
});

const Prefs: FC = () => {
  const [{ view, pageSize }, update] = useAppState(prefs, ['view', 'pageSize']);
  return (
    <>
      <p data-testid="view">{view}</p>
      <p data-testid="page-size">{pageSize}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ view: 'table' });
        }}
      >
        table
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ pageSize: 50 });
        }}
      >
        page size
      </button>
    </>
  );
};

const debugState = defineMemoryState('debug', {
  initial: { open: false, clicks: 0 },
});

const Debug: FC = () => {
  const [{ open, clicks }, update] = useAppState(debugState);
  return (
    <>
      <p data-testid="debug">
        {String(open)}:{clicks}
      </p>
      <button
        type="button"
        onClick={() => {
          update((current) => ({
            open: !current.open,
            clicks: current.clicks + 1,
          }));
        }}
      >
        toggle
      </button>
    </>
  );
};

it('reflects the URL it mounts into', async () => {
  const target = new URL(home);
  target.searchParams.set('page', '3');
  await navigation.navigate(target.href, { history: 'replace' }).finished;

  const screen = await render(<Pager />);

  await expect.element(screen.getByTestId('page')).toHaveTextContent('3');
});

it('update writes the state into the URL', async () => {
  const screen = await render(<Pager />);

  await screen.getByRole('button', { name: 'next', exact: true }).click();

  await expect.element(screen.getByTestId('page')).toHaveTextContent('2');
  await (lastHandle as UpdateHandle).finished;
  expect(new URL(location.href).searchParams.get('page')).toBe('2');
});

it('replaces the entry by default and pushes only on request', async () => {
  const screen = await render(<Pager />);
  const entries = navigation.entries().length;

  await screen.getByRole('button', { name: 'next', exact: true }).click();
  await (lastHandle as UpdateHandle).finished;
  expect(navigation.entries()).toHaveLength(entries);

  await screen.getByRole('button', { name: 'push next' }).click();
  await (lastHandle as UpdateHandle).finished;
  expect(navigation.entries()).toHaveLength(entries + 1);
});

it('does not re-render a component subscribed to other keys', async () => {
  const screen = await render(
    <>
      <Pager />
      <QueryViewer />
    </>,
  );
  const queryRenders = renders.query;

  await screen.getByRole('button', { name: 'next', exact: true }).click();
  await expect.element(screen.getByTestId('page')).toHaveTextContent('2');
  await (lastHandle as UpdateHandle).finished;

  expect(renders.query).toBe(queryRenders);
});

it('collapses several updates in one handler into one navigation', async () => {
  const screen = await render(<Pager />);
  const before = navigations;

  await screen.getByRole('button', { name: 'both' }).click();

  await expect.element(screen.getByTestId('page')).toHaveTextContent('2');
  await vi.waitFor(() => {
    expect(new URL(location.href).searchParams.get('q')).toBe('shoes');
  });
  expect(new URL(location.href).searchParams.get('page')).toBe('2');
  expect(navigations - before).toBe(1);
});

let turn:
  | ((page: number, options?: { history: 'push' }) => UpdateHandle)
  | undefined;

// スライダーのように、ハンドラをまたいで続けて書く部品
const Dial: FC = () => {
  const [{ page }, update] = useAppState(listState, ['page']);
  useLayoutEffect(() => {
    turn = (next, options) => update({ page: next }, options);
  }, [update]);
  return <p data-testid="page">{page}</p>;
};

const turnTo = async (
  page: number,
  options?: { history: 'push' },
): Promise<UpdateHandle> => {
  const handle = (turn as NonNullable<typeof turn>)(page, options);
  // update() が積んだ書き込みのマイクロタスクを先に通す
  await Promise.resolve();
  return handle;
};

const pageInUrl = (): string | null =>
  new URL(location.href).searchParams.get('page');

it('a run of updates writes the first at once and the rest as one later navigation', async () => {
  const screen = await render(<Dial />);
  const before = navigations;

  await turnTo(2);
  await turnTo(3);
  const last = await turnTo(4);

  expect(pageInUrl()).toBe('2');
  expect(navigations - before).toBe(1);
  await expect.element(screen.getByTestId('page')).toHaveTextContent('4');

  await last.finished;
  expect(pageInUrl()).toBe('4');
  expect(navigations - before).toBe(2);
});

it('three hundred updates in a row all settle, under the limit WebKit puts on navigations', async () => {
  await render(<Dial />);
  const before = navigations;

  let last: UpdateHandle | undefined;
  for (let page = 2; page <= 301; page += 1) {
    last = await turnTo(page);
  }

  await expect((last as UpdateHandle).finished).resolves.toBeUndefined();
  expect(pageInUrl()).toBe('301');
  expect(navigations - before).toBe(2);
});

it('a push is written at once, together with the updates that were waiting', async () => {
  await render(<Dial />);
  const entries = navigation.entries().length;
  const before = navigations;

  await turnTo(2);
  await turnTo(3);
  await turnTo(4, { history: 'push' });

  expect(pageInUrl()).toBe('4');
  expect(navigations - before).toBe(2);
  expect(navigation.entries()).toHaveLength(entries + 1);
});

it('an update still waiting when the page is left is not written onto the next page', async () => {
  await render(<Dial />);
  await turnTo(2);
  const waiting = await turnTo(3);

  const next = new URL(home);
  next.pathname = `${next.pathname.replace(/\/$/u, '')}/elsewhere`;
  await navigation.navigate(next.href).finished;

  await expect(waiting.committed).rejects.toMatchObject({ name: 'AbortError' });
  // 待たせていた書き込みが、間隔を過ぎても来ないこと
  await new Promise((resolve) => {
    setTimeout(resolve, 200);
  });
  expect(location.pathname).toBe(next.pathname);
  expect(pageInUrl()).toBeNull();
});

// router がページの切り替えを読み込む間、URL と画面の木はまだ離れるページのもの
it('writes nothing while a page change is loading, since the write would call the change off', async () => {
  const screen = await render(<Dial />);
  const before = navigations;
  const end = startPageChange();

  try {
    const refused = await turnTo(2);
    await refused.finished;

    expect(navigations).toBe(before);
    expect(pageInUrl()).toBeNull();
    expect(screen.getByTestId('page').element().textContent).toBe('1');
  } finally {
    end();
  }
});

it('drops an update still waiting when a page change starts loading, and shows the URL again when the change is called off', async () => {
  const screen = await render(<Dial />);
  await turnTo(2);
  const waiting = await turnTo(3);

  const end = startPageChange();
  try {
    await expect(waiting.committed).rejects.toMatchObject({
      name: 'AbortError',
    });
  } finally {
    end();
  }

  await expect.element(screen.getByTestId('page')).toHaveTextContent('2');
  // 待たせていた書き込みが、間隔を過ぎても来ないこと
  await new Promise((resolve) => {
    setTimeout(resolve, 200);
  });
  expect(pageInUrl()).toBe('2');
});

const deckState = definePageState('deck', {
  url: { mode: field.enum(['view', 'present'], { default: 'view' }) },
  entry: { notes: field.boolean() },
  hash: field.integer({ min: 1, default: 1 }),
});

let deck: ReturnType<typeof useAppState<typeof deckState>>[1] | undefined;

const Deck: FC = () => {
  const [{ hash, mode, notes }, update] = useAppState(deckState);
  useLayoutEffect(() => {
    deck = update;
  }, [update]);
  return (
    <div style={{ height: '5000px' }}>
      <p data-testid="slide">{hash}</p>
      <p data-testid="mode">{mode}</p>
      <p data-testid="notes">{String(notes)}</p>
    </div>
  );
};

const updateDeck: NonNullable<typeof deck> = (...args) =>
  (deck as NonNullable<typeof deck>)(...args);

const moveToFragment = async (fragment: string): Promise<void> => {
  const url = new URL(location.href);
  url.hash = fragment;
  await navigation.navigate(url.href, { history: 'replace' }).finished;
};

it('reads the fragment it mounts into as the hash value', async () => {
  await moveToFragment('3');

  const screen = await render(<Deck />);

  await expect.element(screen.getByTestId('slide')).toHaveTextContent('3');
});

it('writes the hash value as the fragment, without moving the viewport', async () => {
  const screen = await render(<Deck />);
  window.scrollTo(0, 800);

  await updateDeck({ hash: 4 }).finished;

  expect(location.hash).toBe('#4');
  expect(window.scrollY).toBe(800);
  await expect.element(screen.getByTestId('slide')).toHaveTextContent('4');
});

it('drops the fragment when the hash value goes back to its default', async () => {
  await moveToFragment('3');
  await render(<Deck />);

  await updateDeck({ hash: 1 }).finished;

  expect(location.href).not.toContain('#');
});

it('a fragment the field refuses reads as the default and stays in the URL', async () => {
  await moveToFragment('main');
  const screen = await render(<Deck />);

  await expect.element(screen.getByTestId('slide')).toHaveTextContent('1');
  await updateDeck({ mode: 'present' }).finished;
  await updateDeck({ hash: 1 }).finished;

  expect(location.hash).toBe('#main');
  expect(new URL(location.href).searchParams.get('mode')).toBe('present');
});

it('follows a fragment the visitor moves to', async () => {
  const screen = await render(<Deck />);

  await moveToFragment('5');
  await expect.element(screen.getByTestId('slide')).toHaveTextContent('5');

  await moveToFragment('main');
  await expect.element(screen.getByTestId('slide')).toHaveTextContent('1');
});

it('a hash write carries the entry state and the search it did not change', async () => {
  const screen = await render(<Deck />);
  await updateDeck({ mode: 'present', notes: true }).finished;

  await updateDeck({ hash: 2 }).finished;

  expect(location.hash).toBe('#2');
  expect(new URL(location.href).searchParams.get('mode')).toBe('present');
  expect(navigation.currentEntry?.getState()).toStrictEqual({
    deck: { notes: true },
  });
  await expect.element(screen.getByTestId('notes')).toHaveTextContent('true');
});

it('a batch that moves the search, the entry and the hash is one navigation', async () => {
  await render(<Deck />);
  const before = navigations;

  await updateDeck({ mode: 'present', notes: true, hash: 7 }).finished;

  expect(navigations - before).toBe(1);
  expect(location.hash).toBe('#7');
  expect(new URL(location.href).searchParams.get('mode')).toBe('present');
});

it('a hash write pushes an entry only on request', async () => {
  await render(<Deck />);
  const entries = navigation.entries().length;

  await updateDeck({ hash: 2 }).finished;
  expect(navigation.entries()).toHaveLength(entries);

  await updateDeck({ hash: 3 }, { history: 'push' }).finished;
  expect(navigation.entries()).toHaveLength(entries + 1);
});

it('a run of hash writes is thinned like any other url write', async () => {
  await render(<Deck />);
  const before = navigations;

  let last: UpdateHandle | undefined;
  for (let slide = 2; slide <= 301; slide += 1) {
    last = updateDeck({ hash: slide });
    await Promise.resolve();
  }

  await expect((last as UpdateHandle).finished).resolves.toBeUndefined();
  expect(location.hash).toBe('#301');
  expect(navigations - before).toBe(2);
});

const QueryProbe: FC<{ seen: string[] }> = ({ seen }) => {
  const [{ q }] = useAppState(listState, ['q']);
  useLayoutEffect(() => {
    seen.push(q);
  });
  return <p>{q}</p>;
};

it("the server render shows the page's search when seeded, and hydration keeps it", async () => {
  restore();
  restore = mountPageUrl({ search: 'q=shoes' });
  const seen: string[] = [];

  const app = hydrate(
    <StateSeed search={{ q: 'shoes' }}>
      <QueryProbe seen={seen} />
    </StateSeed>,
  );
  expect(app.container.textContent).toBe('shoes');
  await vi.waitFor(() => {
    expect(seen).toContain('shoes');
  });
  await frame();

  expect(seen).not.toContain('');
  app.unmount();
});

it('lays the search of a page over the cookies a layout seeded', async () => {
  restore();
  restore = mountPageUrl({ search: 'q=shoes' });
  await cookieStore.set(
    densityState.cookieName,
    densityCookie({ density: 'compact' }),
  );
  committed.length = 0;
  const seen: string[] = [];

  const app = hydrate(
    <StateSeed
      cookies={cookieList({
        [densityState.cookieName]: '{"density":"compact","fontSize":16}',
      })}
    >
      <StateSeed search={new URLSearchParams('q=shoes')}>
        <QueryProbe seen={seen} />
        <DensityProbe />
      </StateSeed>
    </StateSeed>,
  );
  expect(app.container.textContent).toBe('shoescompact');
  await vi.waitFor(() => {
    expect(committed).toContain('compact');
  });
  await frame();

  expect(seen).not.toContain('');
  expect(committed).not.toContain('comfortable');
  app.unmount();
});

it('the server render shows the default and hydration takes the fragment', async () => {
  await moveToFragment('6');
  const host = document.createElement('div');
  document.body.append(host);
  host.innerHTML = renderToString(<Deck />);
  expect(host.querySelector('[data-testid="slide"]')?.textContent).toBe('1');

  const root = hydrateRoot(host, <Deck />);
  try {
    await vi.waitFor(() => {
      expect(host.querySelector('[data-testid="slide"]')?.textContent).toBe(
        '6',
      );
    });
  } finally {
    root.unmount();
    host.remove();
  }
});

it('validates the patch on the spot — the echo never shows a rejected value', async () => {
  const screen = await render(<Pager />);
  const before = navigations;

  // min(1) の page に 0 を渡す: ?page=0 に到着したのと同じく default の 1 に
  // 落ち、結果として何も変わらないので navigate も起きない。
  await screen.getByRole('button', { name: 'zero' }).click();

  await expect.element(screen.getByTestId('page')).toHaveTextContent('1');
  await (lastHandle as UpdateHandle).finished;
  expect(navigations - before).toBe(0);
});

const filterState = definePageState('filter', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    inStock: field.boolean(),
  },
});

const Filter: FC = () => {
  const [{ q, page, inStock }, update] = useAppState(filterState);
  return (
    <>
      <p data-testid="filter">{`${q}:${page}:${String(inStock)}`}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ q: 'boots', page: 0 });
        }}
      >
        boots
      </button>
    </>
  );
};

it('a rejected value in a patch drops only its own field, even beside a stringbool', async () => {
  const target = new URL(home);
  target.searchParams.set('q', 'shoes');
  target.searchParams.set('inStock', 'true');
  await navigation.navigate(target.href, { history: 'replace' }).finished;
  const screen = await render(<Filter />);

  // 弾かれた page の隣で、同じ呼び出しが書いた q と、URL にあった inStock が
  // 残る。以前は echo が全体を既定値に戻し、q の書き込みが消えていた
  await screen.getByRole('button', { name: 'boots' }).click();

  await expect
    .element(screen.getByTestId('filter'))
    .toHaveTextContent('boots:1:true');
  await (lastHandle as UpdateHandle).finished;
  const params = new URL(location.href).searchParams;
  expect(params.get('q')).toBe('boots');
  expect(params.get('inStock')).toBe('true');
  expect(params.has('page')).toBe(false);
});

it('settles without navigating when nothing changed', async () => {
  const screen = await render(<Pager />);
  const before = navigations;

  await screen.getByRole('button', { name: 'same' }).click();

  await (lastHandle as UpdateHandle).finished;
  expect(navigations - before).toBe(0);
});

it('an entry-only update writes state without navigating', async () => {
  const screen = await render(<Panel />);
  const before = navigations;

  await screen.getByRole('button', { name: 'expand', exact: true }).click();

  await expect.element(screen.getByTestId('expanded')).toHaveTextContent('x');
  await (lastHandle as UpdateHandle).finished;
  expect(navigations - before).toBe(0);
  expect(navigation.currentEntry?.getState()).toStrictEqual({
    panel: { expanded: ['x'] },
  });
});

it('a mixed update is one navigation carrying both faces', async () => {
  const screen = await render(<Panel />);
  const before = navigations;

  await screen.getByRole('button', { name: 'tab and expand' }).click();

  await (lastHandle as UpdateHandle).finished;
  expect(navigations - before).toBe(1);
  expect(new URL(location.href).searchParams.get('tab')).toBe('b');
  expect(navigation.currentEntry?.getState()).toStrictEqual({
    panel: { expanded: ['y'] },
  });
});

it('a url-only update carries entry and foreign state forward', async () => {
  navigation.updateCurrentEntry({ state: { alien: 7 } });
  const screen = await render(<Panel />);

  await screen.getByRole('button', { name: 'expand', exact: true }).click();
  await (lastHandle as UpdateHandle).finished;
  await screen.getByRole('button', { name: 'tab only' }).click();
  await (lastHandle as UpdateHandle).finished;

  expect(new URL(location.href).searchParams.get('tab')).toBe('b');
  expect(navigation.currentEntry?.getState()).toStrictEqual({
    alien: 7,
    panel: { expanded: ['x'] },
  });
});

it('entry state written by an older declaration parses to defaults', async () => {
  navigation.updateCurrentEntry({ state: { panel: { expanded: 'nope' } } });

  const screen = await render(<Panel />);

  await expect.element(screen.getByTestId('expanded')).toHaveTextContent('');
});

const drawerState = definePageState('drawer', {
  entry: {
    open: field.boolean(),
    step: field.number({ default: 0 }),
  },
});

const Drawer: FC = () => {
  const [{ open, step }, update] = useAppState(drawerState);
  return (
    <>
      <p data-testid="drawer">{`${String(open)}:${step}`}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ open: true, step: 3 });
        }}
      >
        open drawer
      </button>
    </>
  );
};

it('writes entry values as they are and reads them back the same', async () => {
  const screen = await render(<Drawer />);

  await screen.getByRole('button', { name: 'open drawer' }).click();

  await expect
    .element(screen.getByTestId('drawer'))
    .toHaveTextContent('true:3');
  await (lastHandle as UpdateHandle).finished;
  expect(navigation.currentEntry?.getState()).toStrictEqual({
    drawer: { open: true, step: 3 },
  });
});

it('local state reads what an earlier session stored', async () => {
  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 50 }),
  );

  const screen = await render(<Prefs />);

  await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
  await expect.element(screen.getByTestId('page-size')).toHaveTextContent('50');
});

it('local state persists an update and settles its handle', async () => {
  const screen = await render(<Prefs />);

  await screen.getByRole('button', { name: 'table' }).click();

  await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
  await (lastHandle as UpdateHandle).finished;
  expect(
    JSON.parse(localStorage.getItem('k8ordo-state:prefs') as string),
  ).toStrictEqual({ view: 'table', pageSize: 20 });
});

it('corrupt localStorage JSON resets to defaults instead of crashing', async () => {
  localStorage.setItem('k8ordo-state:prefs', '{oops');

  const screen = await render(<Prefs />);

  await expect.element(screen.getByTestId('view')).toHaveTextContent('grid');
});

it('a field an older declaration wrote salvages alone', async () => {
  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'nope', pageSize: 50 }),
  );

  const screen = await render(<Prefs />);

  await expect.element(screen.getByTestId('view')).toHaveTextContent('grid');
  await expect.element(screen.getByTestId('page-size')).toHaveTextContent('50');
});

it("another tab's write flows in through the storage event", async () => {
  const screen = await render(<Prefs />);
  await expect.element(screen.getByTestId('view')).toHaveTextContent('grid');

  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 20 }),
  );
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: 'k8ordo-state:prefs',
      storageArea: localStorage,
    }),
  );

  await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
});

it('memory state updates through the functional form and stays in memory', async () => {
  const screen = await render(<Debug />);

  await screen.getByRole('button', { name: 'toggle' }).click();
  await screen.getByRole('button', { name: 'toggle' }).click();

  await expect
    .element(screen.getByTestId('debug'))
    .toHaveTextContent('false:2');
});

it('memory state starts from its initial values on a fresh registry', async () => {
  const screen = await render(<Debug />);

  await expect
    .element(screen.getByTestId('debug'))
    .toHaveTextContent('false:0');
});

const Combo: FC = () => {
  const [, updatePanel] = useAppState(panelState, []);
  const [{ page }, updateList] = useAppState(listState, ['page']);
  return (
    <button
      type="button"
      onClick={() => {
        updatePanel({ expanded: ['x'] });
        lastHandle = updateList({ page: page + 1 });
      }}
    >
      combo
    </button>
  );
};

it("one store's entry write does not erase another store's batched url write", async () => {
  const screen = await render(<Combo />);

  // panel の flush(updateCurrentEntry)が同期的に currententrychange を発火
  // させ、list 側の未 flush バッチを巻き戻していた競合の回帰テスト。
  await screen.getByRole('button', { name: 'combo' }).click();

  await (lastHandle as UpdateHandle).finished;
  expect(new URL(location.href).searchParams.get('page')).toBe('2');
  expect(navigation.currentEntry?.getState()).toStrictEqual({
    panel: { expanded: ['x'] },
  });
});

it('failed persistence rejects the handle but keeps the echo', async () => {
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('quota', 'QuotaExceededError');
  });
  try {
    const screen = await render(<Prefs />);

    await screen.getByRole('button', { name: 'table' }).click();

    await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
    await expect((lastHandle as UpdateHandle).finished).rejects.toThrow(
      'quota',
    );
  } finally {
    spy.mockRestore();
  }
});

it('leaves params it does not own untouched', async () => {
  const target = new URL(home);
  target.searchParams.set('other', '1');
  await navigation.navigate(target.href, { history: 'replace' }).finished;
  const screen = await render(<Pager />);

  await screen.getByRole('button', { name: 'next', exact: true }).click();
  await (lastHandle as UpdateHandle).finished;

  const params = new URL(location.href).searchParams;
  expect(params.get('other')).toBe('1');
  expect(params.get('page')).toBe('2');
});

const sinceState = definePageState('since', {
  url: { since: field.date() },
});

const Since: FC = () => {
  const [{ since }, update] = useAppState(sinceState);
  const [refused, setRefused] = useState('');
  return (
    <>
      <p data-testid="since">{since === undefined ? 'none' : 'set'}</p>
      <p data-testid="refused">{refused}</p>
      <button
        type="button"
        onClick={() => {
          try {
            update({ since: new Date(0) as never });
          } catch (error) {
            setRefused(String(error));
          }
        }}
      >
        set
      </button>
    </>
  );
};

it('refuses a value the URL cannot carry on the spot, writing nothing', async () => {
  const screen = await render(<Since />);
  const before = navigations;

  // 型を外れた値は URL に書けない。fire-and-forget が普通の呼び方である
  // 以上、ハンドルの reject では誰も気づかない
  await screen.getByRole('button', { name: 'set' }).click();

  await expect
    .element(screen.getByTestId('refused'))
    .toMatchTextContent('update: url field "since" holds an object');
  await expect.element(screen.getByTestId('since')).toHaveTextContent('none');
  expect(navigations - before).toBe(0);
});

const flagState = definePageState('flag', {
  url: { open: field.boolean({ default: true }) },
});

const Flag: FC = () => {
  const [{ open }, update] = useAppState(flagState);
  return (
    <>
      <p data-testid="flag">{String(open)}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ open: !open });
        }}
      >
        toggle flag
      </button>
    </>
  );
};

it('a boolean written by update comes back as the boolean it wrote', async () => {
  const screen = await render(<Flag />);

  // stringbool は文字列しか受け取らない。echo が typed な値をそのまま
  // スキーマに渡していた頃は、false を書くと既定値の true に戻っていた
  await screen.getByRole('button', { name: 'toggle flag' }).click();

  await expect.element(screen.getByTestId('flag')).toHaveTextContent('false');
  await (lastHandle as UpdateHandle).finished;
  expect(new URL(location.href).searchParams.get('open')).toBe('false');
  expect(flagState.parseUrl(new URL(location.href).searchParams).open).toBe(
    false,
  );
});

const densityState = defineCookieState('density', {
  fields: {
    density: field.enum(['comfortable', 'compact'], {
      default: 'comfortable',
    }),
    fontSize: field.number({ default: 16 }),
  },
});

type DensityValues = { density: 'comfortable' | 'compact'; fontSize: number };

// ほかのタブのストアも、サーバーの cookies().set も、値を 1 回エンコードして書く
const densityCookie = (values: Partial<DensityValues>): string =>
  encodeURIComponent(densityState.cookie(values, new Map())[1]);

const Density: FC = () => {
  const [{ density, fontSize }, update] = useAppState(densityState);
  return (
    <>
      <p data-testid="density">{`${density}:${fontSize}`}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ density: 'compact' });
        }}
      >
        compact
      </button>
    </>
  );
};

let secondHandle: UpdateHandle | undefined;

const TwoBatches: FC = () => {
  const [{ density, fontSize }, update] = useAppState(densityState);
  return (
    <>
      <p data-testid="density">{`${density}:${fontSize}`}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ density: 'compact' });
          // 1 つ目のバッチの flush より後に走るので、別のバッチになる
          queueMicrotask(() => {
            secondHandle = update({ fontSize: 20 });
          });
        }}
      >
        two batches
      </button>
    </>
  );
};

const committed: string[] = [];
const committedViews: string[] = [];

const VersionProbe: FC = () => {
  const [{ view }] = useAppState(versionedCookie, ['view']);
  useLayoutEffect(() => {
    committedViews.push(view);
  });
  return <p>{view}</p>;
};

const DensityProbe: FC = () => {
  const [{ density }] = useAppState(densityState, ['density']);
  useLayoutEffect(() => {
    committed.push(density);
  });
  return <p>{density}</p>;
};

const cookieList = (cookies: Record<string, string>) => ({
  getAll: () =>
    Object.entries(cookies).map(([name, value]) => ({ name, value })),
});

const hydrate = (
  element: ReactElement,
): { container: HTMLElement; unmount: () => void } => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(element);
  document.body.append(container);
  const app = hydrateRoot(container, element);
  return {
    container,
    unmount: () => {
      app.unmount();
      container.remove();
    },
  };
};

const frame = async (): Promise<void> => {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
};

it('cookie state reads the cookie an earlier visit stored', async () => {
  await cookieStore.set(
    densityState.cookieName,
    densityCookie({ density: 'compact', fontSize: 18 }),
  );

  const screen = await render(<Density />);

  await expect
    .element(screen.getByTestId('density'))
    .toHaveTextContent('compact:18');
});

it('cookie state persists an update and settles its handle', async () => {
  const screen = await render(<Density />);

  await screen.getByRole('button', { name: 'compact' }).click();

  await expect
    .element(screen.getByTestId('density'))
    .toHaveTextContent('compact:16');
  await (lastHandle as UpdateHandle).finished;
  const cookie = (await cookieStore.get(
    densityState.cookieName,
  )) as CookieListItem;
  expect(JSON.parse(decodeURIComponent(cookie.value as string))).toStrictEqual({
    density: 'compact',
    fontSize: 16,
  });
});

it('writes a cookie that a first visit from another site still carries', async () => {
  const set = vi.spyOn(CookieStore.prototype, 'set');
  try {
    const screen = await render(<Density />);

    await screen.getByRole('button', { name: 'compact' }).click();
    await (lastHandle as UpdateHandle).finished;

    // 既定の sameSite: 'strict' だと、ほかのサイトのリンクから来た最初の
    // リクエストに Cookie が付かず、サーバーが既定値で描く
    expect(set).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'k8ordo-state.density',
        path: '/',
        sameSite: 'lax',
        maxAge: 400 * 24 * 60 * 60,
      }),
    );
  } finally {
    set.mockRestore();
  }
});

it("another tab's write flows in through the change event", async () => {
  const screen = await render(<Density />);
  await expect
    .element(screen.getByTestId('density'))
    .toHaveTextContent('comfortable:16');

  await cookieStore.set(
    densityState.cookieName,
    densityCookie({ density: 'compact', fontSize: 20 }),
  );

  await expect
    .element(screen.getByTestId('density'))
    .toHaveTextContent('compact:20');
});

it('a corrupt cookie reads as the defaults instead of crashing', async () => {
  await cookieStore.set(densityState.cookieName, '%7Boops');

  const screen = await render(<Density />);

  await expect
    .element(screen.getByTestId('density'))
    .toHaveTextContent('comfortable:16');
});

it("the server render shows the request's cookie and hydration keeps it", async () => {
  committed.length = 0;
  await cookieStore.set(
    densityState.cookieName,
    densityCookie({ density: 'compact' }),
  );
  // サーバーが受け取るリクエストの Cookie は、値を復号済みで持っている
  const app = hydrate(
    <StateSeed
      cookies={cookieList({
        [densityState.cookieName]: '{"density":"compact","fontSize":16}',
      })}
    >
      <DensityProbe />
    </StateSeed>,
  );
  await vi.waitFor(() => {
    expect(committed).toContain('compact');
  });
  await frame();
  await frame();

  expect(app.container.textContent).toBe('compact');
  expect(committed).not.toContain('comfortable');
  app.unmount();
});

it('without the request, the server renders the defaults and hydration takes the cookie', async () => {
  committed.length = 0;
  await cookieStore.set(
    densityState.cookieName,
    densityCookie({ density: 'compact' }),
  );

  const app = hydrate(<DensityProbe />);
  await vi.waitFor(() => {
    expect(committed.at(-1)).toBe('compact');
  });

  expect(committed[0]).toBe('comfortable');
  app.unmount();
});

const noteState = defineCookieState('note', {
  fields: { text: field.string() },
});

// RFC 6265 の cookie-octet に入らない文字（空白・`"`・`,`・`;`・`\`・非 ASCII）
// と、エンコード済みに見える `%7B` をひととおり含む
const ODD_NOTE = 'a; b, "c" \\ d ü %7B';

const Note: FC = () => {
  const [{ text }, update] = useAppState(noteState);
  return (
    <>
      <p data-testid="note-length">{text.length}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ text: 'x'.repeat(5000) });
        }}
      >
        long note
      </button>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ text: ODD_NOTE });
        }}
      >
        odd note
      </button>
    </>
  );
};

it('writes any value as a cookie the server reads back after decoding it once', async () => {
  const screen = await render(<Note />);

  await screen.getByRole('button', { name: 'odd note' }).click();
  await (lastHandle as UpdateHandle).finished;

  const cookie = (await cookieStore.get(
    noteState.cookieName,
  )) as CookieListItem;
  // サーバーの Cookie パーサー（@k8ordo/framework の cookies()）は値を
  // 1 回だけ decodeURIComponent してから渡す
  const requestCookies = new Map([
    [noteState.cookieName, decodeURIComponent(cookie.value as string)],
  ]);
  expect(noteState.parseCookies(requestCookies)).toStrictEqual({
    text: ODD_NOTE,
  });
});

it('a cookie the store refuses rejects the handle but keeps the echo', async () => {
  const screen = await render(<Note />);

  // 名前と値で 4096 バイトを超える Cookie は、Cookie Store API が拒む
  await screen.getByRole('button', { name: 'long note' }).click();

  await expect
    .element(screen.getByTestId('note-length'))
    .toHaveTextContent('5000');
  await expect((lastHandle as UpdateHandle).finished).rejects.toThrow(
    TypeError,
  );
  expect(await cookieStore.get(noteState.cookieName)).toBeNull();
});

it('a change that lands while its own write is in flight does not roll the echo back', async () => {
  const realSet = CookieStore.prototype.set;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const set = vi
    .spyOn(CookieStore.prototype, 'set')
    .mockImplementation(async function held(
      this: CookieStore,
      ...args: Parameters<CookieStore['set']>
    ) {
      await gate;
      return realSet.apply(this, args);
    });
  try {
    const screen = await render(<Density />);
    await screen.getByRole('button', { name: 'compact' }).click();
    await expect
      .element(screen.getByTestId('density'))
      .toHaveTextContent('compact:16');

    // 書き込みが終わる前に届いた change で読み直すと、echo が一瞬その前の
    // 値に戻る。ほかのタブの書き込みで change を起こして確かめる
    const changed = new Promise((resolve) => {
      cookieStore.addEventListener('change', resolve, { once: true });
    });
    await realSet.call(cookieStore, {
      name: densityState.cookieName,
      value: densityCookie({ fontSize: 24 }),
    });
    await changed;
    await frame();
    expect(screen.getByTestId('density').element().textContent).toBe(
      'compact:16',
    );

    release();
    await (lastHandle as UpdateHandle).finished;
    await expect
      .element(screen.getByTestId('density'))
      .toHaveTextContent('compact:16');
  } finally {
    release();
    set.mockRestore();
  }
});

it("a batch written while an earlier one is in flight keeps the earlier batch's fields", async () => {
  const realSet = CookieStore.prototype.set;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  // 1 つ目の書き込みだけを止め、Cookie に入る前に 2 つ目のバッチを走らせる。
  // 2 つ目からは本物の set() が呼ばれる
  const set = vi
    .spyOn(CookieStore.prototype, 'set')
    .mockImplementationOnce(async function held(
      this: CookieStore,
      ...args: Parameters<CookieStore['set']>
    ) {
      await gate;
      return realSet.apply(this, args);
    });
  try {
    const screen = await render(<TwoBatches />);

    await screen.getByRole('button', { name: 'two batches' }).click();
    await expect
      .element(screen.getByTestId('density'))
      .toHaveTextContent('compact:20');
    release();
    await (lastHandle as UpdateHandle).finished;
    await (secondHandle as UpdateHandle).finished;

    const cookie = (await cookieStore.get(
      densityState.cookieName,
    )) as CookieListItem;
    expect(
      JSON.parse(decodeURIComponent(cookie.value as string)),
    ).toStrictEqual({ density: 'compact', fontSize: 20 });
    await expect
      .element(screen.getByTestId('density'))
      .toHaveTextContent('compact:20');
  } finally {
    release();
    set.mockRestore();
  }
});

const counterState = defineCookieState('counter', {
  fields: { clicks: field.number({ default: 0 }) },
});

let refusedHandle: UpdateHandle | undefined;

const Counter: FC = () => {
  const [{ clicks }, update] = useAppState(counterState);
  return (
    <>
      <p data-testid="clicks">{clicks}</p>
      <button
        type="button"
        onClick={() => {
          refusedHandle = update({ clicks: clicks + 5 });
          queueMicrotask(() => {
            lastHandle = update({ clicks: clicks + 1 });
          });
        }}
      >
        count
      </button>
    </>
  );
};

it('a refused write fails alone and the next one still lands', async () => {
  const set = vi
    .spyOn(CookieStore.prototype, 'set')
    .mockRejectedValueOnce(new TypeError('refused'));
  try {
    const screen = await render(<Counter />);

    // 1 つ目のバッチの書き込みが拒まれても、後ろにつないだ 2 つ目のバッチは
    // 止まらない
    await screen.getByRole('button', { name: 'count' }).click();

    await expect((refusedHandle as UpdateHandle).finished).rejects.toThrow(
      'refused',
    );
    await (lastHandle as UpdateHandle).finished;
  } finally {
    set.mockRestore();
  }
  const cookie = (await cookieStore.get(
    counterState.cookieName,
  )) as CookieListItem;
  expect(JSON.parse(decodeURIComponent(cookie.value as string))).toStrictEqual({
    clicks: 1,
  });
});

// local の prefs と同じキー。置き場所が違えば別の状態であることを確かめる
const tabPrefs = defineSessionState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    pageSize: field.number({ default: 20 }),
  },
});

const TabPrefs: FC = () => {
  const [{ view }, update] = useAppState(tabPrefs, ['view']);
  return (
    <>
      <p data-testid="tab-view">{view}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ view: 'table' });
        }}
      >
        tab table
      </button>
    </>
  );
};

it('session state reads what the tab stored before a reload', async () => {
  sessionStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 50 }),
  );

  const screen = await render(<TabPrefs />);

  await expect
    .element(screen.getByTestId('tab-view'))
    .toHaveTextContent('table');
});

it('session state persists an update in sessionStorage and settles its handle', async () => {
  const screen = await render(<TabPrefs />);

  await screen.getByRole('button', { name: 'tab table' }).click();

  await expect
    .element(screen.getByTestId('tab-view'))
    .toHaveTextContent('table');
  await (lastHandle as UpdateHandle).finished;
  expect(
    JSON.parse(sessionStorage.getItem('k8ordo-state:prefs') as string),
  ).toStrictEqual({ view: 'table', pageSize: 20 });
});

it('local and session state under the same key are separate places', async () => {
  const screen = await render(
    <>
      <Prefs />
      <TabPrefs />
    </>,
  );

  await screen.getByRole('button', { name: 'tab table' }).click();
  await (lastHandle as UpdateHandle).finished;

  await expect
    .element(screen.getByTestId('tab-view'))
    .toHaveTextContent('table');
  await expect.element(screen.getByTestId('view')).toHaveTextContent('grid');
  expect(localStorage.getItem('k8ordo-state:prefs')).toBeNull();
});

it("another frame's sessionStorage write flows in through the storage event", async () => {
  const screen = await render(<TabPrefs />);

  // storage イベントは、同じ置き場所を共有するほかの文書でだけ発火する。
  // sessionStorage なら、このタブのほかのフレームがそれに当たる
  sessionStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 20 }),
  );
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: 'k8ordo-state:prefs',
      storageArea: sessionStorage,
    }),
  );

  await expect
    .element(screen.getByTestId('tab-view'))
    .toHaveTextContent('table');
});

// v1 は { layout: 'list' | 'cards' } を書いていた。v2 で view に改名した
const failure = (message: string, cause: unknown): unknown =>
  expect.objectContaining({ message, cause });

const versionedFields = {
  view: field.enum(['grid', 'table'], { default: 'grid' }),
  pageSize: field.number({ default: 20 }),
};

const versioning = {
  version: 2,
  migrate: (old: Readonly<Record<string, unknown>>) => ({
    view: old.layout === 'list' ? 'table' : 'grid',
  }),
};

const versionedLocal = defineLocalState('versioned', {
  fields: versionedFields,
  ...versioning,
});

const versionedCookie = defineCookieState('versioned', {
  fields: versionedFields,
  ...versioning,
});

const VersionedLocal: FC = () => {
  const [{ view }, update] = useAppState(versionedLocal);
  return (
    <>
      <p data-testid="local-view">{view}</p>
      <button
        type="button"
        onClick={() => {
          lastHandle = update({ pageSize: 50 });
        }}
      >
        page size
      </button>
    </>
  );
};

const VersionedCookie: FC = () => {
  const [{ view }] = useAppState(versionedCookie);
  return <p data-testid="cookie-view">{view}</p>;
};

it('local state migrates a row an older version wrote and writes it back', async () => {
  localStorage.setItem('k8ordo-state:versioned', '[1,{"layout":"list"}]');

  const screen = await render(<VersionedLocal />);

  await expect
    .element(screen.getByTestId('local-view'))
    .toHaveTextContent('table');
  await vi.waitFor(() => {
    expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
      '[2,{"view":"table","pageSize":20}]',
    );
  });
});

it('local state writes a migrated row back after the render that read it, not during it', async () => {
  localStorage.setItem('k8ordo-state:versioned', '[1,{"layout":"list"}]');
  const seenInRender: Array<string | null> = [];
  const Reader: FC = () => {
    const [{ view }] = useAppState(versionedLocal);
    // 描画の中で行を覗くのはこのテストだけの確かめ方
    seenInRender.push(localStorage.getItem('k8ordo-state:versioned'));
    return <p data-testid="reader-view">{view}</p>;
  };

  const screen = await render(<Reader />);

  await expect
    .element(screen.getByTestId('reader-view'))
    .toHaveTextContent('table');
  expect(seenInRender[0]).toBe('[1,{"layout":"list"}]');
  await vi.waitFor(() => {
    expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
      '[2,{"view":"table","pageSize":20}]',
    );
  });
});

it('a versioned local state writes its version with every update', async () => {
  const screen = await render(<VersionedLocal />);

  await screen.getByRole('button', { name: 'page size' }).click();
  await (lastHandle as UpdateHandle).finished;

  expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
    '[2,{"view":"grid","pageSize":50}]',
  );
});

it('a local row a failing migrate cannot turn stays as it was, and the error is reported', async () => {
  const thrown = new Error('unexpected shape');
  const failing = defineLocalState('failing', {
    fields: versionedFields,
    version: 2,
    migrate: () => {
      throw thrown;
    },
  });
  localStorage.setItem('k8ordo-state:failing', '[1,{"layout":"list"}]');
  const reported = vi.spyOn(window, 'reportError').mockImplementation(() => {});
  const Failing: FC = () => {
    const [{ view }] = useAppState(failing);
    return <p data-testid="failing-view">{view}</p>;
  };
  try {
    const screen = await render(<Failing />);

    // 直した migrate が次の読み込みでやり直せるよう、行には触らない
    await expect
      .element(screen.getByTestId('failing-view'))
      .toHaveTextContent('grid');
    expect(localStorage.getItem('k8ordo-state:failing')).toBe(
      '[1,{"layout":"list"}]',
    );
    expect(reported).toHaveBeenCalledExactlyOnceWith(
      failure(
        'useAppState: the migrate of "failing" threw on the localStorage row k8ordo-state:failing, which reads as nothing stored and is left as it is',
        thrown,
      ),
    );
  } finally {
    reported.mockRestore();
    localStorage.removeItem('k8ordo-state:failing');
  }
});

it('a local row a failing migrate cannot turn survives an update, whose value stays in memory through a storage event', async () => {
  const thrown = new Error('unexpected shape');
  const failing = defineLocalState('failing-update', {
    fields: versionedFields,
    version: 2,
    migrate: () => {
      throw thrown;
    },
  });
  localStorage.setItem('k8ordo-state:failing-update', '[1,{"layout":"list"}]');
  const reported = vi.spyOn(window, 'reportError').mockImplementation(() => {});
  let handle: UpdateHandle | undefined;
  const Failing: FC = () => {
    const [{ view }, update] = useAppState(failing);
    return (
      <button
        onClick={() => {
          handle = update({ view: 'table' });
        }}
        type="button"
      >
        {view}
      </button>
    );
  };
  try {
    const screen = await render(<Failing />);

    await screen.getByRole('button').click();

    await expect.element(screen.getByRole('button')).toHaveTextContent('table');
    await expect((handle as UpdateHandle).committed).rejects.toStrictEqual(
      failure(
        'update: the migrate of "failing-update" threw on the localStorage row k8ordo-state:failing-update, which is left as it is rather than written over',
        thrown,
      ),
    );
    expect(localStorage.getItem('k8ordo-state:failing-update')).toBe(
      '[1,{"layout":"list"}]',
    );

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'k8ordo-state:failing-update',
        storageArea: localStorage,
      }),
    );

    await frame();
    expect(screen.getByRole('button').element().textContent).toBe('table');
    expect(reported).toHaveBeenCalledExactlyOnceWith(
      failure(
        'useAppState: the migrate of "failing-update" threw on the localStorage row k8ordo-state:failing-update, which reads as nothing stored and is left as it is',
        thrown,
      ),
    );
  } finally {
    reported.mockRestore();
    localStorage.removeItem('k8ordo-state:failing-update');
  }
});

it('a different row a failing migrate cannot turn is reported again after the first was reported', async () => {
  const failing = defineLocalState('failing-another', {
    fields: versionedFields,
    version: 2,
    migrate: (old) => {
      throw new Error(`unexpected layout ${String(old.layout)}`);
    },
  });
  localStorage.setItem('k8ordo-state:failing-another', '[1,{"layout":"list"}]');
  const reported = vi.spyOn(window, 'reportError').mockImplementation(() => {});
  const Failing: FC = () => {
    const [{ view }] = useAppState(failing);
    return <p data-testid="failing-view">{view}</p>;
  };
  try {
    const screen = await render(<Failing />);
    await expect
      .element(screen.getByTestId('failing-view'))
      .toHaveTextContent('grid');
    expect(reported).toHaveBeenCalledExactlyOnceWith(
      failure(
        'useAppState: the migrate of "failing-another" threw on the localStorage row k8ordo-state:failing-another, which reads as nothing stored and is left as it is',
        new Error('unexpected layout list'),
      ),
    );

    localStorage.setItem(
      'k8ordo-state:failing-another',
      '[1,{"layout":"cards"}]',
    );
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'k8ordo-state:failing-another',
        storageArea: localStorage,
      }),
    );

    expect(reported).toHaveBeenCalledTimes(2);
    expect(reported).toHaveBeenLastCalledWith(
      failure(
        'useAppState: the migrate of "failing-another" threw on the localStorage row k8ordo-state:failing-another, which reads as nothing stored and is left as it is',
        new Error('unexpected layout cards'),
      ),
    );
  } finally {
    reported.mockRestore();
    localStorage.removeItem('k8ordo-state:failing-another');
  }
});

it('cookie state migrates a cookie an older version wrote and writes it back', async () => {
  await cookieStore.set(
    versionedCookie.cookieName,
    encodeURIComponent('{"layout":"list"}'),
  );

  const screen = await render(<VersionedCookie />);

  await expect
    .element(screen.getByTestId('cookie-view'))
    .toHaveTextContent('table');
  await vi.waitFor(async () => {
    const cookie = (await cookieStore.get(
      versionedCookie.cookieName,
    )) as CookieListItem;
    expect(decodeURIComponent(cookie.value as string)).toBe(
      '[2,{"view":"table","pageSize":20}]',
    );
  });
});

it("hydration of a migrated cookie shows the server's values without a flash", async () => {
  committedViews.length = 0;
  await cookieStore.set(
    versionedCookie.cookieName,
    encodeURIComponent('{"layout":"list"}'),
  );
  // サーバーも同じ migrate を通して読むので、ブラウザの最初の読み取りと一致する
  const app = hydrate(
    <StateSeed
      cookies={cookieList({
        [versionedCookie.cookieName]: '{"layout":"list"}',
      })}
    >
      <VersionProbe />
    </StateSeed>,
  );
  await vi.waitFor(() => {
    expect(committedViews).toContain('table');
  });
  await frame();
  await frame();

  expect(committedViews).not.toContain('grid');
  app.unmount();
});

const announce = (row: string): void => {
  localStorage.setItem('k8ordo-state:versioned', row);
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: 'k8ordo-state:versioned',
      storageArea: localStorage,
    }),
  );
};

it('an older row another tab writes is migrated here and written back', async () => {
  const screen = await render(<VersionedLocal />);
  await expect
    .element(screen.getByTestId('local-view'))
    .toHaveTextContent('grid');

  // デプロイ前のコードのままのタブが、古い形の行を書いた
  announce('{"layout":"list"}');

  await expect
    .element(screen.getByTestId('local-view'))
    .toHaveTextContent('table');
  await vi.waitFor(() => {
    expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
      '[2,{"view":"table","pageSize":20}]',
    );
  });
});

it('a newer row another tab writes is read but never written back', async () => {
  const screen = await render(<VersionedLocal />);

  // 次のデプロイを先に読み込んだタブが、新しい版の行を書いた
  announce('[3,{"view":"table","pageSize":50,"density":"compact"}]');

  await expect
    .element(screen.getByTestId('local-view'))
    .toHaveTextContent('table');
  await frame();
  expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
    '[3,{"view":"table","pageSize":50,"density":"compact"}]',
  );
});

const refusal = () => new DOMException('denied', 'SecurityError');

// サイトのデータを止めたブラウザは、置き場所を読むだけで投げる
const refuseArea = (area: 'localStorage' | 'sessionStorage') =>
  vi.spyOn(window, area, 'get').mockImplementation(() => {
    throw refusal();
  });

const refuseGetItem = () =>
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw refusal();
  });

it('local state renders its defaults when reading localStorage throws', async () => {
  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 50 }),
  );
  const spy = refuseArea('localStorage');
  try {
    const screen = await render(<Prefs />);

    await expect.element(screen.getByTestId('view')).toHaveTextContent('grid');
    await expect
      .element(screen.getByTestId('page-size'))
      .toHaveTextContent('20');
  } finally {
    spy.mockRestore();
  }
});

it('session state renders its defaults when reading sessionStorage throws', async () => {
  sessionStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 50 }),
  );
  const spy = refuseArea('sessionStorage');
  try {
    const screen = await render(<TabPrefs />);

    await expect
      .element(screen.getByTestId('tab-view'))
      .toHaveTextContent('grid');
  } finally {
    spy.mockRestore();
  }
});

it('updates with the area refused stay on screen together and each rejects with the refusal', async () => {
  const spy = refuseArea('localStorage');
  try {
    const screen = await render(<Prefs />);

    await screen.getByRole('button', { name: 'table' }).click();
    await expect((lastHandle as UpdateHandle).finished).rejects.toThrow(
      'denied',
    );
    await screen.getByRole('button', { name: 'page size' }).click();
    await expect((lastHandle as UpdateHandle).finished).rejects.toThrow(
      'denied',
    );

    await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
    await expect
      .element(screen.getByTestId('page-size'))
      .toHaveTextContent('50');
  } finally {
    spy.mockRestore();
  }
});

it('local state renders its defaults when getItem throws', async () => {
  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 50 }),
  );
  const spy = refuseGetItem();
  try {
    const screen = await render(<Prefs />);

    await expect.element(screen.getByTestId('view')).toHaveTextContent('grid');
  } finally {
    spy.mockRestore();
  }
});

it('an update whose read throws writes nothing and rejects, so fields it could not read survive', async () => {
  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'grid', pageSize: 50 }),
  );
  const screen = await render(<Prefs />);
  const spy = refuseGetItem();
  try {
    await screen.getByRole('button', { name: 'table' }).click();

    await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
    await expect((lastHandle as UpdateHandle).finished).rejects.toThrow(
      'denied',
    );
  } finally {
    spy.mockRestore();
  }
  expect(
    JSON.parse(localStorage.getItem('k8ordo-state:prefs') as string),
  ).toStrictEqual({ view: 'grid', pageSize: 50 });
});

it("another tab's write that cannot be read leaves the values on screen", async () => {
  localStorage.setItem(
    'k8ordo-state:prefs',
    JSON.stringify({ view: 'table', pageSize: 50 }),
  );
  const screen = await render(<Prefs />);
  await expect.element(screen.getByTestId('view')).toHaveTextContent('table');
  const spy = refuseGetItem();
  try {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'k8ordo-state:prefs',
        storageArea: localStorage,
      }),
    );

    await frame();
    expect(screen.getByTestId('view').element().textContent).toBe('table');
  } finally {
    spy.mockRestore();
  }
});

it('a migrated row the browser will not take back still renders its values', async () => {
  localStorage.setItem('k8ordo-state:versioned', '[1,{"layout":"list"}]');
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('quota', 'QuotaExceededError');
  });
  try {
    const screen = await render(<VersionedLocal />);

    await expect
      .element(screen.getByTestId('local-view'))
      .toHaveTextContent('table');
    await frame();
  } finally {
    spy.mockRestore();
  }
  expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
    '[1,{"layout":"list"}]',
  );
});

it('a migrated row that cannot be read again is left for the next load', async () => {
  const screen = await render(<VersionedLocal />);
  localStorage.setItem('k8ordo-state:versioned', '[1,{"layout":"list"}]');
  const { getItem } = Storage.prototype;
  // storage イベントの中の読み取りだけ通し、書き戻しの前の読み直しで投げさせる
  const spy = vi
    .spyOn(Storage.prototype, 'getItem')
    .mockImplementationOnce(function read(this: Storage, key) {
      return getItem.call(this, key);
    })
    .mockImplementation(() => {
      throw refusal();
    });
  try {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'k8ordo-state:versioned',
        storageArea: localStorage,
      }),
    );

    await expect
      .element(screen.getByTestId('local-view'))
      .toHaveTextContent('table');
    await frame();
  } finally {
    spy.mockRestore();
  }
  expect(localStorage.getItem('k8ordo-state:versioned')).toBe(
    '[1,{"layout":"list"}]',
  );
});

it('a cookie a failing migrate cannot turn stays as it was, and the error is reported', async () => {
  const thrown = new Error('unexpected shape');
  const failing = defineCookieState('failing', {
    fields: versionedFields,
    version: 2,
    migrate: () => {
      throw thrown;
    },
  });
  const Failing: FC = () => {
    const [{ view }] = useAppState(failing);
    return <p data-testid="failing-cookie-view">{view}</p>;
  };
  await cookieStore.set(
    failing.cookieName,
    encodeURIComponent('[1,{"layout":"list"}]'),
  );
  const reported = vi.spyOn(window, 'reportError').mockImplementation(() => {});
  try {
    const screen = await render(<Failing />);

    await expect
      .element(screen.getByTestId('failing-cookie-view'))
      .toHaveTextContent('grid');
    await frame();
    const cookie = (await cookieStore.get(
      failing.cookieName,
    )) as CookieListItem;
    expect(decodeURIComponent(cookie.value as string)).toBe(
      '[1,{"layout":"list"}]',
    );
    expect(reported).toHaveBeenCalledExactlyOnceWith(
      failure(
        'useAppState: the migrate of "failing" threw on the cookie k8ordo-state.failing, which reads as nothing stored and is left as it is',
        thrown,
      ),
    );
  } finally {
    reported.mockRestore();
    await cookieStore.delete(failing.cookieName);
  }
});

it('a cookie a failing migrate cannot turn survives an update, whose value stays in memory through a change event', async () => {
  const thrown = new Error('unexpected shape');
  const failing = defineCookieState('failing-update', {
    fields: versionedFields,
    version: 2,
    migrate: () => {
      throw thrown;
    },
  });
  let handle: UpdateHandle | undefined;
  const Failing: FC = () => {
    const [{ view }, update] = useAppState(failing);
    return (
      <button
        onClick={() => {
          handle = update({ view: 'table' });
        }}
        type="button"
      >
        {view}
      </button>
    );
  };
  await cookieStore.set(
    failing.cookieName,
    encodeURIComponent('[1,{"layout":"list"}]'),
  );
  const reported = vi.spyOn(window, 'reportError').mockImplementation(() => {});
  try {
    const screen = await render(<Failing />);

    await screen.getByRole('button').click();

    await expect.element(screen.getByRole('button')).toHaveTextContent('table');
    await expect((handle as UpdateHandle).committed).rejects.toStrictEqual(
      failure(
        'update: the migrate of "failing-update" threw on the cookie k8ordo-state.failing-update, which is left as it is rather than written over',
        thrown,
      ),
    );
    const cookie = (await cookieStore.get(
      failing.cookieName,
    )) as CookieListItem;
    expect(decodeURIComponent(cookie.value as string)).toBe(
      '[1,{"layout":"list"}]',
    );

    cookieStore.dispatchEvent(
      new CookieChangeEvent('change', {
        changed: [{ name: failing.cookieName, value: cookie.value }],
      }),
    );

    await frame();
    expect(screen.getByRole('button').element().textContent).toBe('table');
    expect(reported).toHaveBeenCalledExactlyOnceWith(
      failure(
        'useAppState: the migrate of "failing-update" threw on the cookie k8ordo-state.failing-update, which reads as nothing stored and is left as it is',
        thrown,
      ),
    );
  } finally {
    reported.mockRestore();
    await cookieStore.delete(failing.cookieName);
  }
});

// 介入する router は URL を先に確定させ、次の木は後で当てる。ここでは router
// が木ごとに配る pathname を、router と同じ context で自分で配り、URL だけを
// 別の pathname へ進める

const InTree: FC<{ pathname: string; children: ReactNode }> = ({
  pathname,
  children,
}) => <TreePathname value={pathname}>{children}</TreePathname>;

const at = (pathname: string, q?: string): string => {
  const url = new URL(home);
  url.pathname = pathname;
  if (q !== undefined) url.searchParams.set('q', q);
  return url.href;
};

const QueryWriter: FC = () => {
  const [{ q }, update] = useAppState(listState, ['q']);
  return (
    <button
      type="button"
      onClick={() => {
        lastHandle = update({ q: `${q}x` });
      }}
    >
      type
    </button>
  );
};

// 読む鍵を替えると、部品は購読を外してから付け直す
const QueryOfKeys: FC<{ every: boolean }> = ({ every }) => {
  const [{ q }] = useAppState(listState, every ? ['q', 'page'] : ['q']);
  return <p data-testid="q">{q}</p>;
};

it('keeps the values of the URL a tree was left from while the URL already names the next page', async () => {
  const list = normalizePathname(location.pathname);
  await navigation.navigate(at(list, 'shoes'), { history: 'replace' }).finished;
  const screen = await render(
    <InTree pathname={list}>
      <QueryViewer />
    </InTree>,
  );
  await expect.element(screen.getByTestId('q')).toHaveTextContent('shoes');

  await navigation.navigate(at('/next')).finished;

  expect(screen.getByTestId('q').element().textContent).toBe('shoes');
  // 次の木は、URL が今名指すページの値を読む
  await screen.rerender(
    <InTree pathname="/next">
      <QueryViewer />
    </InTree>,
  );
  await expect.element(screen.getByTestId('q')).toHaveTextContent('');
});

it('follows a search change in the tree on screen at once, under a router that provides the tree', async () => {
  const list = normalizePathname(location.pathname);
  const screen = await render(
    <InTree pathname={list}>
      <QueryViewer />
    </InTree>,
  );

  await navigation.navigate(at(list, 'boots')).finished;

  await expect.element(screen.getByTestId('q')).toHaveTextContent('boots');
});

it('follows the URL wherever no router provides the tree', async () => {
  const list = normalizePathname(location.pathname);
  await navigation.navigate(at(list, 'shoes'), { history: 'replace' }).finished;
  const screen = await render(<QueryViewer />);
  await expect.element(screen.getByTestId('q')).toHaveTextContent('shoes');

  await navigation.navigate(at('/next')).finished;

  await expect.element(screen.getByTestId('q')).toHaveTextContent('');
});

it('comes back to the URL as soon as the URL returns to the tree on screen, even with the values it was left for', async () => {
  const list = normalizePathname(location.pathname);
  await navigation.navigate(at(list, 'shoes'), { history: 'replace' }).finished;
  const screen = await render(
    <InTree pathname={list}>
      <QueryViewer />
    </InTree>,
  );
  await expect.element(screen.getByTestId('q')).toHaveTextContent('shoes');
  await navigation.navigate(at('/next')).finished;
  expect(screen.getByTestId('q').element().textContent).toBe('shoes');

  // 次のページが届く前に、q の無い同じ一覧へ戻る。行き先も q は無い
  await navigation.navigate(at(list)).finished;

  await expect.element(screen.getByTestId('q')).toHaveTextContent('');
});

it('drops a write from a tree being left: the URL and the next page stay as they were', async () => {
  const list = normalizePathname(location.pathname);
  await navigation.navigate(at(list, 'shoes'), { history: 'replace' }).finished;
  const screen = await render(
    <InTree pathname={list}>
      <QueryViewer />
      <QueryWriter />
    </InTree>,
  );
  await expect.element(screen.getByTestId('q')).toHaveTextContent('shoes');
  await navigation.navigate(at('/next')).finished;
  const before = navigations;

  await screen.getByRole('button', { name: 'type' }).click();
  await lastHandle?.finished;

  expect(location.href).toBe(at('/next'));
  expect(navigations).toBe(before);
  expect(screen.getByTestId('q').element().textContent).toBe('shoes');
});

it('keeps the values a tree was left with when a component in it subscribes again', async () => {
  const list = normalizePathname(location.pathname);
  await navigation.navigate(at(list, 'shoes'), { history: 'replace' }).finished;
  const screen = await render(
    <InTree pathname={list}>
      <QueryOfKeys every={false} />
    </InTree>,
  );
  await expect.element(screen.getByTestId('q')).toHaveTextContent('shoes');
  await navigation.navigate(at('/next')).finished;

  await screen.rerender(
    <InTree pathname={list}>
      <QueryOfKeys every />
    </InTree>,
  );

  expect(screen.getByTestId('q').element().textContent).toBe('shoes');
});
