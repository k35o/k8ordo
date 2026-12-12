import { TreePathname } from '@k8ordo/contracts';
import type { FC } from 'react';
import {
  lazy,
  startTransition,
  Suspense,
  use,
  useDeferredValue,
  useEffect,
  useState,
  ViewTransition,
} from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { defineRoutes } from './define-routes';
import { bindParams, href } from './links';
import { usePathname } from './location';
import { useMatch } from './match';
import { useInterceptedNavigation, usePendingPathname } from './navigation';
import { Outlet } from './outlet';
import { Router, useParams } from './router';

let listMounts = 0;

// ページは routes の値を一切 import しない — href / useParams は
// パターン文字列だけで完結する(循環 import が構造的に存在しない)
const HomePage: FC = () => (
  <div data-testid="home">
    home
    <a href={href('/about')}>to about</a>
  </div>
);

const AboutPage: FC = () => <div data-testid="about">about</div>;

// 十分に背の高いページ。スクロール位置の主張に使う
const TallPage: FC = () => (
  <div data-testid="tall" style={{ height: '5000px' }}>
    <a href={href('/about')}>leave</a>
    <a href="/about#target">leave to target</a>
    <p id="target" style={{ marginTop: '4000px' }}>
      target
    </p>
  </div>
);

// 表を引かずに「products の下にいるか」を答える
const SectionProbe: FC = () => {
  const under = useMatch('/products/*');
  return <span data-testid="section">{under === null ? 'out' : 'in'}</span>;
};

const HomeMatch: FC = () => (
  <span data-testid="home-match">{useMatch('/') === null ? 'out' : 'in'}</span>
);

// 表を持たない現在地の読み手。レイアウトに置いて、子のルートが入れ替わっても
// マウントされたままにする
const PathnameProbe: FC = () => (
  <span data-testid="pathname">{usePathname()}</span>
);

// 絞り込み欄はレイアウトに置く。ページが替わっても残る要素にフォーカスが
// あるときに、それがどこへ行くかを見る
const Shell: FC = () => (
  <section data-testid="shell">
    <PathnameProbe />
    <SectionProbe />
    <input aria-label="filter" />
    <Outlet />
  </section>
);

const ListPage: FC = () => {
  useEffect(() => {
    listMounts += 1;
  }, []);
  return <div data-testid="list">list</div>;
};

const DetailPage: FC = () => {
  const { id } = useParams('/products/:id');
  return <div data-testid="detail">{id}</div>;
};

const routes = defineRoutes({
  '/': HomePage,
  '/about': AboutPage,
  '/tall': TallPage,
  '/products': {
    layout: Shell,
    children: {
      '/': ListPage,
      '/:id': DetailPage,
    },
  },
});

let home: string;

// Router が intercept しない表外 URL への移動(復帰・セットアップ)のあいだ
// だけルーターを演じる interceptor
const interceptEverything = (event: NavigateEvent) => {
  if (event.canIntercept) event.intercept();
};

const navigateOutsideTheTable = async (url: string): Promise<void> => {
  navigation.addEventListener('navigate', interceptEverything);
  try {
    await navigation.navigate(url, { history: 'replace' }).finished;
  } finally {
    navigation.removeEventListener('navigate', interceptEverything);
  }
};

beforeEach(() => {
  home = location.href;
  listMounts = 0;
});

afterEach(async () => {
  await navigateOutsideTheTable(home);
});

it('renders the matched stack, layouts wrapping the leaf through Outlet', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;

  await expect.element(screen.getByTestId('shell')).toBeInTheDocument();
  await expect.element(screen.getByTestId('list')).toBeInTheDocument();
});

