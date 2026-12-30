import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { chromium, firefox, webkit } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { preview } from 'vite';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import { siteCharacters } from './site-characters.ts';

const root = path.resolve(import.meta.dirname, '..');
const client = path.join(root, 'dist', 'client');

// CI はエンジンごとにジョブを分けて並べるので、TEST_BROWSER で 1 つに絞れる
const browserTypes = [chromium, firefox, webkit]
  .filter(
    (type) =>
      process.env.TEST_BROWSER === undefined ||
      process.env.TEST_BROWSER === type.name(),
  )
  .map((type) => ({ name: type.name(), type }));

let origin = '';
let files: string[] = [];
let written: string[] = [];

// 主張の対象がビルド成果物そのものなので、テストがビルドを走らせる。残っている
// dist/ を読むだけにすると、ソースを直す前のビルドを確かめてしまう。
// vitest は NODE_ENV=test を置き、子プロセスのビルドもそれを継いで React の
// 開発版を積むので、配るものと同じ本番のビルドにする
beforeAll(async () => {
  execFileSync('pnpm', ['build'], {
    cwd: root,
    stdio: 'pipe',
    env: { ...process.env, NODE_ENV: 'production' },
  });
  files = readdirSync(client, { recursive: true, encoding: 'utf8' })
    // storybook/ は @k8ordo/ui の Storybook のビルドを置いたもので、サイトの
    // ページではない。サイトのヘッダーが無いので、data-scheme も無い
    .filter((file) => !file.startsWith(`storybook${path.sep}`));
  written = files
    .filter((file) => path.basename(file) === 'index.html')
    .map((file) => path.join('/', path.dirname(file)))
    .toSorted();
  const server = await preview({
    root,
    configFile: path.join(root, 'vite.config.ts'),
    logLevel: 'silent',
    // localhost は環境によって ::1 にも向き、preview が待ち受ける番地とブラウザが
    // つなぐ番地が食い違うので、番地で名指す。
    // cors は、公開先の _headers と同じ * を返させる。既定では Vary: Origin も付き、
    // 先読みにだけ Origin を送る WebKit が、先読みしたフォントを使わずに読み直す
    preview: { port: 0, host: '127.0.0.1', cors: true },
  });
  const url = server.resolvedUrls?.local.at(0);
  if (url === undefined) throw new Error('vite preview is not listening');
  origin = url.slice(0, -1);
  // 後始末は afterAll に置かない。ビルドが失敗したときにも走り、まだ無いサーバーを
  // 閉じようとして、ビルドのエラーの後ろに別のエラーを重ねる
  return async () => {
    await server.close();
  };
}, 300_000);

