import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import { browserTypes, buildFixture, serveBuilt } from '../../fixtures/build';
import type { BuiltFixture, ServedBuild } from '../../fixtures/build';

/** The fixture's two pages and its not-found. */
const PAGES = ['a', 'b', 'n'] as const;

type PageName = (typeof PAGES)[number];

/**
 * What only one page's own files carry: its server component's CSS Module,
 * its client component's stylesheet, and its client component's text.
 */
const marksOf = (page: PageName): readonly string[] => [
  `mark-${page}-server`,
  `mark-${page}-client`,
  `MARK_${page.toUpperCase()}_CLIENT`,
];

// client コンポーネントの JS が hydrate や遷移より遅れて届く間に、表示が
// 欠けないかを見る。遅らせる長さは、欠けたときに見逃さない程度にとる
const SLOW = 400;

let built: BuiltFixture | undefined;
let served: ServedBuild | undefined;
let browser: Browser;
let origin = '';
/** Per built asset, by the path the HTML names it with, the pages it is of. */
const pagesOf = new Map<string, readonly PageName[]>();
/** Per built script, by the path the HTML names it with, its text. */
const scripts = new Map<string, string>();
/** Per built stylesheet, whose it is: a server component's or a client one's. */
const sideOf = new Map<string, 'server' | 'client'>();

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

// どのページがどのファイルを読むかは、組み上がったアプリにしか現れない
beforeAll(async () => {
  const { out } = (built = await buildFixture('chunks'));
  const assets = path.join(out, 'client', 'assets');
  for (const file of await readdir(assets)) {
    const text = await readFile(path.join(assets, file), 'utf8');
    if (file.endsWith('.js')) scripts.set(`/assets/${file}`, text);
    pagesOf.set(
      `/assets/${file}`,
      PAGES.filter((page) => marksOf(page).some((mark) => text.includes(mark))),
    );
    for (const side of ['server', 'client'] as const) {
      const marked = PAGES.some((page) =>
        text.includes(`mark-${page}-${side}`),
      );
      if (file.endsWith('.css') && marked) {
        sideOf.set(`/assets/${file}`, side);
      }
    }
  }

  // ページの client コンポーネントの JS だけを遅らせる。/elsewhere には、
  // 404.html と同じく、別の pathname で描いた HTML を返す
  served = await serveBuilt(built, {
    hold: (url) =>
      url.pathname.endsWith('.js') &&
      (pagesOf.get(url.pathname) ?? []).length > 0
        ? wait(SLOW)
        : undefined,
    rewrite: (url) =>
      url.pathname === '/elsewhere' ? new URL('/nowhere', url) : url,
  });
  ({ origin } = served);
}, 120_000);

afterAll(async () => {
  served?.close();
  await built?.dispose();
});

/** The pages whose files these assets are, in the fixture's order. */
const pagesIn = (assets: Iterable<string>): PageName[] => {
  const found = new Set(
    [...assets].flatMap((asset) => pagesOf.get(asset) ?? []),
  );
  return PAGES.filter((page) => found.has(page));
};

/** What a page's HTML has the browser load: stylesheets, preloads, scripts. */
const assetsOfHtml = async (pathname: string): Promise<string[]> => {
  if (built === undefined) throw new Error('the fixture was not built');
  const html = await (
    await built.handler(new Request(`https://k8ordo.test${pathname}`))
  ).text();
  return [
    ...html.matchAll(/<(?:link|script)\b[^>]*\b(?:href|src)="([^"]+)"/gu),
  ].map(([, asset]) => asset ?? '');
};

describe('the HTML of each page', () => {
  it.each([
    ['/a', ['a']],
    ['/b', ['b']],
    ['/nowhere', ['n']],
  ])(
    'has %s load its own client components and stylesheets, and no other page’s',
    async (pathname, pages) => {
      expect(pagesIn(await assetsOfHtml(pathname))).toStrictEqual(pages);
    },
  );
});

/** The built scripts holding `text`, by the path the HTML names each with. */
const holding = (text: string): string[] =>
  [...scripts].flatMap(([asset, script]) =>
    script.includes(text) ? [asset] : [],
  );

/**
 * Has the host answer 404 for `asset` until the page has asked for
 * `documents` documents — a deploy the HTML in hand predates — and returns
 * the pathnames of the documents asked for.
 */
