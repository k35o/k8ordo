import { mkdtemp, mkdir, rm, utimes, writeFile } from 'node:fs/promises';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { serve } from './serve';
import type { Server } from './serve';

// 本物のビルドは要らない: serve が読むのは client/ のファイルと rsc/index.js の
// default export だけなので、その 2 つを演じる dist を一時ディレクトリに置く
let dist: string;
let server: Server;

const SCRIPT = 'export {};';

// ストリームの途中で止まっている handler を、テストが先へ進める合図
type Gate = { k8ordoRelease?: Promise<undefined> };

// handler が waitUntil() に渡す処理。テストが握っていて、テストが決着させる
type Work = {
  k8ordoWork?: Promise<unknown>;
  k8ordoMoreWork?: Promise<unknown>;
};

/** 本文を、届いた塊ごとの文字列として読むストリーム */
const textOf = (response: Response): ReadableStream<string> => {
  if (response.body === null) throw new Error('the answer has no body');
  return response.body.pipeThrough(new TextDecoderStream());
};

beforeAll(async () => {
  dist = await mkdtemp(path.join(tmpdir(), 'k8ordo-serve-'));
  await mkdir(path.join(dist, 'client', 'assets'), { recursive: true });
  await mkdir(path.join(dist, 'rsc'), { recursive: true });
  await writeFile(path.join(dist, 'client', 'index.html'), '<p>static</p>');
  const script = path.join(dist, 'client', 'assets', 'app-abc123.js');
  await writeFile(script, SCRIPT);
  await writeFile(`${script}.br`, brotliCompressSync(SCRIPT));
  await writeFile(`${script}.gz`, gzipSync(SCRIPT));
  await writeFile(path.join(dist, 'client', 'site.webmanifest'), '{}');
  await writeFile(path.join(dist, 'client', 'notes.k8ordo'), 'k8ordo');
  await writeFile(path.join(dist, 'client', 'clip.mp4'), '0123456789');
  await writeFile(path.join(dist, 'client', 'stable.txt'), 'stable');
  await writeFile(path.join(dist, 'client', 'edited.txt'), 'first');
  // Vite は public/_redirects を server ビルドにも写す
  await writeFile(
    path.join(dist, 'client', '_redirects'),
    '/products/:id /index.html 200\n',
  );
  await writeFile(
    path.join(dist, 'rsc', 'index.js'),
    `export const base = '/';
    export const mode = 'server';
    export const headers = {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    };
    const DENIED = new Response('denied', { status: 403 });
    export default async (request, host) => {
      const url = new URL(request.url);
      if (url.pathname === '/shared') return DENIED;
      if (url.pathname === '/bad-header') {
        const body = new ReadableStream({
          start(controller) {
            setTimeout(() => controller.error(new Error('db lost')), 50);
          },
        });
        return new Response(body, {
          headers: { 'content-disposition': 'attachment; filename="\\x7f"' },
        });
      }
      if (url.pathname === '/waits') {
        host.waitUntil(globalThis.k8ordoWork);
        return new Response('answered');
      }
      if (url.pathname === '/waits-twice') {
        host.waitUntil(globalThis.k8ordoWork.then(() => {
          host.waitUntil(globalThis.k8ordoMoreWork);
        }));
        return new Response('answered');
      }
      if (url.pathname === '/own-policy') {
        return new Response('own', {
          headers: { 'referrer-policy': 'same-origin' },
        });
      }
      if (url.pathname === '/refuses') {
        return new Response('refused', { status: 413 });
      }
      if (url.pathname === '/throws') {
        throw new Error('postgres://admin:hunter2@db refused the connection');
      }
      if (url.pathname === '/streams') {
        const encoder = new TextEncoder();
        return new Response(new ReadableStream({
          async start(controller) {
            controller.enqueue(encoder.encode('<p>shell</p>'));
            await globalThis.k8ordoRelease;
            controller.enqueue(encoder.encode('<p>rest</p>'));
            controller.close();
          },
        }), { headers: { 'content-type': 'text/html;charset=utf-8' } });
      }
      if (url.pathname === '/image') {
        return new Response(new Uint8Array([137, 80, 78, 71]), {
          headers: { 'content-type': 'image/png' },
        });
      }
      if (url.pathname === '/breaks-midway') {
        let sent = false;
        return new Response(new ReadableStream({
          pull(controller) {
            if (sent) {
              controller.error(new Error('the render died'));
              return;
            }
            sent = true;
            controller.enqueue(new TextEncoder().encode('<p>half a page'));
          },
        }));
      }
      const body = request.method === 'POST' ? await request.text() : '';
      const headers = new Headers({ 'content-type': 'application/json', vary: 'cookie' });
      headers.append('set-cookie', 'a=1');
      headers.append('set-cookie', 'b=2');
      return new Response(
        JSON.stringify({ method: request.method, pathname: url.pathname, body, host: url.host }),
        { status: url.pathname === '/missing' ? 404 : 200, headers },
      );
    };`,
  );
  server = await serve({ dist, port: 0 });
});

