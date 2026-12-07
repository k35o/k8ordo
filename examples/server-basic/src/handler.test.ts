import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { isBuiltin } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { serve } from '@k8ordo/framework/serve';
import type { Server } from '@k8ordo/framework/serve';
import { parseSync } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import { formDataOf } from './form-data';

type Handler = (
  request: Request,
  host?: { readonly waitUntil: (promise: Promise<unknown>) => void },
) => Promise<Response>;

// ページの entries リストだけを切り出す
const entriesOf = (html: string): string =>
  /<ul[^>]*data-testid="entries"[\s\S]*?<\/ul>/u.exec(html)?.[0] ?? '';

// 自前のサーバーから serve を呼ぶアプリは、@k8ordo/framework を本番にも入れる。
// そこにビルドにしか使わない vite や @vitejs/* があるとは限らない。子プロセスで
// それらの解決を拒んだうえで、serve に 1 枚返させる
const WITHOUT_BUILD_TOOLING = `
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier === 'vite' ||
      specifier.startsWith('vite/') ||
      specifier.startsWith('@vitejs/')
    ) {
      throw new Error('the deployed application resolved ' + specifier);
    }
    return nextResolve(specifier, context);
  },
});

const { serve } = await import('@k8ordo/framework/serve');
const server = await serve({ port: 0 });
try {
  const response = await fetch(server.url);
  process.stdout.write(String(response.status) + '\\n' + (await response.text()));
} finally {
  await server.close();
}
`;

const root = path.resolve(import.meta.dirname, '..');

/** ハンドラを成す rsc と ssr の全モジュールが import する指定子 */
const specifiersOfHandler = async (): Promise<ReadonlySet<string>> => {
  const modules = await Promise.all(
    ['rsc', 'ssr'].map(async (environment) => {
      const dir = path.join(root, 'dist', environment);
      const files = await readdir(dir, { recursive: true });
      return Promise.all(
        files
          .filter((file) => file.endsWith('.js'))
          .map(async (file) => {
            const source = await readFile(path.join(dir, file), 'utf8');
            const { module } = parseSync(file, source, {
              sourceType: 'module',
            });
            return module.staticImports
              .map((entry) => entry.moduleRequest.value)
              .concat(
                // 動的 import の範囲は引用符ごとの文字列リテラル
                module.dynamicImports.map((entry) =>
                  source.slice(
                    entry.moduleRequest.start + 1,
                    entry.moduleRequest.end - 1,
                  ),
                ),
              );
          }),
      );
    }),
  );
  return new Set(modules.flat(2));
};
const ORIGIN = 'https://example.test';
let handler: Handler;

// ビルドは global-setup.ts が済ませている。組み上がったハンドラは
// static モードが事前描画で呼ぶのと同じ関数でもある
beforeAll(async () => {
  const entry = pathToFileURL(path.join(root, 'dist', 'rsc', 'index.js')).href;
  ({ default: handler } = (await import(entry)) as { default: Handler });
});