// 読み込みが終わった時点では、食い違いが報告されているとは限らない。どのページの
// 本文も Suspense の境界の中にあり、React は境界の hydrate を後に回して、終わった
// ことをどこにも知らせない。食い違いが報告されるのは、その境界を hydrate したとき。
// システムの配色が dark に変わると、ルートレイアウトの ColorSchemeProvider の
// context が変わり、React はその更新を commit する前に、下にある境界をすべて
// hydrate する。ヘッダーの配色の切り替えの data-scheme はその commit が書くので、
// dark になったときには、どの境界の食い違いも報告されている。<html> には配色の
// 固定しか書かれず、システムの配色が変わっても何も変わらないので、こちらを読む。
// 読み込んだ時点の値は何も示さないので、light であることから確かめる
const hydrated = async (page: Page): Promise<void> => {
  await page.locator('[data-scheme="light"]').waitFor({ state: 'attached' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.locator('[data-scheme="dark"]').waitFor({ state: 'attached' });
};

// コアの数には合わせない。エンジンはページごとにプロセスを立てるので、同時に開く
// ページが 4 を超えても速くならず、10 コアで 10 ページにすると遅くなる
const AT_ONCE = 4;

type Opened = {
  readonly status: number | undefined;
  readonly problems: readonly string[];
};

const failed = (
  opened: Readonly<Record<string, Opened>>,
): Record<string, Opened> =>
  Object.fromEntries(
    Object.entries(opened).filter(
      ([, { status, problems }]) => status !== 200 || problems.length > 0,
    ),
  );

describe.each(browserTypes)('the built site in $name', ({ type }) => {
  let browser: Browser;
  let context: BrowserContext;

  beforeAll(async () => {
    browser = await type.launch();
    context = await browser.newContext();
    return async () => {
      await browser.close();
    };
  });

  const openIn = async (page: Page, pathname: string): Promise<Opened> => {
    const url = `${origin}${pathname}`;
    const problems: string[] = [];
    // タブは前のページから使い回されていることがある
    page.removeAllListeners('pageerror');
    page.removeAllListeners('console');
    page.on('pageerror', (error) => {
      problems.push(`thrown: ${error.message}`);
    });
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      // 404.html は 404 で届き、ブラウザは文書そのものの失敗として書き出す。
      // 文書が何で答えたかは status で見る
      if (
        message.location().url === url &&
        message.text().startsWith('Failed to load resource')
      ) {
        return;
      }
      problems.push(`console.error: ${message.text()}`);
    });
    const response = await page.goto(url);
    try {
      await hydrated(page);
    } catch (error) {
      throw new Error(
        `${pathname} did not turn its scheme switcher from light to dark with the system, having reported ${JSON.stringify(problems)}`,
        { cause: error },
      );
    }
    // hydrated が dark にした配色を、このページのうちに light へ戻す。次のページを
    // 開くときに戻すと、そこで出たエラーが次のページのものになる
    await page.emulateMedia({ colorScheme: 'light' });
    await page.locator('[data-scheme="light"]').waitFor({ state: 'attached' });
    return { status: response?.status(), problems };
  };

  const open = async (pathname: string): Promise<Opened> => {
    const page = await context.newPage();
    const opened = await openIn(page, pathname);
    await page.close();
    return opened;
  };

  const openEach = async (
    pathnames: readonly string[],
  ): Promise<Record<string, Opened>> => {
    const opened: Array<[string, Opened]> = [];
    const rest = pathnames.values();
    await Promise.all(
      Array.from({ length: AT_ONCE }, async () => {
        // Firefox はタブごとにプロセスを立てるので、URL ごとに開き直さず使い回す。
        // goto はタブを使い回しても文書を読み込み直す
        const page = await context.newPage();
        for (const pathname of rest) {
          opened.push([pathname, await openIn(page, pathname)]);
        }
        await page.close();
      }),
    );
    return Object.fromEntries(opened);
  };

  const fontsRead = async (pathname: string): Promise<string[]> => {
    // 一度読んだフォントをブラウザが使い回すと要求が出ないので、ほかのテストと
    // 分けて、何も読んでいない状態から開く
    const fresh = await browser.newContext();
    const page = await fresh.newPage();
    const read: string[] = [];
    page.on('request', (request) => {
      const name = /([^/]+)-[\w-]{8}\.woff2$/.exec(request.url())?.at(1);
      if (name !== undefined) read.push(name);
    });
    await page.goto(`${origin}${pathname}`);
    await hydrated(page);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await fresh.close();
    return read.toSorted();
  };

  it('hydrates every page the build wrote without an error', async () => {
    expect(failed(await openEach(written))).toStrictEqual({});
  }, 600_000);

  it('hydrates 404.html without an error, at a URL the build wrote nothing for', async () => {
    expect(await open('/en/nothing-here')).toStrictEqual({
      status: 404,
      problems: [],
    });
  }, 60_000);

  // 全ページではなくロケールの直下（ホームと各パッケージの入口）だけを開く。
  // ヘッダーがページごとに違うのは、ロケールと、今いるパッケージの名前が太く
  // なることだけだから。16px 刻みなのは、rem で書いた切り替えの幅がどれも
  // 16px の倍数で、切り替えの直後の幅を必ず踏むため
  it('lets no page at the top of a locale scroll sideways, from 320px to 1280px wide', async () => {
    const tops = written.filter((pathname) =>
      /^\/[^/]+(\/[^/]+)?$/.test(pathname),
    );
    const measured: Array<{
      pathname: string;
      width: number;
      overflow: number;
    }> = [];
    const rest = tops.values();
    await Promise.all(
      Array.from({ length: AT_ONCE }, async () => {
        for (const pathname of rest) {
          const page = await context.newPage();
          await page.goto(`${origin}${pathname}`);
          await hydrated(page);
          for (let width = 320; width <= 1280; width += 16) {
            await page.setViewportSize({ width, height: 800 });
            const overflow = await page.evaluate(async () => {
              await document.fonts.ready;
              const { scrollWidth, clientWidth } = document.documentElement;
              return scrollWidth - clientWidth;
            });
            measured.push({ pathname, width, overflow });
          }
          await page.close();
        }
      }),
    );
    expect(
      measured
        .filter(({ overflow }) => overflow > 0)
        .map(
          ({ pathname, width, overflow }) =>
            `${pathname} at ${width}px by ${overflow}px`,
        ),
    ).toStrictEqual([]);
  }, 300_000);

  it.each([
    [
      '/ja/state',
      [
        'jetbrains-mono-400-700-0',
        'm-plus-2-700-0',
        'm-plus-2-700-1',
        'noto-sans-jp-400-700-0',
        'noto-sans-jp-400-700-1',
      ],
    ],
    [
      '/en/state',
      ['jetbrains-mono-400-700-0', 'm-plus-2-700-0', 'noto-sans-jp-400-700-0'],
    ],
  ])(
    'reads each font %s needs once, and no other',
    async (pathname, fonts) => {
      expect(await fontsRead(pathname)).toStrictEqual(fonts);
    },
    60_000,
  );
});