const goneUntil = async (
  page: Page,
  asset: string | undefined,
  documents: number,
): Promise<string[]> => {
  if (asset === undefined) throw new Error('no built script to take away');
  const asked: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) {
      asked.push(new URL(request.url()).pathname);
    }
  });
  await page.route(`**${asset}`, (route) =>
    asked.length < documents
      ? route.fulfill({ status: 404 })
      : route.continue(),
  );
  return asked;
};

/** Every asset the page asks for from now on, by its path. */
const requested = (page: Page): Set<string> => {
  const assets = new Set<string>();
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith('/assets/')) assets.add(pathname);
  });
  return assets;
};

type Shown = { readonly body: string; readonly title: string };

/**
 * What the page shows each time the document changes, from before its HTML
 * is parsed, collected in `window.shown`.
 */
const recordShown = (): void => {
  const shown: Shown[] = [];
  Object.assign(window, { shown });
  new MutationObserver(() => {
    shown.push({
      body: (document.body as HTMLElement | null)?.textContent ?? '',
      title: document.title,
    });
  }).observe(document, { subtree: true, childList: true, characterData: true });
};

const shownOn = (page: Page): Promise<Shown[]> =>
  page.evaluate(() => (window as unknown as { shown: Shown[] }).shown);

/** Whether `holds` stayed true from the first time it held to the end. */
const stayed = (
  shown: readonly Shown[],
  holds: (each: Shown) => boolean,
): boolean => {
  const first = shown.findIndex(holds);
  return first !== -1 && shown.slice(first).every(holds);
};

const open = async (pathname: string): Promise<Page> => {
  const page = await browser.newPage();
  await page.addInitScript(recordShown);
  await page.goto(`${origin}${pathname}`);
  await page.getByText('hydrated').waitFor();
  // 文書が読み直されると、この印は消える
  await page.evaluate(() => {
    Object.assign(window, { opened: true });
  });
  return page;
};

const reloaded = async (page: Page): Promise<boolean> =>
  !(await page.evaluate(() => 'opened' in window));

// 遅らせた部品が届き、描き直しが済むまで待つ
const settled = (page: Page): Promise<void> =>
  page.waitForLoadState('networkidle');

/** Whose each stylesheet in `<head>` is, in the order they come. */
const sidesInHead = async (page: Page): Promise<string[]> =>
  (
    await page.evaluate(() =>
      [
        ...document.head.querySelectorAll<HTMLLinkElement>(
          'link[rel="stylesheet"]',
        ),
      ].map((link) => new URL(link.href).pathname),
    )
  ).flatMap((asset) => sideOf.get(asset) ?? []);