afterAll(async () => {
  await server.close();
  await rm(dist, { recursive: true, force: true });
});

// 書いたとおりの要求を線に載せ、返ってきたバイトをそのまま読む。fetch は
// HEAD の答えに本文が付いていても読まずに捨てるので、本文が送られていないことは
// 線上でしか確かめられない。パスでない要求対象や Host の無い要求も、fetch では
// 送れない
const send = (request: string): Promise<string> =>
  new Promise((resolve, reject) => {
    // URL の IPv6 の番地は角括弧つきで、connect はそれを受けない
    const { hostname } = new URL(server.url);
    const socket = connect(server.port, hostname.replace(/^\[(.*)\]$/u, '$1'));
    let received = '';
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      received += chunk;
    });
    socket.on('end', () => {
      resolve(received);
    });
    socket.on('error', reject);
    socket.write(request);
  });

// HTTP/1.0 の答えは chunked にならないので、本文はヘッダーの後ろそのまま
const answerOf = (received: string): unknown =>
  JSON.parse(received.split('\r\n\r\n')[1] ?? '');

const exchange = (
  method: string,
  pathname: string,
  headers: Readonly<Record<string, string>> = {},
): Promise<string> => {
  const lines = Object.entries(headers).map(
    ([name, value]) => `${name}: ${value}\r\n`,
  );
  return send(
    `${method} ${pathname} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n${lines.join('')}\r\n`,
  );
};