it('resolves finished only after the new tree is on screen', async () => {
  await render(<Router routes={routes} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;

  await navigation.navigate(href('/about')).finished;

  // finished 解決後に waitFor なしで存在する = commit が先である証明
  expect(document.querySelector('[data-testid="about"]')).not.toBeNull();
  expect(location.pathname.endsWith('/about')).toBe(true);
});

it('resolves finished awaited inside an async action, with the page on screen', async () => {
  await render(<Router routes={routes} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;

  const onScreen = new Promise<boolean>((resolve) => {
    startTransition(async () => {
      await navigation.navigate(href('/about')).finished;
      resolve(document.querySelector('[data-testid="about"]') !== null);
    });
  });

  // transition で木を適用すると、アクションの終わりを待つ適用と
  // 適用を待つアクションが互いに待ち合って、どちらも終わらない
  await expect(onScreen).resolves.toBe(true);
});

it('puts a page on screen while an unrelated async action is still pending', async () => {
  await render(<Router routes={routes} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  let release!: () => void;
  const action = new Promise<void>((resolve) => {
    release = resolve;
  });
  startTransition(async () => {
    await action;
  });

  try {
    await navigation.navigate(href('/about')).finished;

    expect(document.querySelector('[data-testid="about"]')).not.toBeNull();
  } finally {
    release();
  }
});

const Loading: FC = () => (
  <Suspense fallback={<p data-testid="fallback">loading</p>}>
    <Outlet />
  </Suspense>
);

it('keeps the previous page on screen while the next one suspends', async () => {
  let release!: () => void;
  const chunk = new Promise<void>((resolve) => {
    release = resolve;
  });
  const Slow = lazy(async () => {
    await chunk;
    return { default: AboutPage };
  });
  const suspending = defineRoutes({
    '/': { layout: Loading, children: { '/': HomePage, '/slow': Slow } },
  });
  const screen = await render(<Router routes={suspending} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('home')).toBeInTheDocument();

  const slow = navigation.navigate(href('/slow'));
  await slow.committed;
  // 新しい木を描き始めて chunk で止まるまでの猶予
  await new Promise((resolve) => {
    setTimeout(resolve, 50);
  });

  expect(document.querySelector('[data-testid="home"]')).not.toBeNull();
  expect(document.querySelector('[data-testid="fallback"]')).toBeNull();

  release();
  await slow.finished;
  expect(document.querySelector('[data-testid="about"]')).not.toBeNull();
});

it('answers useMatch for the page on screen while the next one suspends', async () => {
  let release!: () => void;
  const chunk = new Promise<void>((resolve) => {
    release = resolve;
  });
  const Slow = lazy(async () => {
    await chunk;
    return { default: AboutPage };
  });
  const suspending = defineRoutes({
    '/': { layout: Loading, children: { '/': HomeMatch, '/slow': Slow } },
  });
  const screen = await render(<Router routes={suspending} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  await expect
    .element(screen.getByTestId('home-match'))
    .toHaveTextContent('in');

  const slow = navigation.navigate(href('/slow'));
  await slow.committed;
  // 新しい木を描き始めて chunk で止まるまでの猶予
  await new Promise((resolve) => {
    setTimeout(resolve, 50);
  });

  expect(location.pathname).toBe('/slow');
  expect(
    document.querySelector('[data-testid="home-match"]')?.textContent,
  ).toBe('in');
  release();
  await slow.finished;
});

it('turns a plain anchor into a client navigation', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;

  await screen.getByRole('link', { name: 'to about' }).click();

  await expect.element(screen.getByTestId('about')).toBeInTheDocument();
});

it('feeds typed params to the leaf and restores them across back', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/about'), { history: 'replace' }).finished;

  await navigation.navigate(href('/products/:id', { id: 'a/b' })).finished;
  await expect.element(screen.getByTestId('detail')).toHaveTextContent('a/b');

  await navigation.back().finished;
  await expect.element(screen.getByTestId('about')).toBeInTheDocument();
});

it('leaves the route tree alone when only the search moves', async () => {
  await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;
  // finished は commit で settle し、ページの passive effect はその後に走る
  await vi.waitFor(() => {
    expect(listMounts).toBe(1);
  });

  const url = new URL(location.href);
  url.searchParams.set('q', 'shoes');
  await navigation.navigate(url.href, { history: 'replace' }).finished;

  expect(new URL(location.href).searchParams.get('q')).toBe('shoes');
  expect(listMounts).toBe(1);
  expect(document.querySelector('[data-testid="list"]')).not.toBeNull();
});

it('renders nothing when mounted on a pathname outside the table', async () => {
  await navigateOutsideTheTable('/not-in-the-table');

  const screen = await render(<Router routes={routes} />);

  expect(screen.container.textContent).toBe('');
});

it('reports the pathname the browser is on, without consulting the table', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;
  await expect
    .element(screen.getByTestId('pathname'))
    .toHaveTextContent('/products');

  await navigation.navigate(href('/products/:id', { id: 'shoes' })).finished;
  await expect
    .element(screen.getByTestId('pathname'))
    .toHaveTextContent('/products/shoes');
});

it('holds the pathname still when only the search moves', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;

  const url = new URL(location.href);
  url.searchParams.set('q', 'shoes');
  await navigation.navigate(url.href, { history: 'replace' }).finished;

  await expect
    .element(screen.getByTestId('pathname'))
    .toHaveTextContent('/products');
});

