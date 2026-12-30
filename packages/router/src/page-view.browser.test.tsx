import { Activity, StrictMode, useDeferredValue, useState } from 'react';
import type { FC } from 'react';
import { renderToReadableStream } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { defineRoutes } from './define-routes';
import { HostProvider, useInterceptedNavigation } from './host';
import { href } from './links';
import { Outlet } from './outlet';
import { usePageView } from './page-view';
import { Router } from './router';

let told: Record<string, string[]> = {};

const Reporter: FC<{ name: string }> = ({ name }) => {
  usePageView(({ url, navigationType }) => {
    told[name] = [
      ...(told[name] ?? []),
      `${navigationType} ${url.pathname}${url.search}${url.hash}`,
    ];
  });
  return null;
};

const Shell: FC = () => (
  <>
    <Reporter name="layout" />
    <Outlet />
  </>
);

const HomePage: FC = () => (
  <>
    <Reporter name="home" />
    <h1>home</h1>
  </>
);

const AboutPage: FC = () => (
  <>
    <title>About</title>
    <Reporter name="about" />
    <h1>about</h1>
  </>
);

const LaterPage: FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <h1>later</h1>
      <button
        onClick={() => {
          setOpen(true);
        }}
        type="button"
      >
        open
      </button>
      {open && <Reporter name="later" />}
    </>
  );
};

// テストの iframe は / にあるので、表は /pages の下に置き、描き始めは何も出さない
const routes = defineRoutes({
  '/pages': {
    layout: Shell,
    children: { '/': HomePage, '/about': AboutPage, '/later': LaterPage },
  },
});

let home: string;

// Router が intercept しない表外 URL への移動のあいだだけルーターを演じる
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
  told = {};
});

afterEach(async () => {
  await navigateOutsideTheTable(home);
});

// callback は描画の後の passive effect で走るので、finished の後に待つ
const waitUntilTold = async (
  name: string,
  count: number,
): Promise<readonly string[]> => {
  await vi.waitFor(() => {
    expect(told[name]?.length).toBe(count);
  });
  return told[name] ?? [];
};

it('tells a page and the layout around it each time a page change shows a page', async () => {
  await render(<Router routes={routes} />);

  await navigation.navigate(href('/pages'), { history: 'replace' }).finished;
  await navigation.navigate(href('/pages/about')).finished;

  expect(await waitUntilTold('layout', 2)).toStrictEqual([
    'replace /pages',
    'push /pages/about',
  ]);
  expect(told.home).toStrictEqual(['replace /pages']);
  expect(told.about).toStrictEqual(['push /pages/about']);
});

it('tells nothing when only the search or the fragment moves', async () => {
  await render(<Router routes={routes} />);
  await navigation.navigate(href('/pages'), { history: 'replace' }).finished;
  await waitUntilTold('layout', 1);

  await navigation.navigate(`${href('/pages')}?q=shoes`).finished;
  await navigation.navigate(`${href('/pages')}?q=shoes#top`).finished;
  await navigation.navigate(href('/pages/about')).finished;

  expect(await waitUntilTold('layout', 2)).toStrictEqual([
    'replace /pages',
    'push /pages/about',
  ]);
  expect(told.home).toStrictEqual(['replace /pages']);
});

it('tells the page on screen when the back/forward cache brings the document back, as a traversal', async () => {
  await render(<Router routes={routes} />);
  await navigation.navigate(href('/pages/about'), { history: 'replace' })
    .finished;
  await waitUntilTold('about', 1);

  // 最初の読み込みの pageshow は persisted が false
  window.dispatchEvent(
    new PageTransitionEvent('pageshow', { persisted: false }),
  );
  window.dispatchEvent(
    new PageTransitionEvent('pageshow', { persisted: true }),
  );

  expect(await waitUntilTold('about', 2)).toStrictEqual([
    'replace /pages/about',
    'traverse /pages/about',
  ]);
  expect(told.layout).toStrictEqual([
    'replace /pages/about',
    'traverse /pages/about',
  ]);
});