describe('serve', () => {
  it('listens on the port the system gave it, and names the address it listens on', () => {
    expect(server.port).toBeGreaterThan(0);
    expect(server.url).toMatch(
      new RegExp(
        `^http://(?:127\\.0\\.0\\.1|\\[::1\\]):${String(server.port)}$`,
        'u',
      ),
    );
  });

  it('answers a file from the client build as it is, with its type', async () => {
    const response = await fetch(`${server.url}/index.html`);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe(
      'text/html; charset=utf-8',
    );
    expect(response.headers.get('cache-control')).toBe('no-cache');
    expect(await response.text()).toBe('<p>static</p>');
  });

  it('marks a hashed asset immutable', async () => {
    const response = await fetch(`${server.url}/assets/app-abc123.js`);
    expect(response.headers.get('cache-control')).toContain('immutable');
    expect(response.headers.get('content-type')).toContain('javascript');
  });

  it('types a file by the registered type of its extension', async () => {
    const response = await fetch(`${server.url}/site.webmanifest`);
    expect(response.headers.get('content-type')).toBe(
      'application/manifest+json; charset=utf-8',
    );
  });

  it('sends a file whose extension has no registered type as bytes', async () => {
    const response = await fetch(`${server.url}/notes.k8ordo`);
    expect(response.headers.get('content-type')).toBe(
      'application/octet-stream',
    );
  });

  it.each([
    ['a file', '/index.html', 'text/html; charset=utf-8'],
    // この handler は HEAD にも本文を返す。それでも線には載らない
    ['the handler', '/products/1', 'application/json'],
  ])(
    'answers HEAD for %s with the headers alone',
    async (_answerer, pathname, type) => {
      const received = await exchange('HEAD', pathname);
      const [head = '', ...rest] = received.split('\r\n\r\n');
      expect(head).toMatch(/^HTTP\/1\.1 200 OK\r\n/u);
      expect(head).toContain(`content-type: ${type}\r\n`);
      expect(rest.join('\r\n\r\n')).toBe('');
    },
  );

  it('never applies a 200 rule of the _redirects a server build carries', async () => {
    const response = await fetch(`${server.url}/products/1`);
    expect(await response.json()).toMatchObject({ pathname: '/products/1' });
  });

  it('hands everything else to the handler, with the request intact', async () => {
    const response = await fetch(`${server.url}/products/1`, {
      method: 'POST',
      body: 'hello',
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toStrictEqual({
      method: 'POST',
      pathname: '/products/1',
      body: 'hello',
      host: new URL(server.url).host,
    });
  });

  it('says it closes the connection when the handler answered without reading the body, and keeps it otherwise', async () => {
    const [refused] = (
      await send(
        'POST /refuses HTTP/1.1\r\nHost: localhost\r\nContent-Length: 1000000\r\n\r\nthe start of it',
      )
    ).split('\r\n\r\n');
    expect(refused).toMatch(/^HTTP\/1\.1 413 /u);
    expect(refused?.toLowerCase()).toContain('connection: close');

    const read = await fetch(`${server.url}/products/1`, {
      method: 'POST',
      body: 'hello',
    });
    await read.text();
    expect(read.headers.get('connection')).toBe('keep-alive');
  });

  it.each([
    ['a scheme-relative path', '//evil.com/x'],
    ['a path spelled with a backslash', '/\\evil.com/x'],
  ])(
    'keeps the host the Host header names when %s spells another',
    async (_case, target) => {
      // https://victim//evil.com/x のパスは //evil.com/x。URL として解決すると
      // evil.com の URL になり、Server Action の同一オリジン検査が evil.com の
      // Origin を通してしまう。\ は URL の解析が / と読む
      const received = await send(
        `GET ${target} HTTP/1.0\r\nHost: localhost\r\n\r\n`,
      );
      expect(answerOf(received)).toMatchObject({
        pathname: '//evil.com/x',
        host: 'localhost',
      });
    },
  );

  it.each([
    ['the absolute-form a proxy is sent', 'GET', 'http://evil.com/x'],
    ['the asterisk-form', 'OPTIONS', '*'],
  ])(
    'refuses a request target that is not a path, %s, with 400',
    async (_form, method, target) => {
      const received = await exchange(method, target);
      expect(received).toMatch(/^HTTP\/1\.1 400 Bad Request\r\n/u);
    },
  );

  it.each([
    ['an IPv6 literal with a port', '[::1]:8080', '[::1]:8080'],
    ['a name in capitals', 'EXAMPLE.test', 'example.test'],
  ])(
    'answers a Host header that is %s under that host',
    async (_case, host, expected) => {
      const received = await send(`GET /x HTTP/1.0\r\nHost: ${host}\r\n\r\n`);
      expect(answerOf(received)).toMatchObject({ host: expected });
    },
  );

  it.each([
    ['empty', ''],
    ['carrying a user before the host', 'localhost@evil.com'],
    ['naming a port past the last one', 'localhost:99999'],
  ])('refuses a Host header that is %s with 400', async (_case, host) => {
    const received = await send(
      `GET /x HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n\r\n`,
    );
    expect(received).toMatch(/^HTTP\/1\.1 400 Bad Request\r\n/u);
  });

  it('answers a request without a Host header under localhost, whatever its path spells', async () => {
    // Host を省けるのは HTTP/1.0 だけ。HTTP/1.1 で欠けていれば Node が 400 で断る
    const received = await send('GET //evil.com/x HTTP/1.0\r\n\r\n');
    expect(answerOf(received)).toMatchObject({
      pathname: '//evil.com/x',
      host: 'localhost',
    });
  });

  it("passes the handler's status and every Set-Cookie through", async () => {
    const response = await fetch(`${server.url}/missing`, {
      redirect: 'manual',
    });
    expect(response.status).toBe(404);
    expect(response.headers.getSetCookie()).toStrictEqual(['a=1', 'b=2']);
  });

  it('never serves a file outside the client build, however the path is spelled', async () => {
    // rsc/index.js は client/ の外にある。読めたら secret が漏れる
    const response = await fetch(`${server.url}/..%2Frsc%2Findex.js`);
    expect(response.headers.get('content-type')).toContain('application/json');
  });

  it.each(['POST', 'PUT', 'DELETE'])(
    'answers a %s from the handler, never from a file',
    async (method) => {
      const response = await fetch(`${server.url}/index.html`, { method });
      expect(await response.json()).toMatchObject({ method });
    },
  );

  it('sends the precompressed copy the client accepts best', async () => {
    const both = await fetch(`${server.url}/assets/app-abc123.js`, {
      headers: { 'accept-encoding': 'gzip, br' },
    });
    expect(both.headers.get('content-encoding')).toBe('br');
    expect(both.headers.get('vary')).toBe('Accept-Encoding');
    expect(await both.text()).toBe(SCRIPT);

    const gzipOnly = await fetch(`${server.url}/assets/app-abc123.js`, {
      headers: { 'accept-encoding': 'gzip' },
    });
    expect(gzipOnly.headers.get('content-encoding')).toBe('gzip');
    expect(await gzipOnly.text()).toBe(SCRIPT);
  });

  it('sends the file itself to a client that accepts no coding, saying it could have', async () => {
    const response = await fetch(`${server.url}/assets/app-abc123.js`, {
      headers: { 'accept-encoding': 'identity' },
    });
    expect(response.headers.get('content-encoding')).toBeNull();
    expect(response.headers.get('vary')).toBe('Accept-Encoding');
    expect(await response.text()).toBe(SCRIPT);
  });

  it('answers a request for the copy the client already holds with 304 and no body', async () => {
    const first = await fetch(`${server.url}/index.html`);
    const etag = String(first.headers.get('etag'));
    expect(etag).toMatch(/^"[\w-]+"$/u);

    const received = await exchange('GET', '/index.html', {
      'if-none-match': etag,
    });
    const [head = '', ...body] = received.split('\r\n\r\n');
    expect(head).toMatch(/^HTTP\/1\.1 304 Not Modified\r\n/u);
    expect(head).toContain(`etag: ${etag}\r\n`);
    expect(head).toContain('cache-control: no-cache\r\n');
    expect(body.join('\r\n\r\n')).toBe('');
  });

  it('answers with 304 to a client that asks to revalidate the copy it holds', async () => {
    const first = await fetch(`${server.url}/index.html`);
    const received = await exchange('GET', '/index.html', {
      'if-none-match': String(first.headers.get('etag')),
      'cache-control': 'no-cache',
    });
    expect(received).toMatch(/^HTTP\/1\.1 304 Not Modified\r\n/u);
  });

  it('tags each coding of a file apart, since they are different bytes', async () => {
    const tagOf = async (encoding: string): Promise<string | null> =>
      (
        await fetch(`${server.url}/assets/app-abc123.js`, {
          headers: { 'accept-encoding': encoding },
        })
      ).headers.get('etag');
    const tags = new Set([
      await tagOf('br'),
      await tagOf('gzip'),
      await tagOf('identity'),
    ]);
    expect(tags.size).toBe(3);
  });

  it('tags a file by what it holds, not by when it was written', async () => {
    const tagOf = async (): Promise<string | null> =>
      (await fetch(`${server.url}/stable.txt`)).headers.get('etag');
    const before = await tagOf();
    // 別のマシンでビルドし直したのと同じ状況: 中身は同じで、時刻だけが違う
    await utimes(path.join(dist, 'client', 'stable.txt'), 0, 0);
    expect(await tagOf()).toBe(before);
  });

  it('tags a file anew once what it holds changes', async () => {
    const tagOf = async (): Promise<string | null> =>
      (await fetch(`${server.url}/edited.txt`)).headers.get('etag');
    const before = await tagOf();
    await writeFile(path.join(dist, 'client', 'edited.txt'), 'second, longer');
    expect(await tagOf()).not.toBe(before);
  });

  it('answers the byte range a video player asks for', async () => {
    const whole = await fetch(`${server.url}/clip.mp4`);
    expect(whole.headers.get('accept-ranges')).toBe('bytes');
    await whole.arrayBuffer();

    const part = await fetch(`${server.url}/clip.mp4`, {
      headers: { range: 'bytes=2-5' },
    });
    expect(part.status).toBe(206);
    expect(part.headers.get('content-range')).toBe('bytes 2-5/10');
    expect(part.headers.get('content-length')).toBe('4');
    expect(await part.text()).toBe('2345');
  });

  it('answers a range that starts past the end with 416 and the length', async () => {
    const response = await fetch(`${server.url}/clip.mp4`, {
      headers: { range: 'bytes=10-' },
    });
    expect(response.status).toBe(416);
    expect(response.headers.get('content-range')).toBe('bytes */10');
  });

  it('answers ranges that touch as the one range they make', async () => {
    const response = await fetch(`${server.url}/clip.mp4`, {
      headers: { range: 'bytes=2-3,4-5' },
    });
    expect(response.status).toBe(206);
    expect(response.headers.get('content-range')).toBe('bytes 2-5/10');
    expect(await response.text()).toBe('2345');
  });

  it.each([
    [
      'names another version of the file',
      { range: 'bytes=2-5', 'if-range': '"stale"' },
    ],
    ['asks for several ranges at once', { range: 'bytes=0-1,5-6' }],
    ['cannot be read', { range: 'bytes=five-' }],
    ['has a part that cannot be read', { range: 'bytes=2-5,five-' }],
    ['ends before it starts', { range: 'bytes=5-2' }],
  ])('sends the whole file when the range %s', async (_case, headers) => {
    const response = await fetch(`${server.url}/clip.mp4`, { headers });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe('0123456789');
  });

  it("compresses the handler's answer as the client accepts, keeping its own Vary", async () => {
    const response = await fetch(`${server.url}/products/1`, {
      headers: { 'accept-encoding': 'gzip' },
    });
    expect(response.headers.get('content-encoding')).toBe('gzip');
    expect(response.headers.get('vary')).toBe('cookie, Accept-Encoding');
    expect(await response.json()).toMatchObject({ pathname: '/products/1' });
  });

  it("leaves the handler's answer as it is for a client that accepts no coding", async () => {
    const response = await fetch(`${server.url}/products/1`, {
      headers: { 'accept-encoding': 'identity' },
    });
    expect(response.headers.get('content-encoding')).toBeNull();
    expect(response.headers.get('vary')).toBe('cookie, Accept-Encoding');
  });

  it('never compresses an answer in a format that is compressed already', async () => {
    const response = await fetch(`${server.url}/image`, {
      headers: { 'accept-encoding': 'br' },
    });
    expect(response.headers.get('content-encoding')).toBeNull();
    expect(response.headers.get('vary')).toBeNull();
    expect(new Uint8Array(await response.arrayBuffer())).toStrictEqual(
      new Uint8Array([137, 80, 78, 71]),
    );
  });

  it.each(['br', 'gzip'])(
    'sends each part of a streamed page as soon as it is rendered, compressed with %s',
    async (encoding) => {
      const gate = Promise.withResolvers<undefined>();
      (globalThis as Gate).k8ordoRelease = gate.promise;
      const response = await fetch(`${server.url}/streams`, {
        headers: { 'accept-encoding': encoding },
      });
      expect(response.headers.get('content-encoding')).toBe(encoding);
      const text = textOf(response);
      const reader = text.getReader();
      // 残りはまだ描かれていない。先頭がここで届かなければ、圧縮が溜め込んでいる
      expect((await reader.read()).value).toBe('<p>shell</p>');
      gate.resolve(undefined);
      reader.releaseLock();
      const rest = (await Array.fromAsync(text)).join('');
      expect(rest).toBe('<p>rest</p>');
    },
  );

  it('cuts the connection when the body fails partway, rather than leaving it open', async () => {
    // 繋いだままなら読み取りは終わらずテストが時間切れになる。切れたときは
    // fetch の仕様どおりネットワークエラー（TypeError）で落ちる
    const body = fetch(`${server.url}/breaks-midway`).then((response) =>
      response.text(),
    );
    await expect(body).rejects.toThrow(TypeError);
  });

  it('answers a handler that threw with a bare 500, keeping the error from the visitor', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const response = await fetch(`${server.url}/throws`);
      expect(response.status).toBe(500);
      expect(await response.text()).toBe('internal error');
    } finally {
      log.mockRestore();
    }
  });

  it('answers 500 for a response the handler handed back before, and keeps serving', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const statuses: number[] = [];
      for (const _ of [1, 2, 3]) {
        const response = await fetch(`${server.url}/shared`);
        await response.text();
        statuses.push(response.status);
      }
      expect(statuses).toStrictEqual([403, 500, 500]);
    } finally {
      log.mockRestore();
    }
  });

  it('answers 500 for a header Node refuses, and survives its body failing later', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const uncaught = vi.fn<(error: Error) => void>();
    process.on('uncaughtExceptionMonitor', uncaught);
    try {
      const refused = await fetch(`${server.url}/bad-header`);
      await refused.text();
      expect(refused.status).toBe(500);
      await new Promise((resolve) => {
        setTimeout(resolve, 150);
      });
      expect(uncaught).not.toHaveBeenCalled();
    } finally {
      process.off('uncaughtExceptionMonitor', uncaught);
      log.mockRestore();
    }
  });

  it('logs what the handler threw, for the operator', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await (await fetch(`${server.url}/throws`)).text();
      expect(log).toHaveBeenCalledWith(
        'k8ordo: %s %s failed',
        'GET',
        '/throws',
        new Error('postgres://admin:hunter2@db refused the connection'),
      );
    } finally {
      log.mockRestore();
    }
  });
});