it('shows the navigation that won, not the one it overtook', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;

  // 追い越された側は abort される。その木が後から画面に出てはいけない。
  const overtaken = navigation.navigate(href('/products'));
  const winner = navigation.navigate(href('/products/:id', { id: 'shoes' }));
  await expect(overtaken.finished).rejects.toThrow(/abort/iu);
  await winner.finished;

  expect(location.pathname).toBe('/products/shoes');
  await expect.element(screen.getByTestId('detail')).toHaveTextContent('shoes');
  expect(document.querySelector('[data-testid="list"]')).toBeNull();
});

it('starts a new page at the top, whatever the previous page had scrolled to', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/tall'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('tall')).toBeInTheDocument();
  window.scrollTo(0, 3000);
  expect(window.scrollY).toBeGreaterThan(0);

  await navigation.navigate(href('/about')).finished;

  expect(window.scrollY).toBe(0);
});

it('scrolls to the fragment the new URL names', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/about'), { history: 'replace' }).finished;

  await navigation.navigate(`${location.origin}/tall#target`).finished;

  await expect.element(screen.getByTestId('tall')).toBeInTheDocument();
  expect(window.scrollY).toBeGreaterThan(1000);
});

it('stays in the document, where it was, when the fragment is dropped from the URL', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/about'), { history: 'replace' }).finished;
  await navigation.navigate(`${location.origin}/tall#target`).finished;
  await expect.element(screen.getByTestId('tall')).toBeInTheDocument();
  const tall = screen.getByTestId('tall').element();
  const reading = window.scrollY;

  await navigation.navigate(`${location.origin}/tall`, { history: 'replace' })
    .finished;

  expect(location.hash).toBe('');
  expect(screen.getByTestId('tall').element()).toBe(tall);
  expect(window.scrollY).toBe(reading);
});

it('keeps the scroll position when only the search moves', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/tall'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('tall')).toBeInTheDocument();
  window.scrollTo(0, 3000);
  const reading = window.scrollY;

  const url = new URL(location.href);
  url.searchParams.set('q', 'shoes');
  await navigation.navigate(url.href, { history: 'replace' }).finished;

  expect(window.scrollY).toBe(reading);
});

it('moves focus to the top of the document on a page change, the way a document load does', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;
  const filter = screen.getByRole('textbox', { name: 'filter' }).element();
  (filter as HTMLInputElement).focus();
  expect(document.activeElement).toBe(filter);

  await navigation.navigate(href('/products/:id', { id: 'shoes' })).finished;

  // 絞り込み欄はレイアウトごと残っている。それでもフォーカスは離れる
  expect(screen.getByRole('textbox', { name: 'filter' }).element()).toBe(
    filter,
  );
  expect(document.activeElement).toBe(document.body);
});

it('leaves focus where it was when only the search moves', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;
  const filter = screen.getByRole('textbox', { name: 'filter' }).element();
  (filter as HTMLInputElement).focus();

  const url = new URL(location.href);
  url.searchParams.set('q', 'shoes');
  await navigation.navigate(url.href, { history: 'replace' }).finished;

  expect(document.activeElement).toBe(filter);
});

it('answers which section is showing without a table in hand', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('section')).toHaveTextContent('out');

  await navigation.navigate(href('/products/:id', { id: '1' })).finished;
  await expect.element(screen.getByTestId('section')).toHaveTextContent('in');
});

// フレームワークの下ではペイロードの fetch が入るので、load は非同期になる。
// その待ちの間を再現するための、表を持たない最小のホスト
const DeferredHost: FC<{ gate: Promise<void> }> = ({ gate }) => {
  const [latest, setLatest] = useState('start');
  useInterceptedNavigation<string>({
    claim: () => true,
    load: async (url) => {
      await gate;
      return url.pathname;
    },
    apply: setLatest,
  });
  const page = useDeferredValue(latest);
  return <p data-testid="page">{page}</p>;
};

