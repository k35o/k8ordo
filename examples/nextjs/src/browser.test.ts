import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { request } from 'node:http';
import { createServer } from 'node:https';
import type { Server } from 'node:https';
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

import { getCertificate } from '@vitejs/plugin-basic-ssl';
import { chromium, firefox, webkit } from 'playwright';
import type {
  Browser,
  BrowserContext,
  BrowserContextOptions,
  Page,
} from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import { densityState } from './state';

const root = path.resolve(import.meta.dirname, '..');

const browserTypes = [chromium, firefox, webkit]
  .filter(
    (type) =>
      process.env.TEST_BROWSER === undefined ||
      process.env.TEST_BROWSER === type.name(),
  )
  .map((type) => ({ name: type.name(), type }));

const startNext = (): Promise<{ next: ChildProcess; port: number }> =>
  new Promise((resolve, reject) => {
    const bin = createRequire(import.meta.url).resolve('next/dist/bin/next');
    const next = spawn(
      process.execPath,
      [bin, 'start', '--port', '0', '--hostname', '127.0.0.1'],
      {
        cwd: root,
        env: { ...process.env, NODE_ENV: 'production' },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let output = '';
    const read = (chunk: Buffer): void => {
      output += String(chunk);
      const port = /Local:\s+http:\/\/[^:\s]+:(\d+)/.exec(output)?.[1];
      if (port !== undefined) resolve({ next, port: Number(port) });
    };
    next.stdout.on('data', read);
    next.stderr.on('data', read);
    next.on('exit', (code) => {
      reject(new Error(`next start exited with ${String(code)}: ${output}`));
    });
  });

// Cookie Store API が書く Cookie には必ず Secure が付き、WebKit は http の
// localhost でもそれを捨てる。`next start` は HTTPS を話さないので、前に置く
const startHttps = async (port: number): Promise<Server> => {
  const pem = await getCertificate(
    path.join(root, 'node_modules', '.cache', 'basic-ssl'),
  );
  const server = createServer({ key: pem, cert: pem }, (incoming, outgoing) => {
    const upstream = request(
      {
        host: '127.0.0.1',
        port,
        method: incoming.method,
        path: incoming.url,
        headers: incoming.headers,
      },
      (response) => {
        outgoing.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(outgoing);
      },
    );
    incoming.pipe(upstream);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  return server;
};

let next: ChildProcess;
let https: Server;
let origin: string;

beforeAll(async () => {
  const started = await startNext();
  next = started.next;
  https = await startHttps(started.port);
  origin = `https://127.0.0.1:${String((https.address() as AddressInfo).port)}`;
});

afterAll(async () => {
  await new Promise((resolve) => {
    https.close(resolve);
  });
  next.kill();
});

// ColorSchemeProvider の scheme は hydrate を終えるとシステムの配色に従い、
// ヘッダーの切り替えのボタンの文言がそれに合わせて変わる。<html> には配色の
// 固定しか書かれず、システムの配色では変わらないので、ボタンを読む。配色を
// dark にして戻すと、ページが hydrate を終えたことが分かる
const hydrated = async (page: Page): Promise<void> => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page
    .getByRole('button', { name: /^(ライトにする|Go light)$/ })
    .waitFor({ timeout: 10_000 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page
    .getByRole('button', { name: /^(ダークにする|Go dark)$/ })
    .waitFor({ timeout: 10_000 });
};

const errorsOf = (page: Page): string[] => {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
};

describe.each(browserTypes)('the Next.js application in $name', ({ type }) => {
  let browser: Browser;

  const newContext = (
    options: BrowserContextOptions = {},
  ): Promise<BrowserContext> =>
    browser.newContext({
      ignoreHTTPSErrors: true,
      colorScheme: 'light',
      ...options,
    });

  beforeAll(async () => {
    browser = await type.launch();
    // Firefox はウィンドウ無しで起動し、立ち上げの残りと最初のページの読み込みを
    // 最初に開くページが払う。それがどれかのテストの持ち時間に入らないよう、ここで払う
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja`);
    await context.close();
  });

  afterAll(async () => {
    await browser.close();
  });

  it.each(
    ['ja', 'en'].flatMap((locale) =>
      ['', '/news', '/preferences', '/products', '/contact', '/effects'].map(
        (pathname) => `/${locale}${pathname}`,
      ),
    ),
  )('hydrates %s without an error', async (pathname) => {
    const context = await newContext();
    const page = await context.newPage();
    const errors = errorsOf(page);
    await page.goto(`${origin}${pathname}`);
    await hydrated(page);
    expect(errors).toStrictEqual([]);
    await context.close();
  });

  it.each([
    {
      locale: 'ja',
      title: 'ホーム｜k8ordo × Next.js',
      status: '成功',
      nav: 'お問い合わせ',
      other: 'English',
    },
    {
      locale: 'en',
      title: 'Home | k8ordo × Next.js',
      status: 'Success',
      nav: 'Contact',
      other: '日本語',
    },
  ])(
    'renders /$locale statically in its locale — Server Components, ui’s built-in text, a client component, the title — before JavaScript runs',
    async ({ locale, title, status, nav, other }) => {
      const context = await newContext({ javaScriptEnabled: false });
      const response = await context.request.get(`${origin}/${locale}`);
      expect(response.headers()['x-nextjs-prerender']).toBeDefined();
      const page = await context.newPage();
      await page.goto(`${origin}/${locale}`);
      expect(await page.locator('html').getAttribute('lang')).toBe(locale);
      expect(await page.title()).toBe(title);
      await page.getByRole('heading', { name: 'k8ordo × Next.js' }).waitFor();
      expect(await page.getByRole('status').textContent()).toContain(status);
      await page.getByRole('link', { name: nav }).waitFor();
      await page.getByRole('link', { name: other }).waitFor();
      await context.close();
    },
  );

  it.each([
    {
      locale: 'ja',
      title: 'お知らせ｜k8ordo × Next.js',
      heading: 'お知らせ',
      count: '2件のお知らせ',
    },
    {
      locale: 'en',
      title: 'News | k8ordo × Next.js',
      heading: 'News',
      count: '2 items',
    },
  ])(
    'renders text after an await in an async Server Component, and its generateMetadata, in /$locale',
    async ({ locale, title, heading, count }) => {
      const context = await newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(`${origin}/${locale}/news`);
      expect(await page.title()).toBe(title);
      await page.getByRole('heading', { name: heading }).waitFor();
      expect(await page.getByTestId('news-count').textContent()).toBe(count);
      await context.close();
    },
  );

  it('switches locale through next/link without loading the document again, with nothing left in the old locale', async () => {
    const context = await newContext();
    const page = await context.newPage();
    const errors = errorsOf(page);
    await page.goto(`${origin}/en/contact`);
    await hydrated(page);
    await page.evaluate(() => {
      Object.assign(window, { stayed: true });
    });

    await page.getByRole('link', { name: '日本語' }).click();

    await page.waitForURL(`${origin}/ja/contact`);
    await page.getByRole('heading', { name: 'お問い合わせ' }).waitFor();
    expect(await page.evaluate(() => 'stayed' in window)).toBe(true);
    expect(await page.locator('html').getAttribute('lang')).toBe('ja');
    expect(await page.locator('label').allTextContents()).toStrictEqual([
      '名前必須',
      'メールアドレス必須',
      '本文必須',
    ]);
    await page.getByRole('link', { name: 'English' }).waitFor();
    await page.getByRole('button', { name: '送る' }).click();
    await expect
      .poll(() => page.getByText('名前を入力してください').count())
      .toBe(1);
    expect(
      await page.getByText('入力してください', { exact: true }).count(),
    ).toBe(1);
    expect(await page.getByText(/Enter|Fill in|Required/u).count()).toBe(0);
    expect(errors).toStrictEqual([]);
    await context.close();
  });

  it('names the toast region in the locale switched to, after a soft navigation', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/en`);
    await hydrated(page);
    await page.getByRole('link', { name: '日本語' }).click();
    await page.waitForURL(`${origin}/ja`);
    await page.getByRole('button', { name: '通知を出す' }).click();
    expect(
      await page.getByRole('region', { name: '通知' }).textContent(),
    ).toContain('保存しました');
    await context.close();
  });

  it.each([
    { locale: 'ja', name: '名前を入力してください', body: '入力してください' },
    { locale: 'en', name: 'Enter your name', body: 'Fill in this field.' },
  ])(
    'refuses a form in a Server Action in /$locale’s words, the locale bound to the action',
    async ({ locale, name, body }) => {
      const context = await newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(`${origin}/${locale}/contact`);
      // ブラウザの制約の検査を外し、空のまま Server Action に送る
      await page.locator('form').evaluate((form: HTMLFormElement) => {
        form.noValidate = true;
      });
      await page.locator('button[type="submit"]').click();
      await expect.poll(() => page.getByText(name).count()).toBe(1);
      expect(await page.getByText(body, { exact: true }).count()).toBe(1);
      expect(await page.locator('html').getAttribute('lang')).toBe(locale);
      await context.close();
    },
  );

  it('sends / to the locale Accept-Language asks for, and answers a locale outside the set with 404', async () => {
    const context = await newContext();
    const redirect = await context.request.get(`${origin}/`, {
      headers: { 'accept-language': 'en-US,ja;q=0.5' },
      maxRedirects: 0,
    });
    expect(redirect.status()).toBe(307);
    expect(redirect.headers()).toMatchObject({
      location: expect.stringMatching(/\/en$/u),
    });
    const unknown = await context.request.get(`${origin}/fr/contact`);
    expect(unknown.status()).toBe(404);
    await context.close();
  });

  it('opens a toast under ToastProvider, its region named in the locale the browser defined', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja`);
    await hydrated(page);
    await page.getByRole('button', { name: '通知を出す' }).click();
    expect(
      await page.getByRole('region', { name: '通知' }).textContent(),
    ).toContain('保存しました');
    await context.close();
  });

  it('pins dark on <html> from the inline script, before the application’s scripts load', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja`);
    await hydrated(page);
    await page.getByRole('button', { name: 'ダークにする' }).click();
    await page.getByRole('button', { name: 'ライトにする' }).waitFor();
    await context.route('**/_next/static/**/*.js', (route) => route.abort());
    await page.reload();
    expect(await page.locator('html').getAttribute('data-color-scheme')).toBe(
      'dark',
    );
    await context.close();
  });

  it('keeps the colour scheme a visitor chose across a reload', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja`);
    await hydrated(page);
    await page.getByRole('button', { name: 'ダークにする' }).click();
    await page.getByRole('button', { name: 'ライトにする' }).waitFor();
    await page.reload();
    await page.getByRole('button', { name: 'ライトにする' }).waitFor();
    expect(await page.locator('html').getAttribute('data-color-scheme')).toBe(
      'dark',
    );
    await context.close();
  });

  it('keeps a local state across a reload', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja/preferences`);
    await hydrated(page);
    const visits = page.getByTestId('visits');
    await page.getByRole('button', { name: '数える' }).click();
    await page.getByRole('button', { name: '数える' }).click();
    await expect.poll(() => visits.textContent()).toBe('2回数えました');
    await page.reload();
    await expect.poll(() => visits.textContent()).toBe('2回数えました');
    await context.close();
  });

  it('renders on the server the cookie state the browser wrote', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja/preferences`);
    await hydrated(page);
    await page.getByRole('button', { name: '表示の密度を切り替える' }).click();
    await page.getByTestId('density').getByText('詰めて表示').waitFor();
    await expect
      .poll(async () => (await context.cookies()).map((cookie) => cookie.name))
      .toContain(densityState.cookieName);

    const html = await (
      await context.request.get(`${origin}/ja/preferences`)
    ).text();
    expect(/<p data-testid="density">([^<]*)<\/p>/.exec(html)?.[1]).toBe(
      '詰めて表示',
    );
    await context.close();
  });

  it('writes the cookie state from a Server Action a form posts without JavaScript', async () => {
    const context = await newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${origin}/ja/preferences`);
    const density = page.getByTestId('density');
    expect(await density.textContent()).toBe('ゆったり表示');
    await page
      .getByRole('button', { name: 'サーバーで詰めて表示にする' })
      .click();
    await expect.poll(() => density.textContent()).toBe('詰めて表示');
    await context.close();
  });

  it('reads the page state from the search on the server, and a GET form writes it without JavaScript', async () => {
    const context = await newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${origin}/ja/products?q=lamp`);
    expect(await page.getByTestId('searching').textContent()).toBe(
      '「lamp」で絞り込み中',
    );
    expect(
      await page
        .getByTestId('products')
        .getByRole('listitem')
        .allTextContents(),
    ).toStrictEqual(['desk lamp', 'floor lamp']);
    // 欄は prepareForm に渡した search の値から始まる
    expect(
      await page.getByRole('textbox', { name: 'キーワード' }).inputValue(),
    ).toBe('lamp');

    await page.getByRole('textbox', { name: 'キーワード' }).fill('');
    await page.getByText('在庫ありだけ').click();
    await page.getByRole('button', { name: '絞り込む' }).click();
    await page.waitForURL(/inStock=true/);
    expect(
      await page
        .getByTestId('products')
        .getByRole('listitem')
        .allTextContents(),
    ).toStrictEqual(['desk lamp', 'chair']);
    await context.close();
  });

  it('follows a Link to the page state’s canonical href without loading the document again', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja/products`);
    await hydrated(page);
    await page.evaluate(() => {
      Object.assign(window, { stayed: true });
    });
    // 送っていない入力も、新しい search の値に戻る
    await page.getByRole('textbox', { name: 'キーワード' }).fill('chair');

    await page.getByRole('link', { name: '在庫ありを見る' }).click();

    await page.waitForURL(`${origin}/ja/products?inStock=true`);
    await expect
      .poll(() =>
        page.getByTestId('products').getByRole('listitem').allTextContents(),
      )
      .toStrictEqual(['desk lamp', 'chair']);
    expect(
      await page.getByRole('checkbox', { name: '在庫ありだけ' }).isChecked(),
    ).toBe(true);
    expect(
      await page.getByRole('textbox', { name: 'キーワード' }).inputValue(),
    ).toBe('');
    expect(await page.evaluate(() => 'stayed' in window)).toBe(true);
    await context.close();
  });

  it('reads an address the browser lets through by the same rule on the server, when the form posts without JavaScript', async () => {
    const context = await newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${origin}/ja/contact`);
    await page.getByRole('textbox', { name: '名前' }).fill('k8o');
    // ブラウザの type="email" が通す形は、parseForm も同じ規則で受け付ける
    await page.getByRole('textbox', { name: 'メールアドレス' }).fill('k8o@k8o');
    await page.getByRole('textbox', { name: '本文' }).fill('hello');
    await page.getByRole('button', { name: '送る' }).click();
    await expect
      .poll(() => page.getByText('お問い合わせを受け付けました').count())
      .toBe(1);
    await context.close();
  });

  it('checks the form in the browser with the messages prepareForm derived, and accepts it through the Server Action', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja/contact`);
    await hydrated(page);
    const methods: string[] = [];
    page.on('request', (sent) => {
      methods.push(sent.method());
    });
    await page.getByRole('button', { name: '送る' }).click();
    await expect
      .poll(() => page.getByText('名前を入力してください').count())
      .toBe(1);
    expect(methods).not.toContain('POST');

    await page.getByRole('textbox', { name: '名前' }).fill('k8o');
    await page
      .getByRole('textbox', { name: 'メールアドレス' })
      .fill('k8o@example.com');
    await page.getByRole('textbox', { name: '本文' }).fill('hello');
    await page.getByRole('button', { name: '送る' }).click();
    await expect
      .poll(() => page.getByText('お問い合わせを受け付けました').count())
      .toBe(1);
    expect(methods.filter((method) => method === 'POST')).toHaveLength(1);
    await context.close();
  });

  it('writes useOnline’s server value into the HTML before JavaScript runs', async () => {
    const context = await newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${origin}/ja/effects`);
    expect(await page.getByTestId('connection').textContent()).toBe(
      'オンライン',
    );
    await context.close();
  });

  it('follows the browser going offline and back online', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja/effects`);
    await hydrated(page);
    const connection = page.getByTestId('connection');

    await context.setOffline(true);
    await expect.poll(() => connection.textContent()).toBe('オフライン');
    await context.setOffline(false);
    await expect.poll(() => connection.textContent()).toBe('オンライン');
    await context.close();
  });

  it('calls the window’s keydown handler from a Client Component', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/ja/effects`);
    await hydrated(page);

    await page.keyboard.press('k');

    await expect
      .poll(() => page.getByTestId('last-key').textContent())
      .toBe('最後に押したキー：k');
    await context.close();
  });

  it('lets a Server Component import the module that defines a resource', async () => {
    const context = await newContext();
    const html = await (
      await context.request.get(`${origin}/ja/effects`)
    ).text();

    expect(html).toContain(
      '<link rel="preload" href="/api/greeting?name=k8o" as="fetch" crossorigin=""/>',
    );
    await context.close();
  });

  it('leaves a resource to the browser: the server’s HTML holds the fallback, and the browser loads it', async () => {
    const context = await newContext();
    const html = await (
      await context.request.get(`${origin}/ja/effects`)
    ).text();
    expect(/<p data-testid="greeting">([^<]*)<\/p>/.exec(html)?.[1]).toBe(
      '読み込み中',
    );

    const page = await context.newPage();
    const errors = errorsOf(page);
    await page.goto(`${origin}/ja/effects`);
    await hydrated(page);

    await expect
      .poll(() => page.getByTestId('greeting').textContent())
      .toBe('hello, k8o');
    expect(errors).toStrictEqual([]);
    await context.close();
  });
});