describe('what the handler handed waitUntil()', () => {
  it('is settled before close() resolves, though the answer left long before', async () => {
    const work = Promise.withResolvers<undefined>();
    (globalThis as Work).k8ordoWork = work.promise;
    const own = await serve({ dist, port: 0 });
    const order: string[] = [];

    const response = await fetch(`${own.url}/waits`);
    expect(await response.text()).toBe('answered');
    const closing = own.close().then(() => order.push('closed'));
    // もう待ち受けていない。残っているのは握っている処理だけ
    await expect(fetch(`${own.url}/waits`)).rejects.toThrow(TypeError);
    order.push('settling');
    work.resolve(undefined);
    await closing;

    expect(order).toStrictEqual(['settling', 'closed']);
  });

  it('is settled before close() resolves when it was handed over while close() waited', async () => {
    const work = Promise.withResolvers<undefined>();
    const more = Promise.withResolvers<undefined>();
    (globalThis as Work).k8ordoWork = work.promise;
    (globalThis as Work).k8ordoMoreWork = more.promise;
    const own = await serve({ dist, port: 0 });
    const order: string[] = [];

    await (await fetch(`${own.url}/waits-twice`)).text();
    const closing = own.close().then(() => order.push('closed'));
    await expect(fetch(`${own.url}/waits-twice`)).rejects.toThrow(TypeError);
    work.resolve(undefined);
    // 1 つ目の続きが 2 つ目を渡し終えてから、2 つ目を決着させる
    await work.promise.then(() => undefined);
    order.push('settling');
    more.resolve(undefined);
    await closing;

    expect(order).toStrictEqual(['settling', 'closed']);
  });
});