describe('the built request handler', () => {
  it('answers a page with HTML the server rendered', async () => {
    const response = await handler(new Request(`${ORIGIN}/`));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    expect(await response.text()).toContain('rendered on the server');
  });

  it('answers the same page as a payload for a client navigation', async () => {
    const response = await handler(new Request(`${ORIGIN}/products/index.rsc`));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/x-component');
    expect(await response.text()).toContain('first product');
  });

  it('reads the parameter out of the request, with no list of values', async () => {
    const html = await (
      await handler(new Request(`${ORIGIN}/products/2`))
    ).text();
    expect(html).toContain('second product');
    // [id] のスキーマが通した値で、page は number を受け取る
    expect(html).toContain('number:2');
  });

  it('answers a parameter the declaration refuses as a URL it does not have', async () => {
    const response = await handler(new Request(`${ORIGIN}/products/shoes`));
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('not found');
  });

  it('hands a [...path] route.ts every remaining segment as an array, each decoded', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/files/reports/2026%2F11/summary.pdf`),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toStrictEqual({
      name: 'summary.pdf',
      folders: ['reports', '2026/11'],
    });
  });

  it('answers a [...path] directory with no segment left as a URL it does not have', async () => {
    const response = await handler(new Request(`${ORIGIN}/files`));
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('not found');
  });

  it('answers a URL it does not have with the not-found page, under a real 404', async () => {
    const response = await handler(new Request(`${ORIGIN}/nowhere`));
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('not found');
  });

  it('keeps the layout and leaves a page that throws to error.tsx in the browser', async () => {
    const response = await handler(new Request(`${ORIGIN}/broken`));
    const html = await response.text();
    expect(response.status).toBe(200);
    // layout は生き残り、失敗した部分木は Suspense がブラウザに委ねる印になる
    expect(html).toContain('<nav>');
    expect(html).toContain('<!--$!-->');
  });

  it.each([
    ['a page', '/', 200, 'text/html'],
    ['a URL it does not have', '/nowhere', 404, 'text/html'],
    ['a payload', '/products/index.rsc', 200, 'text/x-component'],
  ])(
    'answers HEAD for %s with the status and type a GET gets, and no body',
    async (_what, pathname, status, type) => {
      const response = await handler(
        new Request(`${ORIGIN}${pathname}`, { method: 'HEAD' }),
      );
      expect(response.status).toBe(status);
      expect(response.headers.get('content-type')).toContain(type);
      expect(response.body).toBeNull();
    },
  );

  it.each(['PUT', 'DELETE', 'PATCH', 'OPTIONS'])(
    'answers %s with a 405 naming the methods it takes',
    async (method) => {
      const response = await handler(new Request(`${ORIGIN}/`, { method }));
      expect(response.status).toBe(405);
      expect(response.headers.get('allow')).toBe('GET, HEAD, POST');
    },
  );

  it('answers a redirect.ts with the status and location it declares', async () => {
    const response = await handler(new Request(`${ORIGIN}/old`));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('/products');
  });

  it('answers a redirect.ts at its URL spelled with a trailing slash', async () => {
    // クライアント遷移で /old/ へ行くと、HTML を受け取ったところで /old/ を
    // 文書として読み直す。ここで 404 だと、リダイレクトはどこからも届かない
    const response = await handler(new Request(`${ORIGIN}/old/`));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('/products');
  });

  it('answers a form posted without JavaScript whose action redirected with a 303', async () => {
    // SSR した HTML の hidden input が action を名指す。それをそのまま POST する
    const html = await (await handler(new Request(`${ORIGIN}/`))).text();
    const body = formDataOf(html, 'leave-form');
    expect([...body.keys()].some((key) => key.startsWith('$ACTION'))).toBe(
      true,
    );
    const response = await handler(
      new Request(`${ORIGIN}/`, {
        method: 'POST',
        headers: { origin: ORIGIN },
        body,
      }),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/products');
  });

  it('hands a page the request under a running server', async () => {
    const html = await (
      await handler(
        new Request(`${ORIGIN}/`, {
          headers: { cookie: 'visitor=k8o', 'accept-language': 'ja' },
        }),
      )
    ).text();
    expect(html).toContain('visitor:k8o language:ja');
  });

  it('refuses a Server Action posted from another origin', async () => {
    const body = new FormData();
    body.set('name', 'mallory');
    const response = await handler(
      new Request(`${ORIGIN}/`, {
        method: 'POST',
        headers: { origin: 'https://attacker.test' },
        body,
      }),
    );
    expect(response.status).toBe(403);
  });

  it('re-renders a guestbook form posted without JavaScript with the form’s built-in words for the refusal', async () => {
    // useActionState のフォームも hidden input で action と前回の state を運ぶ。
    // 空の name は定義 (required) が拒み、per-field の文言がページに出る
    const html = await (await handler(new Request(`${ORIGIN}/`))).text();
    const body = formDataOf(html, 'guestbook-form');
    expect([...body.keys()].some((key) => key.startsWith('$ACTION'))).toBe(
      true,
    );
    body.set('name', '');
    const response = await handler(
      new Request(`${ORIGIN}/`, {
        method: 'POST',
        headers: { origin: ORIGIN },
        body,
      }),
    );
    expect(response.status).toBe(200);
    const page = await response.text();
    expect(page).toContain('data-testid="error"');
    expect(page).toContain('Fill in this field.');
    expect(entriesOf(page)).not.toContain('<li>');
  });

  it('signs the guestbook from a form posted without JavaScript and lists the name', async () => {
    const html = await (await handler(new Request(`${ORIGIN}/`))).text();
    const body = formDataOf(html, 'guestbook-form');
    body.set('name', 'k8o');
    const response = await handler(
      new Request(`${ORIGIN}/`, {
        method: 'POST',
        headers: { origin: ORIGIN },
        body,
      }),
    );
    expect(response.status).toBe(200);
    const page = await response.text();
    expect(page).not.toContain('data-testid="error"');
    expect(entriesOf(page)).toContain('<li>k8o</li>');
  });

  it('answers a guestbook signed without JavaScript with the cookie the action set', async () => {
    const html = await (await handler(new Request(`${ORIGIN}/`))).text();
    const body = formDataOf(html, 'guestbook-form');
    body.set('name', 'k8o');
    const response = await handler(
      new Request(`${ORIGIN}/`, {
        method: 'POST',
        headers: { origin: ORIGIN },
        body,
      }),
    );
    expect(response.headers.getSetCookie()).toStrictEqual([
      'visitor=k8o; Path=/; HttpOnly; Secure; SameSite=Lax',
    ]);
  });
});

describe('a cookie state a Server Action writes', () => {
  it('is rendered in the action’s own answer, and read on the next request, as the values the action wrote', async () => {
    const html = await (await handler(new Request(`${ORIGIN}/`))).text();
    expect(html).toContain('density:comfortable');
    const response = await handler(
      new Request(`${ORIGIN}/`, {
        method: 'POST',
        headers: { origin: ORIGIN },
        body: formDataOf(html, 'density-form'),
      }),
    );
    // ブラウザのストアが書くのと同じ属性で、値は 1 回だけエンコードされる
    const [line] = response.headers.getSetCookie();
    expect(line).toBe(
      'k8ordo-state.prefs=%7B%22density%22%3A%22compact%22%7D; Path=/; Max-Age=34560000; Secure; SameSite=Lax',
    );
    expect(await response.text()).toContain('density:compact');

    // ブラウザは Set-Cookie の名前と値の組を、そのまま次のリクエストに付ける
    const next = await handler(
      new Request(`${ORIGIN}/`, {
        headers: { cookie: (line as string).split(';')[0] as string },
      }),
    );
    expect(await next.text()).toContain('density:compact');
  });
});

describe('a Server Action under serve', () => {
  let server: Server;

  beforeAll(async () => {
    server = await serve({ dist: path.join(root, 'dist'), port: 0 });
  });

  afterAll(async () => {
    await server.close();
  });

  it('is refused when posted to a path that spells the posting origin as a host', async () => {
    // attacker.test のフォームが http://<このサーバー>//attacker.test/ へ送ると、
    // ブラウザは Host にこのサーバーを、パスに //attacker.test/ を書き、Origin を
    // http://attacker.test にする。パスを URL として解決すると、ホストが Origin と揃う
    const html = await (await fetch(server.url)).text();
    const response = await fetch(`${server.url}//attacker.test/`, {
      method: 'POST',
      headers: { origin: 'http://attacker.test' },
      body: formDataOf(html, 'leave-form'),
      redirect: 'manual',
    });
    expect(response.status).toBe(403);
  });
});