it('still loads the page when a state update lands on its URL mid-load', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const screen = await render(<DeferredHost gate={gate} />);

  // URL は先に確定し、木はまだ前のページのまま
  const page = navigation.navigate('/products');
  await page.committed;
  expect(location.pathname).toBe('/products');
  expect(document.querySelector('[data-testid="page"]')?.textContent).toBe(
    'start',
  );

  // その URL への state 更新(search だけ動く)。「同じ場所」と見なして
  // 読み込みを飛ばすと、追い越された読み込みは捨てられて前のページが残る
  const state = navigation.navigate('/products?q=1', { history: 'replace' });
  release();
  await state.finished;

  await expect
    .element(screen.getByTestId('page'))
    .toHaveTextContent('/products');
  expect(location.search).toBe('?q=1');
  await expect(page.finished).rejects.toThrow(/abort/iu);
  await screen.unmount();
});

// error 境界: 表の branch が error を持つと、その layout の内側で下を受け止める
const Boom: FC = () => {
  throw new Error('boom');
};
const Fine: FC = () => <div data-testid="fine">fine</div>;
const Oops: FC<{ error: unknown; reset: () => void }> = ({ error }) => (
  <p data-testid="oops">{error instanceof Error ? error.message : 'unknown'}</p>
);
const Frame: FC = () => (
  <section data-testid="frame">
    <Outlet />
  </section>
);
// 境界の内側にあるレイアウト。ページが替わっても同じ要素のままかを見る
const Inner: FC = () => (
  <section data-testid="inner">
    <Outlet />
  </section>
);
const guarded = defineRoutes({
  '/': HomePage,
  '/area': {
    layout: Frame,
    error: Oops,
    children: {
      '/boom': Boom,
      '/fine': Fine,
      '/inner': {
        layout: Inner,
        children: { '/fine': Fine, '/about': AboutPage },
      },
    },
  },
});

it('shows the error component inside the layout when what is below throws', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const screen = await render(<Router routes={guarded} />);
    await navigation.navigate(href('/area/boom'), { history: 'replace' })
      .finished;

    await expect.element(screen.getByTestId('frame')).toBeInTheDocument();
    await expect.element(screen.getByTestId('oops')).toHaveTextContent('boom');
  } finally {
    consoleError.mockRestore();
  }
});

it('leaves the failure behind when the pathname changes', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const screen = await render(<Router routes={guarded} />);
    await navigation.navigate(href('/area/boom'), { history: 'replace' })
      .finished;
    await expect.element(screen.getByTestId('oops')).toBeInTheDocument();

    await navigation.navigate(href('/area/fine')).finished;

    await expect.element(screen.getByTestId('fine')).toBeInTheDocument();
    expect(document.querySelector('[data-testid="oops"]')).toBeNull();
  } finally {
    consoleError.mockRestore();
  }
});

it('keeps a layout inside the boundary mounted when the page changes', async () => {
  const screen = await render(<Router routes={guarded} />);
  await navigation.navigate(href('/area/inner/fine'), { history: 'replace' })
    .finished;
  const inner = screen.getByTestId('inner').element();

  await navigation.navigate(href('/area/inner/about')).finished;

  await expect.element(screen.getByTestId('about')).toBeInTheDocument();
  expect(screen.getByTestId('inner').element()).toBe(inner);
});

it('tags the transition that applies a new tree with the navigation kind', async () => {
  const seen: string[][] = [];
  // update を受けるのは「境界の中身が transition の中で変わった」ときなので、
  // ページの穴をレイアウトの境界で包む
  const Animated: FC = () => (
    <ViewTransition
      default="none"
      onUpdate={(_instance, types) => {
        seen.push(types);
      }}
      update="auto"
    >
      <div data-testid="animated">
        <Outlet />
      </div>
    </ViewTransition>
  );
  const animated = defineRoutes({
    '/': {
      layout: Animated,
      children: { '/': HomePage, '/about': AboutPage },
    },
  });
  const screen = await render(<Router routes={animated} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('home')).toBeInTheDocument();

  await navigation.navigate(href('/about')).finished;

  await expect.element(screen.getByTestId('about')).toBeInTheDocument();
  await vi.waitFor(() => {
    expect(seen.at(-1)).toStrictEqual(['navigation', 'navigation-push']);
  });
});