describe.each(browserTypes)('pages loading their own, in $name', ({ type }) => {
  beforeAll(async () => {
    browser = await type.launch();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('loads no other page’s client components or stylesheets', async () => {
    const page = await browser.newPage();
    const assets = requested(page);

    await page.goto(`${origin}/a`);
    await page.getByText('hydrated').waitFor();
    await settled(page);

    expect(pagesIn(assets)).toStrictEqual(['a']);
    await page.close();
  }, 30_000);

  it('keeps the body and the title on screen while the page hydrates', async () => {
    const page = await open('/a');
    await settled(page);

    const shown = await shownOn(page);
    expect(stayed(shown, ({ body }) => body.includes('body a'))).toBe(true);
    expect(stayed(shown, ({ title }) => title === 'page a')).toBe(true);
    await page.close();
  }, 30_000);

  it('keeps the body and the title on screen while HTML rendered for another pathname is rendered again where the browser is', async () => {
    const page = await open('/elsewhere');
    await settled(page);

    const shown = await shownOn(page);
    expect(stayed(shown, ({ body }) => body.includes('body n'))).toBe(true);
    expect(stayed(shown, ({ title }) => title === 'page n')).toBe(true);
    await page.close();
  }, 30_000);

  it('keeps the page on screen until the next one’s client components have loaded, showing no fallback', async () => {
    const page = await open('/a');
    await settled(page);
    const before = (await shownOn(page)).length;

    await page.getByRole('link', { name: 'to b' }).click();
    await page.getByText('MARK_B_CLIENT').waitFor();
    await settled(page);

    const shown = (await shownOn(page)).slice(before);
    expect(shown.every(({ body }) => /body [ab]/u.test(body))).toBe(true);
    expect(shown.some(({ body }) => body.includes('loading b'))).toBe(false);
    expect(await reloaded(page)).toBe(false);
    await page.close();
  }, 30_000);

  it('loads the next page’s client components and stylesheets on a client navigation, and no other page’s', async () => {
    const page = await open('/a');
    await settled(page);
    const assets = requested(page);

    await page.getByRole('link', { name: 'to b' }).click();
    await page.getByText('MARK_B_CLIENT').waitFor();
    await settled(page);

    expect(pagesIn(assets)).toStrictEqual(['b']);
    expect(await reloaded(page)).toBe(false);
    const mark = (selector: string): Promise<string> =>
      page
        .locator(selector)
        .evaluate((element) =>
          getComputedStyle(element).getPropertyValue('--mark').trim(),
        );
    expect(await mark('h1')).toBe('mark-b-server');
    expect(await mark('[data-mark-b]')).toBe('mark-b-client');
    await page.close();
  }, 30_000);

  // React は Server Component の CSS を同じ組の最後の後ろに、Vite は遷移で
  // 初めて読む client コンポーネントの CSS を head の末尾に足す
  it('keeps every Server Component’s stylesheet before every client component’s, opened as a document and after a client navigation', async () => {
    const page = await open('/a');
    await settled(page);
    const opened = await sidesInHead(page);

    await page.getByRole('link', { name: 'to b' }).click();
    await page.getByText('MARK_B_CLIENT').waitFor();
    await settled(page);

    expect({ opened, navigated: await sidesInHead(page) }).toStrictEqual({
      opened: ['server', 'client'],
      navigated: ['server', 'server', 'client', 'client'],
    });
    expect(await reloaded(page)).toBe(false);
    await page.close();
  }, 30_000);

  it('loads the next page’s client components as soon as its link is pointed at', async () => {
    const page = await open('/a');
    await settled(page);
    const loaded = page.waitForEvent(
      'requestfinished',
      (request) => pagesIn([new URL(request.url()).pathname]).join(',') === 'b',
    );

    await page.getByRole('link', { name: 'to b' }).hover();

    await loaded;
    expect(new URL(page.url()).pathname).toBe('/a');
    await page.close();
  }, 30_000);

  it.each([
    ['the page’s', 'MARK_A_CLIENT'],
    ['the layout’s', 'only the browser runs the client'],
  ])(
    'loads the document again when a client component of %s is gone, as HTML from before a deploy names it',
    async (_, text) => {
      const page = await browser.newPage();
      const asked = await goneUntil(page, holding(text)[0], 2);

      await page.goto(`${origin}/a`);
      await page.getByText('hydrated').waitFor();
      await settled(page);

      expect(asked).toStrictEqual(['/a', '/a']);
      expect(await page.locator('main').textContent()).toContain('body a');
      await page.close();
    },
    30_000,
  );

  it('asks for the document again only once when the client component stays gone', async () => {
    const page = await browser.newPage();
    const asked = await goneUntil(
      page,
      holding('MARK_A_CLIENT')[0],
      Number.POSITIVE_INFINITY,
    );
    const again = page.waitForRequest(
      (request) => request.isNavigationRequest() && asked.length > 1,
    );

    await page.goto(`${origin}/a`);
    await again;
    await settled(page);
    await wait(SLOW);

    expect(asked).toStrictEqual(['/a', '/a']);
    await page.close();
  }, 30_000);

  it('loads the next page as a document when its client component is gone', async () => {
    const page = await open('/a');
    await settled(page);
    const asked = await goneUntil(page, holding('MARK_B_CLIENT')[0], 1);

    await page.getByRole('link', { name: 'to b' }).click();
    await page.getByText('MARK_B_CLIENT').waitFor();
    await page.getByText('hydrated').waitFor();

    expect(asked).toStrictEqual(['/b']);
    expect(await reloaded(page)).toBe(true);
    await page.close();
  }, 30_000);
});

describe('the chunks every page loads', () => {
  // 枠の client コンポーネント（layout が描く）の文字
  const frameFile = (): string | undefined =>
    holding('only the browser runs the client')[0];

  it('holds what a layout’s client components share with a page in the file of those components', () => {
    expect(holding('only the browser runs the client')).toHaveLength(1);
    expect(holding('MARK_SHARED')).toStrictEqual([frameFile()]);
  });

  // export を並べるモジュールを通ると、生の import の閉包は枠からページの
  // 部品にまで届く。枠に入るのは、枠が使うものだけ
  it('leaves in a page’s own file what it takes from a module that lists exports for the frame too', () => {
    const page = holding('MARK_KIT_PAGE');

    expect(holding('MARK_KIT_FRAME')).toStrictEqual([frameFile()]);
    expect(page).toHaveLength(1);
    expect(page).not.toContain(frameFile());
    expect(pagesIn(page)).toStrictEqual(['a']);
  });
});