describe('the headers framework() declared', () => {
  it('sends them with a file of the client build', async () => {
    const response = await fetch(`${server.url}/stable.txt`);

    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('no-referrer');
  });

  it("sends them with the handler's answer, whatever its status", async () => {
    const response = await fetch(`${server.url}/missing`);

    expect(response.status).toBe(404);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('sends them with the 500 of a handler that threw', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {
      // 投げたことは status で確かめる
    });

    const response = await fetch(`${server.url}/throws`);
    log.mockRestore();

    expect(response.status).toBe(500);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('leaves a header the answer set itself as the answer set it', async () => {
    const response = await fetch(`${server.url}/own-policy`);

    expect(response.headers.get('referrer-policy')).toBe('same-origin');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });
});

describe('serve under a base', () => {
  let under: string;
  let served: Server;

  // base を '/site/' にしたビルド。client/ の中身はその下で配られる
  beforeAll(async () => {
    under = await mkdtemp(path.join(tmpdir(), 'k8ordo-serve-base-'));
    await mkdir(path.join(under, 'client', 'assets'), { recursive: true });
    await mkdir(path.join(under, 'rsc'), { recursive: true });
    await writeFile(path.join(under, 'client', 'index.html'), '<p>static</p>');
    await writeFile(
      path.join(under, 'client', 'assets', 'app-abc123.js'),
      'export {};',
    );
    await writeFile(
      path.join(under, 'rsc', 'index.js'),
      `export const base = '/site/';
      export const mode = 'server';
      export const headers = {};
      export default async (request) =>
        new Response(new URL(request.url).pathname, {
          headers: { 'content-type': 'text/plain' },
        });`,
    );
    served = await serve({ dist: under, port: 0 });
  });

  afterAll(async () => {
    await served.close();
    await rm(under, { recursive: true, force: true });
  });

  it('answers a file of the client build at its URL under the base', async () => {
    const response = await fetch(`${served.url}/site/index.html`);
    expect(await response.text()).toBe('<p>static</p>');
  });

  it('marks a hashed asset under the base immutable', async () => {
    const response = await fetch(`${served.url}/site/assets/app-abc123.js`);
    expect(response.headers.get('cache-control')).toContain('immutable');
  });

  it('answers no file outside the base, leaving the URL to the handler', async () => {
    const response = await fetch(`${served.url}/index.html`);
    expect(await response.text()).toBe('/index.html');
  });

  it('hands a page under the base to the handler with the URL as asked', async () => {
    const response = await fetch(`${served.url}/site/products/1`);
    expect(await response.text()).toBe('/site/products/1');
  });
});

describe('serve a static build', () => {
  let built: string;
  let served: Server;

  const SHELL = '<p>shell</p>';

  // 静的ビルドの dist。handler は呼ばれたら投げる: 静的ビルドのファイルは
  // すべて書かれていて、答えられないものを handler に回すことはない
  beforeAll(async () => {
    built = await mkdtemp(path.join(tmpdir(), 'k8ordo-serve-static-'));
    const put = async (file: string, body: string): Promise<void> => {
      const at = path.join(built, file);
      await mkdir(path.dirname(at), { recursive: true });
      await writeFile(at, body);
    };
    await put('client/index.html', '<p>home</p>');
    await put('client/assets/app-abc123.js', SCRIPT);
    await put('client/posts/1/index.html', '<p>post 1</p>');
    await put('client/posts/1/index.rsc', 'post 1 payload');
    await put('client/posts/!fallback/index.html', SHELL);
    await put('client/posts/!fallback/index.rsc', 'shell payload');
    await put('client/404.html', '<p>not found</p>');
    await put(
      'client/_redirects',
      [
        '# @k8ordo/framework: built URLs the rules below would also catch',
        '/posts/1 /posts/1 200',
        '/posts/1/index.rsc /posts/1/index.rsc 200',
        "# @k8ordo/framework: values the build did not write, answered by their fallback.tsx's shell",
        '/posts/:p1 /posts/!fallback/ 200',
        '/assets/:p1 /posts/!fallback/ 200',
        '/posts/:p1/index.rsc /posts/!fallback/index.rsc 200',
        '',
      ].join('\n'),
    );
    await put(
      'rsc/index.js',
      `export const base = '/';
      export const mode = 'static';
      export const headers = { 'X-Content-Type-Options': 'nosniff' };
      export default async () => {
        throw new Error('a static build is never rendered while it is served');
      };`,
    );
    served = await serve({ dist: built, port: 0 });
  });

  afterAll(async () => {
    await served.close();
    await rm(built, { recursive: true, force: true });
  });

  it('answers a value the build did not write with its shell, as HTML', async () => {
    const response = await fetch(`${served.url}/posts/3`);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe(
      'text/html; charset=utf-8',
    );
    expect(await response.text()).toBe(SHELL);
  });

  it('answers its payload with the shell’s payload', async () => {
    const response = await fetch(`${served.url}/posts/3/index.rsc`);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe('shell payload');
  });

  it('answers a built page from its own file, before any rule', async () => {
    expect(await (await fetch(`${served.url}/posts/1`)).text()).toBe(
      '<p>post 1</p>',
    );
    expect(await (await fetch(`${served.url}/posts/1/index.rsc`)).text()).toBe(
      'post 1 payload',
    );
  });

  it('answers what no file or rule does with 404.html under 404', async () => {
    const response = await fetch(`${served.url}/nope`);
    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toBe(
      'text/html; charset=utf-8',
    );
    expect(await response.text()).toBe('<p>not found</p>');
  });

  it('sends the headers framework() declared with a page, and with 404.html', async () => {
    const page = await fetch(`${served.url}/`);
    const missing = await fetch(`${served.url}/nope`);

    expect(missing.status).toBe(404);
    expect(
      [page, missing].map((response) =>
        response.headers.get('x-content-type-options'),
      ),
    ).toStrictEqual(['nosniff', 'nosniff']);
  });

  it('never makes a missing asset a rule answered immutable', async () => {
    const response = await fetch(`${served.url}/assets/gone-123.js`);
    expect(await response.text()).toBe(SHELL);
    expect(response.headers.get('cache-control')).toBe('no-cache');
  });

  it.each(['POST', 'PUT', 'DELETE'])(
    'refuses a %s with 405, since a file answers only reading it',
    async (method) => {
      const response = await fetch(`${served.url}/posts/3`, { method });
      expect(response.status).toBe(405);
      expect(response.headers.get('allow')).toBe('GET, HEAD');
    },
  );
});

describe('serve a static build under a base', () => {
  let built: string;
  let served: Server;

  beforeAll(async () => {
    built = await mkdtemp(path.join(tmpdir(), 'k8ordo-serve-static-base-'));
    const put = async (file: string, body: string): Promise<void> => {
      const at = path.join(built, file);
      await mkdir(path.dirname(at), { recursive: true });
      await writeFile(at, body);
    };
    await put('client/index.html', '<p>home</p>');
    await put('client/posts/!fallback/index.html', '<p>shell</p>');
    await put(
      'client/_redirects',
      '/site/posts/:p1 /site/posts/!fallback/ 200\n',
    );
    await put(
      'rsc/index.js',
      `export const base = '/site/';
      export const mode = 'static';
      export const headers = {};
      export default async () => {
        throw new Error('a static build is never rendered while it is served');
      };`,
    );
    served = await serve({ dist: built, port: 0 });
  });

  afterAll(async () => {
    await served.close();
    await rm(built, { recursive: true, force: true });
  });

  it('answers a value the build did not write with its shell under the base', async () => {
    expect(await (await fetch(`${served.url}/site/posts/3`)).text()).toBe(
      '<p>shell</p>',
    );
  });

  it('answers a plain 404 outside the base, where the build has no file', async () => {
    const response = await fetch(`${served.url}/posts/3`);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('not found');
  });
});