it('renders the page a bound href names, its param supplied by the source', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/products'), { history: 'replace' }).finished;
  const bound = bindParams(() => ({ id: 'bound' }));

  await navigation.navigate(bound('/products/:id')).finished;

  await expect.element(screen.getByTestId('detail')).toHaveTextContent('bound');
  expect(location.pathname).toBe('/products/bound');

  await navigation.navigate(bound('/products/:id', { id: 'other' })).finished;
  expect(location.pathname).toBe('/products/other');
});

describe('under a base', () => {
  beforeEach(() => {
    vi.stubEnv('BASE_URL', '/docs/');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('matches the pathname below the base, and reads it without the base', async () => {
    await navigateOutsideTheTable('/docs/products');

    const screen = await render(<Router routes={routes} />);

    await expect.element(screen.getByTestId('list')).toBeInTheDocument();
    expect(screen.getByTestId('pathname').element().textContent).toBe(
      '/products',
    );
  });

  it('navigates to the URL under the base and renders the page the table names', async () => {
    await navigateOutsideTheTable('/docs/products');
    const screen = await render(<Router routes={routes} />);

    await navigation.navigate(href('/products/:id', { id: '7' })).finished;

    expect(location.pathname).toBe('/docs/products/7');
    await expect.element(screen.getByTestId('detail')).toHaveTextContent('7');
  });

  it('answers useMatch for the page below the base', async () => {
    await navigateOutsideTheTable('/docs/products');
    const screen = await render(<Router routes={routes} />);

    await navigation.navigate(href('/products/:id', { id: '7' })).finished;

    await expect.element(screen.getByTestId('section')).toHaveTextContent('in');
  });

  it('leaves a URL outside the base to the browser, whatever the table says', async () => {
    await navigateOutsideTheTable('/docs/products');
    const screen = await render(<Router routes={routes} />);

    // ルーターが引き受けなければ、文書の読み込みになってテストが落ちる。
    // 引き受けなかったことは、ページが替わらないことで確かめる
    await navigateOutsideTheTable('/about');

    await expect.element(screen.getByTestId('list')).toBeInTheDocument();
    expect(screen.container.querySelector('[data-testid="about"]')).toBeNull();
  });
});

const Spinner: FC = () => <div data-testid="spinner">loading</div>;

const PendingProbe: FC = () => (
  <span data-testid="pending">{usePendingPathname() ?? 'none'}</span>
);

const Framed: FC = () => (
  <section>
    <PendingProbe />
    <Outlet />
  </section>
);

it('shows the loading component of a branch while the page below it first loads', async () => {
  let release!: () => void;
  const chunk = new Promise<void>((resolve) => {
    release = resolve;
  });
  const Slow = lazy(async () => {
    await chunk;
    return { default: AboutPage };
  });
  const table = defineRoutes({
    '/': HomePage,
    '/area': { loading: Spinner, children: { '/slow': Slow } },
  });
  const screen = await render(<Router routes={table} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;

  const slow = navigation.navigate(href('/area/slow'));
  // 新しく現れた Suspense は、中身が来るまで loading を出す
  await expect.element(screen.getByTestId('spinner')).toBeInTheDocument();

  release();
  await slow.finished;
  await expect.element(screen.getByTestId('about')).toBeInTheDocument();
  expect(document.querySelector('[data-testid="spinner"]')).toBeNull();
});

it('names the page a navigation is loading, and nothing once it is on screen', async () => {
  let release!: () => void;
  const chunk = new Promise<void>((resolve) => {
    release = resolve;
  });
  const Slow = lazy(async () => {
    await chunk;
    return { default: AboutPage };
  });
  const table = defineRoutes({
    '/': {
      layout: Framed,
      children: {
        '/': { loading: Spinner, children: { '/': HomePage, '/slow': Slow } },
      },
    },
  });
  const screen = await render(<Router routes={table} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('pending')).toHaveTextContent('none');

  const slow = navigation.navigate(href('/slow'));

  // 前のページは画面に残ったまま、行き先が名指される
  await expect
    .element(screen.getByTestId('pending'))
    .toHaveTextContent('/slow');
  expect(document.querySelector('[data-testid="home"]')).not.toBeNull();

  release();
  await slow.finished;
  await expect.element(screen.getByTestId('pending')).toHaveTextContent('none');
});

it('names nothing for a state change, which is not a page change', async () => {
  const table = defineRoutes({
    '/': { layout: Framed, children: { '/': HomePage } },
  });
  const screen = await render(<Router routes={table} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  const probe = screen.getByTestId('pending').element();
  const seen: Array<string | null> = [];
  const observer = new MutationObserver(() => {
    seen.push(probe.textContent);
  });
  observer.observe(document.body, {
    subtree: true,
    characterData: true,
    childList: true,
  });

  await navigation.navigate('/?q=shoes', { history: 'replace' }).finished;
  observer.disconnect();

  expect(seen.filter((text) => text !== 'none')).toStrictEqual([]);
  await expect.element(screen.getByTestId('pending')).toHaveTextContent('none');
});

it('loads again in place when the host says the page showing reads what moved', async () => {
  const loads: string[] = [];
  function Host() {
    const [value, setValue] = useState('initial');
    const shown = useDeferredValue(value);
    useInterceptedNavigation<string>({
      claim: () => true,
      load: (url) => {
        loads.push(url.search);
        return url.search;
      },
      apply: setValue,
      refresh: (url) => url.searchParams.has('q'),
    });
    return <p data-testid="value">{shown}</p>;
  }
  const screen = await render(<Host />);

  await navigation.navigate(`${location.pathname}?q=shoes`, {
    history: 'replace',
  }).finished;
  await expect
    .element(screen.getByTestId('value'))
    .toHaveTextContent('?q=shoes');

  // 読んでいないものが動いただけなら、今までどおり何も読み込まない
  await navigation.navigate(`${location.pathname}?view=grid`, {
    history: 'replace',
  }).finished;
  expect(loads).toStrictEqual(['?q=shoes']);
});

it('keeps the scroll position and names the load in progress while it loads again in place', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  function Host() {
    const [value, setValue] = useState('initial');
    const shown = useDeferredValue(value);
    useInterceptedNavigation<string>({
      claim: () => true,
      load: async (url) => {
        await gate;
        return url.search;
      },
      apply: setValue,
      refresh: () => true,
    });
    return (
      <>
        <PendingProbe />
        <p data-testid="value">{shown}</p>
        <div style={{ height: '5000px' }} />
      </>
    );
  }
  const screen = await render(<Host />);
  await expect.element(screen.getByTestId('value')).toBeInTheDocument();
  window.scrollTo(0, 800);
  const reading = window.scrollY;
  expect(reading).toBeGreaterThan(0);

  const moved = navigation.navigate(`${location.pathname}?q=hats`, {
    history: 'replace',
  });
  await expect
    .element(screen.getByTestId('pending'))
    .not.toHaveTextContent('none');
  release();
  await moved.finished;

  await expect
    .element(screen.getByTestId('value'))
    .toHaveTextContent('?q=hats');
  expect(window.scrollY).toBe(reading);
  await expect.element(screen.getByTestId('pending')).toHaveTextContent('none');
});

// 木ごとの pathname の読み手。@k8ordo/state は同じ context で、ページの
// 状態を画面の木に結ぶ
const TreeProbe: FC<{ id: string }> = ({ id }) => (
  <span data-testid={id}>{use(TreePathname)}</span>
);

it('names the pathname each tree was applied for, the old one until the next tree is on screen', async () => {
  let release!: () => void;
  const chunk = new Promise<void>((resolve) => {
    release = resolve;
  });
  const Slow = lazy(async () => {
    await chunk;
    return { default: () => <TreeProbe id="next-tree" /> };
  });
  const suspending = defineRoutes({
    '/': {
      layout: Loading,
      children: { '/': () => <TreeProbe id="first-tree" />, '/slow': Slow },
    },
  });
  const screen = await render(<Router routes={suspending} />);
  await navigation.navigate(href('/'), { history: 'replace' }).finished;
  await expect.element(screen.getByTestId('first-tree')).toHaveTextContent('/');

  const slow = navigation.navigate('/slow/');
  await slow.committed;
  // 新しい木を描き始めて chunk で止まるまでの猶予
  await new Promise((resolve) => {
    setTimeout(resolve, 50);
  });

  expect(location.pathname).toBe('/slow/');
  expect(
    document.querySelector('[data-testid="first-tree"]')?.textContent,
  ).toBe('/');
  release();
  await slow.finished;
  // 末尾の / は同じページ。state が比べる URL の pathname と同じ綴りにする
  expect(document.querySelector('[data-testid="next-tree"]')?.textContent).toBe(
    '/slow',
  );
});