it('tells nothing when the host loads the page again in place for its search', async () => {
  function Host() {
    const [value, setValue] = useState('initial');
    const current = useDeferredValue(value);
    const intercepted = useInterceptedNavigation<string>({
      claim: () => true,
      load: (url) => url.pathname + url.search,
      apply: setValue,
      refresh: (url) => url.searchParams.has('q'),
    });
    return (
      <HostProvider
        navigation={intercepted}
        pathname={location.pathname}
        treePathname={location.pathname}
      >
        <Reporter name="host" />
        <p data-testid="value">{current}</p>
      </HostProvider>
    );
  }
  const screen = await render(<Host />);
  await waitUntilTold('host', 1);

  await navigation.navigate(`${location.pathname}?q=shoes`).finished;
  await expect
    .element(screen.getByTestId('value'))
    .toHaveTextContent('/?q=shoes');
  await navigation.navigate('/elsewhere').finished;

  expect((await waitUntilTold('host', 2)).slice(1)).toStrictEqual([
    'push /elsewhere',
  ]);
});

it('reads the new page’s title when it tells the page', async () => {
  const titles: string[] = [];
  const TitleProbe: FC = () => {
    usePageView(() => {
      titles.push(document.title);
    });
    return <Outlet />;
  };
  const titled = defineRoutes({
    '/pages': { layout: TitleProbe, children: { '/about': AboutPage } },
  });
  await render(<Router routes={titled} />);

  await navigation.navigate(href('/pages/about'), { history: 'replace' })
    .finished;

  await vi.waitFor(() => {
    expect(titles).toStrictEqual(['About']);
  });
});

it('tells a component that appears after its page was shown about that page, once', async () => {
  const screen = await render(<Router routes={routes} />);
  await navigation.navigate(href('/pages/later'), { history: 'replace' })
    .finished;
  // 状態の変更で search が動いても、表示されたページの URL は変わらない
  await navigation.navigate(`${href('/pages/later')}?q=shoes`).finished;

  await screen.getByRole('button', { name: 'open' }).click();

  expect(await waitUntilTold('later', 1)).toStrictEqual([
    'replace /pages/later',
  ]);
});

it('tells each page once under Strict Mode', async () => {
  await render(
    <StrictMode>
      <Router routes={routes} />
    </StrictMode>,
  );

  await navigation.navigate(href('/pages'), { history: 'replace' }).finished;
  await navigation.navigate(href('/pages/about')).finished;

  expect(await waitUntilTold('layout', 2)).toStrictEqual([
    'replace /pages',
    'push /pages/about',
  ]);
  expect(told.home).toStrictEqual(['replace /pages']);
});

it('does not tell a component again when an Activity hides and shows it on the same page', async () => {
  const Hideable: FC = () => {
    const [mode, setMode] = useState<'visible' | 'hidden'>('visible');
    return (
      <>
        <button
          onClick={() => {
            setMode('hidden');
          }}
          type="button"
        >
          hide
        </button>
        <button
          onClick={() => {
            setMode('visible');
          }}
          type="button"
        >
          show
        </button>
        <Activity mode={mode}>
          <Reporter name="hideable" />
          <p data-testid="hideable">hideable</p>
        </Activity>
        <Outlet />
      </>
    );
  };
  const hideable = defineRoutes({
    '/pages': {
      layout: Hideable,
      children: { '/': HomePage, '/about': AboutPage },
    },
  });
  const screen = await render(<Router routes={hideable} />);
  await navigation.navigate(href('/pages'), { history: 'replace' }).finished;
  await waitUntilTold('hideable', 1);

  await screen.getByRole('button', { name: 'hide' }).click();
  await expect.element(screen.getByTestId('hideable')).not.toBeVisible();
  await screen.getByRole('button', { name: 'show' }).click();
  await expect.element(screen.getByTestId('hideable')).toBeVisible();
  await navigation.navigate(href('/pages/about')).finished;

  expect(await waitUntilTold('hideable', 2)).toStrictEqual([
    'replace /pages',
    'push /pages/about',
  ]);
});

it('tells the first page the document load showed', async () => {
  const root = defineRoutes({ '/': HomePage });

  await render(<Router routes={root} />);

  // iframe の文書の読み込みの種類はエンジンで違う。種類は traversal.page.test.ts が
  // トップレベルの文書で確かめる
  const urls = (await waitUntilTold('home', 1)).map(
    (show) => show.split(' ')[1],
  );
  const { pathname, search } = new URL(home);
  expect(urls).toStrictEqual([`${pathname}${search}`]);
});

it('throws by name without a router or a framework page around it', async () => {
  await expect(
    renderToReadableStream(<Reporter name="lost" />),
  ).rejects.toThrow(
    'usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it',
  );
});