describe('<html lang dir>', () => {
  it.each([
    ['/ja/greeting', 'ja'],
    ['/en/greeting', 'en'],
    ['/products', 'en'],
  ])(
    'is written for %s in the locale its text renders in',
    async (pathname, locale) => {
      const html = await (
        await handler(new Request(`${ORIGIN}${pathname}`))
      ).text();
      expect(html).toMatch(new RegExp(`<html dir="ltr" lang="${locale}"`, 'u'));
    },
  );
});

describe('a Server Action posted to a [locale] page', () => {
  it.each([
    ['/ja/greeting', 'こんにちは、k8o さん。'],
    ['/en/greeting', 'Hello, k8o.'],
  ])(
    'runs in the locale %s names, as the page renders',
    async (pathname, greeting) => {
      const html = await (
        await handler(new Request(`${ORIGIN}${pathname}`))
      ).text();
      const body = formDataOf(html, 'greet-form');
      body.set('name', 'k8o');
      const response = await handler(
        new Request(`${ORIGIN}${pathname}`, {
          method: 'POST',
          headers: { origin: ORIGIN },
          body,
        }),
      );
      expect(response.status).toBe(200);
      expect(await response.text()).toContain(
        `<p data-testid="greeting">${greeting}</p>`,
      );
    },
  );
});