// 切り出す字は、サイトのソースとパッケージの docs から集める。部品のソースのような
// 集めない場所に書いた字がページに出ると、その字だけが OS の書体になる
describe('the fonts of the built site', () => {
  const missingFrom = (cut: ReadonlySet<string>, file: string): string =>
    [...new Set(readFileSync(path.join(client, file), 'utf8'))]
      .filter((character) => character > '~' && !cut.has(character))
      .join('');

  it('hold every character its pages, scripts and styles can show', async () => {
    const cut = await siteCharacters();
    expect(
      files
        .filter((file) => /\.(?:html|js|css)$/.test(file))
        .map((file) => ({ file, missing: missingFrom(cut, file) }))
        .filter(({ missing }) => missing !== ''),
    ).toStrictEqual([]);
  });
});

describe('the @k8ordo/ui Storybook under /storybook/', () => {
  it.each([
    ['index.json', 'entries'],
    ['manifests/components.json', 'components'],
  ])('serves %s, listing its %s', async (file, key) => {
    const response = await fetch(`${origin}/storybook/${file}`);
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, object>;
    expect(Object.keys(body[key])).not.toHaveLength(0);
  });

  // 部品のページの story は手で書いた文字列で、story の名前が変わると行き先を
  // 失う。Storybook は無い story にも 200 で答えるので、ビルドの索引と突き合わせる
  it('has every story the pages link to', () => {
    const { entries } = JSON.parse(
      readFileSync(path.join(client, 'storybook', 'index.json'), 'utf8'),
    ) as { entries: Record<string, object> };
    const linked = files
      .filter((file) => path.basename(file) === 'index.html')
      .flatMap((file) => {
        const links = readFileSync(path.join(client, file), 'utf8').matchAll(
          /storybook\/\?path=\/story\/([\w-]+)/g,
        );
        return [...new Set(Array.from(links, ([, story]) => story))].map(
          (story) => ({ file, story }),
        );
      });
    // リンクの書き方が変わって 1 つも拾えないときに、通ってしまわないように
    expect(linked).not.toHaveLength(0);
    expect(
      linked.filter(({ story }) => !Object.hasOwn(entries, story)),
    ).toStrictEqual([]);
  });
});