describe('a page that exports search', () => {
  it('receives the search, read through its url declaration', async () => {
    const html = await (
      await handler(new Request(`${ORIGIN}/products?q=second`))
    ).text();
    expect(html).toContain('second product');
    expect(html).not.toContain('first product');
    expect(html).toContain('value="second"');
  });

  it('receives the declaration’s defaults when the URL has no search', async () => {
    const html = await (
      await handler(new Request(`${ORIGIN}/products`))
    ).text();
    expect(html).toContain('first product');
    expect(html).toContain('second product');
  });

  it('is rendered for the search its payload is asked with, and says which', async () => {
    const payload = await (
      await handler(new Request(`${ORIGIN}/products/index.rsc?q=first`))
    ).text();
    expect(payload).toContain('first product');
    expect(payload).not.toContain('second product');
    expect(payload).toContain('"search":"?q=first"');
  });

  it('leaves a page that does not export search without one', async () => {
    const payload = await (
      await handler(new Request(`${ORIGIN}/index.rsc?q=anything`))
    ).text();
    expect(payload).not.toContain('"search":"?q=anything"');
  });
});

describe('the headers framework() declared', () => {
  it('are on every answer of the handler, a 404 included', async () => {
    const page = await handler(new Request(`${ORIGIN}/`));
    const missing = await handler(new Request(`${ORIGIN}/nowhere`));

    expect(missing.status).toBe(404);
    expect(
      [page, missing].map((response) =>
        response.headers.get('referrer-policy'),
      ),
    ).toStrictEqual([
      'strict-origin-when-cross-origin',
      'strict-origin-when-cross-origin',
    ]);
  });

  it('leave the Content-Security-Policy the framework wrote for the page as it wrote it', async () => {
    const response = await handler(new Request(`${ORIGIN}/`));

    expect(response.headers.get('content-security-policy')).toContain(
      "script-src 'nonce-",
    );
  });
});

describe('route.ts', () => {
  it('answers with what its GET returns, reading the request it was handed', async () => {
    const response = await handler(new Request(`${ORIGIN}/feed.xml`));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe(
      'application/rss+xml;charset=utf-8',
    );
    const xml = await response.text();
    expect(xml).toContain('<title>first product</title>');
    expect(xml).toContain(`<link>${ORIGIN}/products/1</link>`);
  });

  it('answers HEAD from its GET, without the body', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/feed.xml`, { method: 'HEAD' }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('rss');
    expect(response.body).toBeNull();
  });

  it('answers a method it does not export with a 405 naming the ones it does', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/feed.xml`, { method: 'PUT' }),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET, HEAD');
  });

  it('has no payload, so a client navigation to it loads the document', async () => {
    const response = await handler(new Request(`${ORIGIN}/feed.xml/index.rsc`));
    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toContain('text/plain');
  });

  it('runs the guards above it first', async () => {
    const response = await handler(new Request(`${ORIGIN}/feed.xml`));
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('takes a POST from anywhere, and writes the cookies it sets', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/api/entries`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'webhook' }),
      }),
    );
    expect(response.status).toBe(201);
    expect(response.headers.getSetCookie()).toStrictEqual([
      'visitor=webhook; Path=/; HttpOnly; Secure; SameSite=Lax',
    ]);
    const listed = await handler(new Request(`${ORIGIN}/api/entries`));
    expect(await listed.json()).toMatchObject({
      entries: expect.arrayContaining(['webhook']),
    });
  });
});

describe('waitUntil()', () => {
  it('hands the host the work a route.ts goes on with after its answer', async () => {
    const held: Array<Promise<unknown>> = [];

    const response = await handler(
      new Request(`${ORIGIN}/api/entries/later`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'afterwards' }),
      }),
      {
        waitUntil: (promise) => {
          held.push(promise);
        },
      },
    );

    expect(response.status).toBe(202);
    expect(held).toHaveLength(1);
    const before = await handler(new Request(`${ORIGIN}/api/entries`));
    expect(await before.json()).toStrictEqual({
      entries: expect.not.arrayContaining(['afterwards']),
    });
    await held[0];
    const after = await handler(new Request(`${ORIGIN}/api/entries`));
    expect(await after.json()).toStrictEqual({
      entries: expect.arrayContaining(['afterwards']),
    });
  });
});

describe('notFound()', () => {
  it('answers a page that said notFound() with the nearest not-found.tsx, under a 404', async () => {
    const response = await handler(new Request(`${ORIGIN}/products/99`));
    expect(response.status).toBe(404);
    const html = await response.text();
    expect(html).toContain('data-testid="title">not found<');
    // レイアウトの中に描かれる
    expect(html).toContain('<nav>');
  });

  it('answers HEAD for such a page with the same 404', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/products/99`, { method: 'HEAD' }),
    );
    expect(response.status).toBe(404);
    expect(response.body).toBeNull();
  });

  it('streams the payload rather than waiting, carrying the page’s word as a digest', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/products/99/index.rsc`),
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('K8ORDO_NOT_FOUND');
  });

  it('leaves a page that found what it wanted alone', async () => {
    const response = await handler(new Request(`${ORIGIN}/products/1`));
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('first product');
  });
});

describe('guard.ts', () => {
  it.each([
    ['a page', '/'],
    ['a URL nothing answers', '/nowhere'],
    ['a payload', '/products/index.rsc'],
  ])(
    'runs the root guard before %s, and the answer carries what it added',
    async (_what, pathname) => {
      const response = await handler(new Request(`${ORIGIN}${pathname}`));
      expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    },
  );

  it('ends a request its guard answers, before the page renders', async () => {
    const response = await handler(new Request(`${ORIGIN}/members`));
    expect(response.status).toBe(401);
    expect(await response.text()).toBe(
      'members only — sign the guestbook first',
    );
  });

  it('lets through what its guard lets through', async () => {
    const response = await handler(
      new Request(`${ORIGIN}/members`, { headers: { cookie: 'visitor=k8o' } }),
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('data-testid="member">k8o<');
  });

  it('carries the outer guard’s headers on the answer an inner guard ended with', async () => {
    const response = await handler(new Request(`${ORIGIN}/members`));
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it.each([
    ['the payload of a guarded page', '/members/index.rsc', { method: 'GET' }],
    ['a HEAD of a guarded page', '/members', { method: 'HEAD' }],
    [
      'a POST to a guarded page',
      '/members',
      { method: 'POST', headers: { origin: ORIGIN }, body: new FormData() },
    ],
  ])(
    'guards %s the same as its HTML',
    async (_what, pathname, init: RequestInit) => {
      const response = await handler(new Request(`${ORIGIN}${pathname}`, init));
      expect(response.status).toBe(401);
    },
  );
});

// フレームワークが書いたポリシーが名指す nonce
const nonceNamedBy = (response: Response): string | undefined =>
  /'nonce-([^']+)'/u.exec(
    response.headers.get('content-security-policy') ?? '',
  )?.[1];

describe('a Content-Security-Policy with a nonce', () => {
  it.each([
    ['a page', '/'],
    ['a page whose content streams in', '/products'],
    ['the not-found page', '/nowhere'],
  ])(
    'signs every script and style of %s with the nonce its policy names',
    async (_what, pathname) => {
      const response = await handler(new Request(`${ORIGIN}${pathname}`));
      const nonce = nonceNamedBy(response);
      expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/u);
      const html = await response.text();
      const tags = (name: string): string[] =>
        [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'giu'))].map(
          ([tag]) => tag,
        );
      const unsigned = (all: readonly string[]): string[] =>
        all.filter((tag) => !tag.includes(` nonce="${String(nonce)}"`));
      // 起動のモジュール・ペイロード・color-scheme のインラインスクリプトと、
      // head の CSS の並びを決める空の style
      expect(tags('script').length).toBeGreaterThanOrEqual(3);
      expect(tags('style').length).toBeGreaterThanOrEqual(1);
      expect([
        ...unsigned(tags('script')),
        ...unsigned(tags('style')),
      ]).toStrictEqual([]);
    },
  );

  it('writes the colour-scheme script ahead of every stylesheet in <head>', async () => {
    const html = await (await handler(new Request(`${ORIGIN}/`))).text();
    const script = html.indexOf('k8ordo-state:color-scheme');

    expect(script).toBeGreaterThan(-1);
    expect(html.indexOf('</head>')).toBeGreaterThan(script);
    // スタイルシートより後ろだと、それが届くまで動かず、その間に描かれる
    expect(html.indexOf('<style')).toBeGreaterThan(script);
  });

  it('allows the page what the framework needs and nothing more, with no guard writing a policy', async () => {
    const response = await handler(new Request(`${ORIGIN}/`));
    const nonce = String(nonceNamedBy(response));

    expect(response.headers.get('content-security-policy')).toBe(
      `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`,
    );
  });

  it('signs each answer with a nonce of its own', async () => {
    const [first, second] = await Promise.all([
      handler(new Request(`${ORIGIN}/`)),
      handler(new Request(`${ORIGIN}/`)),
    ]);
    expect(nonceNamedBy(first)).not.toBe(nonceNamedBy(second));
  });
});

describe('the built request handler, outside Node', () => {
  it('reaches for nothing from Node but AsyncLocalStorage', async () => {
    const builtins = [...(await specifiersOfHandler())].filter((specifier) =>
      isBuiltin(specifier),
    );
    expect(builtins).toStrictEqual(['node:async_hooks']);
  });
});

describe('the client build', () => {
  it('ships every script compressed ahead of time, beside itself', async () => {
    const assets = await readdir(path.join(root, 'dist', 'client', 'assets'));
    const scripts = assets.filter((name) => name.endsWith('.js'));
    expect(scripts.length).toBeGreaterThan(0);
    expect(assets.filter((name) => name.endsWith('.js.br'))).toStrictEqual(
      scripts.map((name) => `${name}.br`),
    );
    expect(assets.filter((name) => name.endsWith('.js.gz'))).toStrictEqual(
      scripts.map((name) => `${name}.gz`),
    );
  });
});

describe('a server of its own', () => {
  it('serves a page through @k8ordo/framework/serve without Vite installed', () => {
    const output = execFileSync(
      process.execPath,
      ['--input-type=module', '--eval', WITHOUT_BUILD_TOOLING],
      { cwd: root, encoding: 'utf8', stdio: 'pipe' },
    );
    const [status, ...body] = output.split('\n');
    expect(status).toBe('200');
    expect(body.join('\n')).toContain('rendered on the server');
  });
});
