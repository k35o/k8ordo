import {
  DOCUMENT_HAND_OVER,
  normalizePathname,
  TreePathname,
} from '@k8ordo/contracts';
import { notFound, usePageView, usePathname } from '@k8ordo/router';
import { Component, Suspense, use, useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { cleanup, render } from 'vitest-browser-react';

import { AppRouter } from './app-router';
import { connectAppRouter } from './browser-payloads';
import { FallbackBoundary, ShowNotFound } from './fallback-boundary';
import { reportCaught } from './page-boundary';
import type { Payload } from './payload';
import { IN_VIEW_DWELL } from './prefetch';
import { reloadDocument } from './reload';

type ServerCallback = (id: string, args: unknown[]) => Promise<unknown>;

const rsc = vi.hoisted(() => ({
  // connectAppRouter が登録する、アクションの呼び出し口
  serverCallback: undefined as ServerCallback | undefined,
  // 本文を受け取ってから、読み解き終えるまでに待つもの。ペイロードが
  // 名指しするクライアントコンポーネントの読み込みにあたる
  imports: Promise.resolve(),
  decoding: 0,
  // JSON では運べない木（React の要素）を持つペイロード。本文の
  // {"$payload": 名前} を、読み解くたびにここで作った新しいペイロードに替える
  payloads: new Map<string, () => unknown>(),
}));

// 届いた分だけで JSON になれば、ストリームの終わりを待たずに読み終える。
// ペイロードは頭が届いた時点で解決し、残りは同じリクエストで後から届く
const readJson = async (
  reader: ReadableStreamDefaultReader<Uint8Array>,
  text = '',
): Promise<string> => {
  const { done, value } = await reader.read();
  const next =
    value === undefined ? text : text + new TextDecoder().decode(value);
  if (done) return next;
  try {
    JSON.parse(next);
    return next;
  } catch {
    return readJson(reader, next);
  }
};

// 復号は RSC の配線(ビルドが作る仮想モジュール)ごと差し替え、JSON で運ぶ。
// ここで確かめたいのは、届いたペイロードをどう扱うかだけ
vi.mock('@vitejs/plugin-rsc/browser', () => ({
  createFromReadableStream: async (
    stream: ReadableStream<Uint8Array>,
  ): Promise<unknown> => {
    const text = await readJson(stream.getReader());
    rsc.decoding += 1;
    await rsc.imports;
    const parsed = JSON.parse(text) as { $payload?: string };
    return parsed.$payload === undefined
      ? parsed
      : rsc.payloads.get(parsed.$payload)?.();
  },
  createFromFetch: async (response: Promise<Response>): Promise<unknown> => {
    const parsed = JSON.parse(await (await response).text()) as {
      $payload?: string;
    };
    return parsed.$payload === undefined
      ? parsed
      : rsc.payloads.get(parsed.$payload)?.();
  },
  createTemporaryReferenceSet: () => ({}),
  encodeReply: () => Promise.resolve(''),
  setServerCallback: (callback: ServerCallback) => {
    rsc.serverCallback = callback;
  },
}));

// location.reload は差し替えられない(Location は unforgeable)。
// 名前を付けた唯一の継ぎ目をここで見張る
vi.mock('./reload', () => ({ reloadDocument: vi.fn<() => void>() }));

connectAppRouter();

// このタブが読み込んだスクリプトと、タブを開いた後のデプロイが配るスクリプト
const RUNNING = '/assets/index-running.js';
const DEPLOYED = '/assets/index-deployed.js';

/** The payload the document arrived with: `/`, rendered for the client this tab runs. */
const documentPayload = (
  tree: ReactNode,
  rest: Partial<Payload> = {},
): Payload => ({
  pathname: '/',
  tree,
  client: RUNNING,
  ...rest,
});

const passThrough = globalThis.fetch;

// ペイロードは search を付けて頼まれる（search を読むページのため）ので、
// パスだけで見分ける
const urlOf = (input: RequestInfo | URL): URL =>
  new URL(String(input instanceof Request ? input.url : input), location.href);

const asksForPayload = (input: RequestInfo | URL): boolean =>
  urlOf(input).pathname.endsWith('/index.rsc');

// ページのペイロードとアクションの答えを、どちらもこの 1 枚で返すサーバー
const answerWith = (payload: Payload, status = 200): void => {
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input) && init?.method !== 'POST') {
      return passThrough(input, init);
    }
    return Promise.resolve(
      Response.json(payload, {
        status,
        headers: { 'content-type': 'text/x-component;charset=utf-8' },
      }),
    );
  });
};

// ペイロードを取りに行った fetch への答えを、テストごとに決める。
// 本物の fetch と同じく、ナビゲーションの signal を受け取る
const answerPayloadRequests = (
  answer: (signal: AbortSignal) => Promise<Response>,
): void => {
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input)) return passThrough(input, init);
    if (!(init?.signal instanceof AbortSignal)) {
      throw new TypeError('a payload request without a signal');
    }
    return answer(init.signal);
  });
};

const html = (status: number): Response =>
  new Response('<!doctype html><title>the host</title>', {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });

// ルーターが外れた後の、元の URL へ戻るあいだだけルーターを演じる
const interceptEverything = (event: NavigateEvent): void => {
  if (event.canIntercept) event.intercept();
};

// 決着したかどうかを、少し待ってから読む
const settledYet = (promise: Promise<unknown>): Promise<boolean> =>
  Promise.race([
    promise.then(
      () => true,
      () => true,
    ),
    new Promise<boolean>((resolve) => {
      setTimeout(() => {
        resolve(false);
      }, 20);
    }),
  ]);

// ルーターがブラウザに渡した遷移の行き先。文書を読み込むと試験の iframe ごと
// 消えるので、止めて記録する
let handedOver: string[] = [];
const catchHandOver = (event: NavigateEvent): void => {
  if (event.info !== DOCUMENT_HAND_OVER) return;
  handedOver.push(new URL(event.destination.url).pathname);
  event.preventDefault();
};

// 終わりを待たない遷移。中断されたりブラウザに渡されたりすると、URL を確定させる
// 前なら committed も AbortError で reject するので、未処理の失敗にしない
const currentIndex = (): number => navigation.currentEntry?.index ?? -1;

const unawaited = (result: NavigationResult): NavigationResult => {
  result.committed?.catch(() => undefined);
  result.finished?.catch(() => undefined);
  return result;
};

// 訪問者が取りかけの遷移をやめ、画面のページに留まる。URL はまだ画面のページ
// なので、同じ URL への置き換えが取りかけの遷移を中断させる
const stayPut = async (): Promise<void> => {
  await navigation.navigate(location.href, { history: 'replace' }).finished;
};

const serverCallback = (): ServerCallback => {
  if (rsc.serverCallback === undefined) {
    throw new Error('no server callback registered');
  }
  return rsc.serverCallback;
};

let home = '';

beforeEach(() => {
  home = location.href;
  handedOver = [];
  navigation.addEventListener('navigate', catchHandOver);
  rsc.imports = Promise.resolve();
  rsc.decoding = 0;
  rsc.payloads.clear();
});

afterEach(async () => {
  // AppRouter は同一オリジンの URL をすべて引き受けるので、外してから戻る
  await cleanup();
  vi.unstubAllGlobals();
  navigation.removeEventListener('navigate', catchHandOver);
  navigation.addEventListener('navigate', interceptEverything);
  try {
    await navigation.navigate(home, { history: 'replace' }).finished;
  } finally {
    navigation.removeEventListener('navigate', interceptEverything);
  }
});

describe('a client navigation', () => {
  it('renders the next page when its payload was rendered for the client this document runs', async () => {
    answerWith({ tree: 'next page', pathname: '/next', client: RUNNING });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await navigation.navigate('/next').finished;

    await expect.element(screen.getByText('next page')).toBeInTheDocument();
    expect(handedOver).toStrictEqual([]);
  });

  it('loads the URL as a document instead when its payload was rendered for a client deployed since', async () => {
    answerWith({ tree: 'next page', pathname: '/next', client: DEPLOYED });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await expect(
      unawaited(navigation.navigate('/next')).finished,
    ).rejects.toMatchObject({ name: 'AbortError' });

    expect(handedOver).toStrictEqual(['/next']);
    // 古いスクリプトには描けない木なので、描こうとしない
    expect(screen.container.textContent).toBe('first page');
  });

  it('leaves the document alone when the visitor moved on before that payload was read', async () => {
    answerWith({ tree: 'next page', pathname: '/next', client: DEPLOYED });
    let imported!: () => void;
    rsc.imports = new Promise((resolve) => {
      imported = resolve;
    });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );
    unawaited(navigation.navigate('/next'));
    await vi.waitFor(() => {
      expect(rsc.decoding).toBe(1);
    });

    // 本文は届き終え、読み解きが import を待っているうちにやめる
    await stayPut();
    imported();

    // 読み解きの続きはマイクロタスクで走りきる。その後のタスクで読む
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    expect(handedOver).toStrictEqual([]);
    expect(screen.container.textContent).toBe('first page');
  });

  it('renders the not-found page the server answered with a payload under 404, in place', async () => {
    answerWith(
      { tree: 'not found page', pathname: '/nowhere', client: RUNNING },
      404,
    );
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await navigation.navigate('/nowhere').finished;

    await expect
      .element(screen.getByText('not found page'))
      .toBeInTheDocument();
    expect(handedOver).toStrictEqual([]);
  });
});

describe('a client navigation the answer cannot complete in place', () => {
  it.each([
    ['its 404 page', 404],
    ['a page it serves under 200 for any URL', 200],
  ])(
    'loads the destination as a document when the host answers with %s',
    async (_, status) => {
      answerPayloadRequests(() => Promise.resolve(html(status)));
      const screen = await render(
        <AppRouter arrived={documentPayload('first page')} />,
      );

      await expect(
        unawaited(navigation.navigate('/next')).finished,
      ).rejects.toMatchObject({ name: 'AbortError' });

      // URL は画面のページのまま、行き先をブラウザが文書として読み込む
      expect(handedOver).toStrictEqual(['/next']);
      expect(location.href).toBe(home);
      expect(screen.container.textContent).toBe('first page');
    },
  );

  it('loads the destination as a document when the network fails', async () => {
    answerPayloadRequests(() =>
      Promise.reject(new TypeError('Failed to fetch')),
    );
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await expect(
      unawaited(navigation.navigate('/next')).finished,
    ).rejects.toMatchObject({ name: 'AbortError' });

    expect(handedOver).toStrictEqual(['/next']);
    expect(location.href).toBe(home);
    expect(screen.container.textContent).toBe('first page');
  });

  it('loads the destination as a document when the connection drops mid-payload', async () => {
    answerPayloadRequests(() =>
      Promise.resolve(
        new Response(
          new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(new TextEncoder().encode('{"tree":'));
              controller.error(new TypeError('network error'));
            },
          }),
          { headers: { 'content-type': 'text/x-component;charset=utf-8' } },
        ),
      ),
    );
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await expect(
      unawaited(navigation.navigate('/next')).finished,
    ).rejects.toMatchObject({ name: 'AbortError' });

    expect(handedOver).toStrictEqual(['/next']);
    expect(location.href).toBe(home);
    expect(screen.container.textContent).toBe('first page');
  });

  it('leaves the document alone when the visitor moved on while the payload was on its way', async () => {
    let requested = 0;
    // 本物の fetch と同じく、中断されたらその理由で reject する
    answerPayloadRequests((signal) => {
      requested += 1;
      return new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          reject(signal.reason as Error);
        });
      });
    });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );
    unawaited(navigation.navigate('/next'));
    await vi.waitFor(() => {
      expect(requested).toBe(1);
    });

    await stayPut();

    // 中断で reject した fetch はマイクロタスクで片付く。その後のタスクで読む
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    expect(handedOver).toStrictEqual([]);
    expect(screen.container.textContent).toBe('first page');
  });
});

describe("a redirect answering a page's payload", () => {
  it('is followed before the URL commits, in the one history entry the navigation adds', async () => {
    answerByPathname({
      '/old/index.rsc': () =>
        Promise.resolve(
          jsonResponse({
            tree: null,
            pathname: '/old',
            client: RUNNING,
            redirect: '/new',
          }),
        ),
      '/new/index.rsc': () =>
        Promise.resolve(
          jsonResponse({ tree: 'new page', pathname: '/new', client: RUNNING }),
        ),
    });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );
    const at = currentIndex();

    await navigation.navigate('/old').finished;

    await expect.element(screen.getByText('new page')).toBeInTheDocument();
    expect(location.pathname).toBe('/new');
    expect(navigation.currentEntry?.index).toBe(at + 1);
    expect(handedOver).toStrictEqual([]);
  });
});

describe("a Server Action's answer", () => {
  it('is applied, and its value handed back, when rendered for the client this document runs', async () => {
    answerWith({
      tree: 'after the action',
      pathname: '/',
      client: RUNNING,
      returnValue: 'saved',
    });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await expect(serverCallback()('action-id', [])).resolves.toBe('saved');

    await expect
      .element(screen.getByText('after the action'))
      .toBeInTheDocument();
    expect(reloadDocument).not.toHaveBeenCalled();
  });

  it('rejects the call, saying the status, when what answered it is no payload', async () => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve(new Response('request body too large', { status: 413 })),
    );
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await expect(serverCallback()('action-id', [])).rejects.toThrow(
      'framework: a Server Action was answered 413, with no payload',
    );
    expect(screen.container.textContent).toBe('first page');
  });

  it('is not applied, and the document loaded again, when rendered for a client deployed since', async () => {
    answerWith({
      tree: 'after the action',
      pathname: '/',
      client: DEPLOYED,
      returnValue: 'saved',
    });
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    const outcome = serverCallback()('action-id', []);

    await vi.waitFor(() => {
      expect(reloadDocument).toHaveBeenCalledTimes(1);
    });
    // 置き換わる文書に値を返してはいけない。「settle しない」は待ってみるしかない
    expect(await settledYet(outcome)).toBe(false);
    expect(screen.container.textContent).toBe('first page');
  });
});

const NEXT: Payload = { tree: 'next page', pathname: '/next', client: RUNNING };

const payloadResponse = (payload: Payload): Response =>
  Response.json(payload, {
    headers: { 'content-type': 'text/x-component;charset=utf-8' },
  });

// ペイロードの URL の search ごとに答えを変えるサーバー。頼まれた search を返す
const answerBySearch = (answer: (search: string) => Payload): string[] => {
  const asked: string[] = [];
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input)) return passThrough(input, init);
    const { search } = urlOf(input);
    asked.push(search);
    return Promise.resolve(payloadResponse(answer(search)));
  });
  return asked;
};

// ページのペイロードへの n 回目の GET に answer(n) で答え、何回来たかを数える。
// アクションの POST には、そのページを描き直した答えを返す
const countPayloadRequests = (
  answer: (nth: number, signal: AbortSignal) => Promise<Response> = () =>
    Promise.resolve(payloadResponse(NEXT)),
): (() => number) => {
  let requested = 0;
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') {
      return Promise.resolve(payloadResponse({ ...NEXT, pathname: '/' }));
    }
    if (!asksForPayload(input)) return passThrough(input, init);
    requested += 1;
    if (!(init?.signal instanceof AbortSignal)) {
      throw new TypeError('a payload request without a signal');
    }
    return answer(requested, init.signal);
  });
  return () => requested;
};

// 答えずに待ち、中断されたら本物の fetch と同じくその理由で reject する
const answerOnlyAnAbort = (
  _nth: number,
  signal: AbortSignal,
): Promise<Response> =>
  new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      reject(signal.reason as Error);
    });
  });

// 1 回目だけネットワークが落ちている
const offlineAtFirst = (nth: number): Promise<Response> =>
  nth === 1
    ? Promise.reject(new TypeError('offline'))
    : Promise.resolve(payloadResponse(NEXT));

const pointerOnto = (link: Element): void => {
  link.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
};

const intents: ReadonlyArray<[string, (link: Element) => void]> = [
  ['a pointer moves onto', pointerOnto],
  [
    'focus lands on',
    (link) => {
      link.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    },
  ],
  [
    'a press starts on',
    (link) => {
      link.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    },
  ],
];

const nextTask = (): Promise<unknown> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

describe('prefetching the page a link leads to', () => {
  it.each(intents)(
    'fetches the payload when %s a link, and the navigation renders it without asking again',
    async (_, intent) => {
      const requested = countPayloadRequests();
      const screen = await render(
        <AppRouter arrived={documentPayload(<a href="/next">next</a>)} />,
      );

      intent(screen.getByRole('link').element());
      await vi.waitFor(() => {
        expect(requested()).toBe(1);
      });
      await navigation.navigate('/next').finished;

      await expect.element(screen.getByText('next page')).toBeInTheDocument();
      expect(requested()).toBe(1);
    },
  );

  it('fetches a page once however many times its link is touched', async () => {
    const requested = countPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload(<a href="/next">next</a>)} />,
    );
    const link = screen.getByRole('link').element();

    for (const [, intent] of intents) intent(link);
    await nextTask();

    expect(requested()).toBe(1);
  });

  it('hands what it fetched to one navigation only — the next visit fetches afresh', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload(<a href="/next">next</a>)} />,
    );
    pointerOnto(screen.getByRole('link').element());
    await navigation.navigate('/next').finished;

    await navigation.back().finished;
    await navigation.navigate('/next').finished;

    // 行きと 2 度目の行きで 1 回ずつ。2 度目は取り直す。戻りが / を何回
    // 取るかは数えない: Firefox は iframe の中でだけ、戻る遷移の handler を
    // 2 回走らせる
    expect(
      requested.filter((pathname) => pathname === '/next/index.rsc'),
    ).toHaveLength(2);
  });

  it.each([
    [
      'a link that says so',
      () => (
        <a data-k8ordo-prefetch={false} href="/next">
          next
        </a>
      ),
    ],
    [
      'a link inside an element that says so',
      () => (
        <nav data-k8ordo-prefetch="false">
          <a href="/next">next</a>
        </nav>
      ),
    ],
    [
      'a link to another origin',
      () => <a href="https://example.com/next">next</a>,
    ],
    [
      'a link that opens another tab',
      () => (
        <a href="/next" target="_blank">
          next
        </a>
      ),
    ],
    [
      'a download',
      () => (
        <a download href="/next">
          next
        </a>
      ),
    ],
    ['a link to the page on screen', () => <a href="/?q=shoes">search</a>],
  ])('fetches nothing for %s', async (_, tree) => {
    const requested = countPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload(tree())} />,
    );
    const link = screen.getByRole('link').element();

    for (const [, intent] of intents) intent(link);
    await nextTask();

    expect(requested()).toBe(0);
  });

  it('fetches a link that opts back in inside an element that opted out', async () => {
    const requested = countPayloadRequests();
    const screen = await render(
      <AppRouter
        arrived={documentPayload(
          <nav data-k8ordo-prefetch={false}>
            <a data-k8ordo-prefetch href="/next">
              next
            </a>
          </nav>,
        )}
      />,
    );

    pointerOnto(screen.getByRole('link').element());
    await nextTask();

    expect(requested()).toBe(1);
  });

  it('drops what it fetched once a Server Action answers, which may have changed it', async () => {
    const requested = countPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload(<a href="/next">next</a>)} />,
    );
    pointerOnto(screen.getByRole('link').element());
    await nextTask();

    await serverCallback()('action-id', []);
    await navigation.navigate('/next').finished;

    expect(requested()).toBe(2);
  });

  it('asks again when the prefetch failed', async () => {
    const requested = countPayloadRequests(offlineAtFirst);
    const screen = await render(
      <AppRouter arrived={documentPayload(<a href="/next">next</a>)} />,
    );
    pointerOnto(screen.getByRole('link').element());
    await nextTask();

    await navigation.navigate('/next').finished;

    await expect.element(screen.getByText('next page')).toBeInTheDocument();
    expect(requested()).toBe(2);
    expect(handedOver).toStrictEqual([]);
  });

  it('cancels the prefetch a navigation took once that navigation is overtaken, and reloads nothing', async () => {
    let cancelled = false;
    const requested = countPayloadRequests((nth, signal) => {
      signal.addEventListener('abort', () => {
        cancelled = true;
      });
      return answerOnlyAnAbort(nth, signal);
    });
    const screen = await render(
      <AppRouter
        arrived={documentPayload(
          // 動かしていない本物のポインタは (0, 0) にあり、左上に描いたリンクに
          // 重なる。遷移のあとで Chromium がホバーを計算し直すと本物の
          // pointerover が届き、先読みを正しくやり直す。数えたいのは遷移が
          // 頼んだものだけなので、本物のポインタはリンクに当てない
          <a href="/next" style={{ pointerEvents: 'none' }}>
            next
          </a>,
        )}
      />,
    );
    pointerOnto(screen.getByRole('link').element());
    unawaited(navigation.navigate('/next'));

    await stayPut();
    await nextTask();

    expect(requested()).toBe(1);
    expect(cancelled).toBe(true);
    expect(handedOver).toStrictEqual([]);
    expect(screen.container.textContent).toBe('next');
  });

  it('fetches nothing for the links on screen under a coarse pointer — each would be a render', async () => {
    pointer('coarse');
    const requested = countPayloadRequests();
    await render(
      <AppRouter
        arrived={documentPayload(
          <a href="/next" style={{ pointerEvents: 'none' }}>
            next
          </a>,
        )}
      />,
    );

    await twoFrames();

    expect(requested()).toBe(0);
  });
});

// ペイロードを取りに来た pathname を順に集め、どれにも NEXT で答える
const recordPayloadRequests = (): string[] => {
  const requested: string[] = [];
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(
      String(input instanceof Request ? input.url : input),
      location.href,
    );
    if (!url.pathname.endsWith('/index.rsc')) return passThrough(input, init);
    requested.push(url.pathname);
    return Promise.resolve(
      Response.json(
        {
          tree: 'next page',
          pathname: '/next',
          client: RUNNING,
        },
        { headers: { 'content-type': 'text/x-component;charset=utf-8' } },
      ),
    );
  });
  return requested;
};

describe('under a base', () => {
  beforeEach(() => {
    vi.stubEnv('BASE_URL', '/site/');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('fetches the payload that sits beside the page under the base', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    await navigation.navigate('/site/next').finished;

    await expect.element(screen.getByText('next page')).toBeInTheDocument();
    expect(requested).toStrictEqual(['/site/next/index.rsc']);
  });

  it('leaves a URL outside the base to the browser', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );

    // 引き受けなければ文書の読み込みになってテストが落ちるので、ここでは
    // テストがルーターを演じる。引き受けなかったことは、取りに行かないことで見る
    navigation.addEventListener('navigate', interceptEverything);
    try {
      await navigation.navigate('/elsewhere').finished;
    } finally {
      navigation.removeEventListener('navigate', interceptEverything);
    }

    expect(requested).toStrictEqual([]);
    expect(screen.container.textContent).toBe('first page');
  });

  it('fetches a link below the base ahead, at the payload beside its page', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload(<a href="/site/next">next</a>)} />,
    );

    pointerOnto(screen.getByRole('link').element());
    await nextTask();

    expect(requested).toStrictEqual(['/site/next/index.rsc']);
  });

  it('fetches nothing ahead for a link outside the base', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter
        arrived={documentPayload(<a href="/elsewhere">elsewhere</a>)}
      />,
    );

    pointerOnto(screen.getByRole('link').element());
    await nextTask();

    expect(requested).toStrictEqual([]);
  });
});

describe('a page that reads the search', () => {
  // 本文は JSON で運ぶので、木は文字列にする
  const searched = (search: string): Payload => ({
    tree: `results for ${search}`,
    pathname: '/',
    client: RUNNING,
    search,
  });

  it('is loaded again, with the new search, when a navigation moves it', async () => {
    const asked = answerBySearch(searched);
    const screen = await render(
      <AppRouter
        arrived={documentPayload('first', {
          pathname: location.pathname,
          search: location.search,
        })}
      />,
    );

    await navigation.navigate(`${location.pathname}?q=shoes`, {
      history: 'replace',
    }).finished;

    await expect
      .element(screen.getByText('results for ?q=shoes'))
      .toBeInTheDocument();
    expect(asked).toStrictEqual(['?q=shoes']);
  });

  it('is left alone by a navigation that keeps its search', async () => {
    const requested = countPayloadRequests();
    await render(
      <AppRouter
        arrived={documentPayload(<p>first</p>, {
          pathname: location.pathname,
          search: location.search,
        })}
      />,
    );

    await navigation.navigate(location.href, { history: 'replace' }).finished;

    expect(requested()).toBe(0);
  });

  it('leaves a page that does not read the search alone when it moves', async () => {
    const requested = countPayloadRequests();
    await render(
      <AppRouter
        arrived={documentPayload(<p>first</p>, { pathname: location.pathname })}
      />,
    );

    await navigation.navigate(`${location.pathname}?q=shoes`, {
      history: 'replace',
    }).finished;

    expect(requested()).toBe(0);
  });
});

// 殻の fallback.tsx がブラウザで描くもの。値を URL から読み、データに無ければ
// notFound() と言う。データはテストが持つ
const posts = new Set<string>();

function PostFromUrl(): ReactNode {
  const id = usePathname().split('/').at(-1) ?? '';
  if (!posts.has(id)) notFound();
  return <p>post {id}</p>;
}

// テストが error.tsx の代わりに置く境界
class Errors extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? 'error.tsx' : this.props.children;
  }
}

const shellTree = (leaf: ReactNode = <PostFromUrl />): ReactNode => (
  <Errors>
    <FallbackBoundary>{leaf}</FallbackBoundary>
  </Errors>
);

// /posts/:id の殻のペイロード。読み解くたびに同じ形の新しい木を返す
const SHELL = { $payload: 'shell' };
const shellPayload = (notFoundTree: ReactNode = 'nothing here'): Payload => ({
  tree: shellTree(),
  notFound: notFoundTree,
  pathname: '/posts/!fallback',
  client: RUNNING,
});

const jsonResponse = (body: unknown): Response =>
  Response.json(body, {
    headers: { 'content-type': 'text/x-component;charset=utf-8' },
  });

// ページのペイロードを pathname ごとに答える。答えを待たせたいものは
// 約束で渡す
const answerByPathname = (
  answers: Record<string, () => Promise<Response>>,
): void => {
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input)) return passThrough(input, init);
    const answer = answers[urlOf(input).pathname];
    if (answer === undefined) {
      throw new Error(`no answer for ${urlOf(input).pathname}`);
    }
    return answer();
  });
};

const held = (): {
  readonly answer: () => Promise<Response>;
  readonly release: (response: Response) => void;
} => {
  const { promise, resolve } = Promise.withResolvers<Response>();
  return { answer: () => promise, release: resolve };
};

const renderRouter = (tree: ReactNode = 'first page') =>
  render(<AppRouter arrived={documentPayload(tree)} />, {
    createRootOptions: { onCaughtError: reportCaught },
  });

describe('a shell', () => {
  let errors: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    posts.clear();
    posts.add('3');
    rsc.payloads.set('shell', () => shellPayload());
    errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    errors.mockRestore();
  });

  it('shows the not-found its payload carries in place when its fallback.tsx says notFound()', async () => {
    answerByPathname({
      '/posts/999/index.rsc': () => Promise.resolve(jsonResponse(SHELL)),
    });
    const screen = await renderRouter();

    await navigation.navigate('/posts/999').finished;

    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('nothing here');
    });
    expect(location.pathname).toBe('/posts/999');
    expect(handedOver).toStrictEqual([]);
    expect(errors).not.toHaveBeenCalled();
  });

  it('hands anything else it throws on to error.tsx', async () => {
    rsc.payloads.set('shell', () => ({
      ...shellPayload(),
      tree: shellTree(<Broken />),
    }));
    answerByPathname({
      '/posts/3/index.rsc': () => Promise.resolve(jsonResponse(SHELL)),
    });
    const screen = await renderRouter();

    await navigation.navigate('/posts/3').finished;

    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('error.tsx');
    });
    expect(handedOver).toStrictEqual([]);
  });

  it('hands a notFound() on to error.tsx when the payload carries no not-found', async () => {
    rsc.payloads.set('shell', () => ({
      ...shellPayload(),
      notFound: undefined,
    }));
    answerByPathname({
      '/posts/999/index.rsc': () => Promise.resolve(jsonResponse(SHELL)),
    });
    const screen = await renderRouter();

    await navigation.navigate('/posts/999').finished;

    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('error.tsx');
    });
  });

  it('renders the next value of the same shell once its navigation applies, keeping the value on screen meanwhile', async () => {
    const next = held();
    answerByPathname({
      '/posts/3/index.rsc': () => Promise.resolve(jsonResponse(SHELL)),
      '/posts/4/index.rsc': next.answer,
    });
    const screen = await renderRouter();
    await navigation.navigate('/posts/3').finished;
    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('post 3');
    });
    const inserted: string[] = [];
    const observer = new MutationObserver(() => {
      inserted.push(screen.container.textContent);
    });
    observer.observe(screen.container, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    // URL は読み終えるまで 3 のまま。画面の殻は 3 を読み続け、notFound() と言わない
    const arrived = navigation.navigate('/posts/4').finished;
    await nextTask();
    expect(location.pathname).toBe('/posts/3');
    expect(screen.container.textContent).toBe('post 3');
    posts.add('4');
    next.release(jsonResponse(SHELL));
    await arrived;

    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('post 4');
    });
    observer.disconnect();
    expect(inserted).not.toContain('nothing here');
  });

  it('shows no not-found while a navigation to another page is under way', async () => {
    const about = held();
    answerByPathname({
      '/posts/3/index.rsc': () => Promise.resolve(jsonResponse(SHELL)),
      '/about/index.rsc': about.answer,
    });
    const screen = await renderRouter();
    await navigation.navigate('/posts/3').finished;
    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('post 3');
    });
    const inserted: string[] = [];
    const observer = new MutationObserver(() => {
      inserted.push(screen.container.textContent);
    });
    observer.observe(screen.container, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const arrived = navigation.navigate('/about').finished;
    await nextTask();
    expect(location.pathname).toBe('/posts/3');
    expect(screen.container.textContent).toBe('post 3');
    about.release(
      jsonResponse({ tree: 'about page', pathname: '/about', client: RUNNING }),
    );
    await arrived;

    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('about page');
    });
    observer.disconnect();
    expect(inserted).not.toContain('nothing here');
    expect(inserted).not.toContain('error.tsx');
  });

  it('leaves a newer page alone when a swap is asked for after it applied', async () => {
    const shown: Array<(() => boolean) | null> = [];
    rsc.payloads.set('shell', () => ({
      ...shellPayload(),
      tree: shellTree(
        <Remember
          onShow={(show) => {
            shown.push(show);
          }}
        />,
      ),
    }));
    answerByPathname({
      '/posts/3/index.rsc': () => Promise.resolve(jsonResponse(SHELL)),
      '/next/index.rsc': () => Promise.resolve(jsonResponse(NEXT)),
    });
    const screen = await renderRouter();
    await navigation.navigate('/posts/3').finished;
    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('post 3');
    });
    const stale = shown.at(-1);
    expect(stale).toBeTypeOf('function');

    await navigation.navigate('/next').finished;
    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('next page');
    });
    (stale as () => boolean)();
    await nextTask();

    expect(screen.container.textContent).toBe('next page');
  });

  it('keeps the request of the shell its not-found came with', async () => {
    const signalOf = answerHeldOpen(SHELL);
    const screen = await renderRouter();

    await navigation.navigate('/posts/999').finished;
    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('nothing here');
    });
    await nextTask();

    expect(signalOf()?.aborted).toBe(false);
  });
});

// @k8ordo/state はこの context で、ページの状態を画面の木に結ぶ
function TreeProbe({ id }: { id: string }): ReactNode {
  return <span data-testid={id}>{use(TreePathname)}</span>;
}

const textOf = (id: string): string | null | undefined =>
  document.querySelector(`[data-testid="${id}"]`)?.textContent;

describe('the pathname a tree is applied for', () => {
  const first = (): string => normalizePathname(new URL(home).pathname);

  it('stays the one the tree on screen was applied for until the next tree is, while the URL names the next page', async () => {
    // 当てた木が描き終わるまでのあいだも、画面には前の木が残る
    const drawn = Promise.withResolvers<undefined>();
    function Later(): ReactNode {
      use(drawn.promise);
      return <TreeProbe id="next" />;
    }
    rsc.payloads.set('next', () => ({
      tree: <Later />,
      pathname: '/next',
      client: RUNNING,
    }));
    const next = held();
    answerByPathname({ '/next/index.rsc': next.answer });
    await render(
      <AppRouter arrived={documentPayload(<TreeProbe id="first" />)} />,
    );
    await vi.waitFor(() => {
      expect(textOf('first')).toBe(first());
    });

    const going = navigation.navigate('/next');
    next.release(jsonResponse({ $payload: 'next' }));
    await going.committed;
    expect(location.pathname).toBe('/next');
    expect(textOf('first')).toBe(first());
    await nextTask();
    expect(textOf('first')).toBe(first());

    drawn.resolve(undefined);
    await going.finished;
    expect(textOf('next')).toBe('/next');
  });

  it('names the page a Server Action was posted to for the tree its answer applies', async () => {
    rsc.payloads.set('answer', () => ({
      tree: <TreeProbe id="answer" />,
      pathname: '/',
      client: RUNNING,
      returnValue: 'saved',
    }));
    answerWith({ $payload: 'answer' } as unknown as Payload);
    await render(
      <AppRouter arrived={documentPayload(<TreeProbe id="first" />)} />,
    );

    await expect(serverCallback()('action-id', [])).resolves.toBe('saved');

    await vi.waitFor(() => {
      expect(textOf('answer')).toBe(first());
    });
  });
});

describe('the pages the visitor is shown', () => {
  let told: string[] = [];
  function Reporter(): ReactNode {
    usePageView(({ url, navigationType }) => {
      told = [...told, `${navigationType} ${url.pathname}${url.search}`];
    });
    return null;
  }
  beforeEach(() => {
    told = [];
  });

  // 文書の読み込みの種類は iframe ではエンジンで違うので、URL だけを比べる
  const urls = (): string[] => told.map((show) => show.split(' ')[1] ?? '');

  it('tells usePageView below it about the document’s page and each page a navigation shows', async () => {
    rsc.payloads.set('next', () => ({
      tree: <Reporter />,
      pathname: '/next',
      client: RUNNING,
    }));
    answerByPathname({
      '/next/index.rsc': () =>
        Promise.resolve(jsonResponse({ $payload: 'next' })),
    });
    const { pathname, search } = new URL(home);
    await render(<AppRouter arrived={documentPayload(<Reporter />)} />);
    await vi.waitFor(() => {
      expect(urls()).toStrictEqual([`${pathname}${search}`]);
    });

    await navigation.navigate('/next').finished;

    await vi.waitFor(() => {
      expect(told.slice(1)).toStrictEqual(['push /next']);
    });
  });

  it('tells nothing when a page that reads the search is loaded again for a new one', async () => {
    const { pathname } = location;
    rsc.payloads.set('again', () => ({
      tree: <Reporter />,
      pathname,
      client: RUNNING,
      search: '?q=shoes',
    }));
    rsc.payloads.set('next', () => ({
      tree: <Reporter />,
      pathname: '/next',
      client: RUNNING,
    }));
    answerByPathname({
      [`${pathname.replace(/\/$/u, '')}/index.rsc`]: () =>
        Promise.resolve(jsonResponse({ $payload: 'again' })),
      '/next/index.rsc': () =>
        Promise.resolve(jsonResponse({ $payload: 'next' })),
    });
    await render(
      <AppRouter
        arrived={documentPayload(<Reporter />, {
          pathname,
          search: location.search,
        })}
      />,
    );
    await vi.waitFor(() => {
      expect(told).toHaveLength(1);
    });

    await navigation.navigate(`${pathname}?q=shoes`, { history: 'replace' })
      .finished;
    await navigation.navigate('/next').finished;

    await vi.waitFor(() => {
      expect(told.slice(1)).toStrictEqual(['push /next']);
    });
  });
});

describe('a page still streaming in', () => {
  it('keeps its request when it is applied right after the page before it went on screen', async () => {
    const signalOf = answerEachHeldOpen();
    rsc.payloads.set('/a/index.rsc', () => ({
      tree: <LeavesOnceShown to="/b" />,
      pathname: '/a',
      client: RUNNING,
    }));
    rsc.payloads.set('/b/index.rsc', () => ({
      tree: (
        <>
          page b
          <Suspense fallback={null}>
            <StillToCome on={signalOf('/b/index.rsc')} />
          </Suspense>
        </>
      ),
      pathname: '/b',
      client: RUNNING,
    }));
    const screen = await renderRouter();

    unawaited(navigation.navigate('/a'));

    await vi.waitFor(() => {
      expect(screen.container.textContent).toBe('page b');
    });
    // 置き換えられたページの分は、次のページが画面に出たら取り消される。
    // WebKit ではその effect が次のタスクより後に回ることがあるので、取り消し
    // まで待ってから、次のページの分が残っていることを確かめる
    await vi.waitFor(() => {
      expect(signalOf('/a/index.rsc')?.aborted).toBe(true);
    });
    expect(signalOf('/b/index.rsc')?.aborted).toBe(false);
    expect(handedOver).toStrictEqual([]);
  });
});

// 画面に出たところで、訪問者が次のページへ移るページ。それを画面に出した
// コミットが React の持ち時間（5ms）を使い切るので、React は手を返し、
// コミットの passive effect は次のタスクに回る。次のページはその前に当たる。
// 負荷の高いマシンで、データを待つページの本体が届いた直後にクリックが
// 来たときの順番
function LeavesOnceShown({ to }: { to: string }): ReactNode {
  useLayoutEffect(() => {
    unawaited(navigation.navigate(to));
    const start = performance.now();
    while (performance.now() - start < 20) {
      // コミットを長引かせる
    }
  }, [to]);
  return 'page a';
}

// ペイロードの頭のあとで、同じリクエストに乗って届く部分。リクエストが
// 取り消されると、届くはずだった所に中断が投げられる（Flight がそうする）
const stillToCome = new WeakMap<AbortSignal, Promise<never>>();
function StillToCome({ on }: { on: AbortSignal | undefined }): ReactNode {
  if (on === undefined) throw new Error('the request was not made');
  return use(
    stillToCome.getOrInsertComputed(
      on,
      () =>
        new Promise<never>((_resolve, reject) => {
          on.addEventListener('abort', () => {
            reject(on.reason as Error);
          });
        }),
    ),
  );
}

// どのページのペイロードにも、頭だけを届けて残りは届く途中のままにする。
// ペイロードは rsc.payloads にその URL の pathname で置く。頼まれたリクエストの
// signal を pathname ごとに返す
function answerEachHeldOpen(): (pathname: string) => AbortSignal | undefined {
  const signals = new Map<string, AbortSignal>();
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input)) return passThrough(input, init);
    const { pathname } = urlOf(input);
    if (init?.signal instanceof AbortSignal) signals.set(pathname, init.signal);
    return Promise.resolve(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(
              new TextEncoder().encode(JSON.stringify({ $payload: pathname })),
            );
          },
        }),
        { headers: { 'content-type': 'text/x-component;charset=utf-8' } },
      ),
    );
  });
  return (pathname) => signals.get(pathname);
}

function Broken(): ReactNode {
  throw new Error('broken');
}

// 描かれた殻が受け取った、その場で not-found を出す関数をテストに渡す
function Remember({
  onShow,
}: {
  onShow: (show: (() => boolean) | null) => void;
}): ReactNode {
  onShow(use(ShowNotFound));
  return <PostFromUrl />;
}

// ペイロードの頭だけを届け、残りはまだ同じリクエストで届く途中のままにする。
// そのリクエストの signal を返す
function answerHeldOpen(body: unknown): () => AbortSignal | undefined {
  let signal: AbortSignal | undefined;
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input)) return passThrough(input, init);
    signal = init?.signal ?? undefined;
    return Promise.resolve(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(JSON.stringify(body)));
          },
        }),
        { headers: { 'content-type': 'text/x-component;charset=utf-8' } },
      ),
    );
  });
  return () => signal;
}

// 主なポインタの細かさを決める。(pointer: coarse) の問い合わせだけを、決めた
// 答えになる問い合わせに替える
const realMatchMedia = globalThis.matchMedia.bind(globalThis);
const pointer = (kind: 'coarse' | 'fine'): void => {
  vi.stubGlobal('matchMedia', (query: string) =>
    realMatchMedia(
      query === '(pointer: coarse)'
        ? kind === 'coarse'
          ? 'all'
          : 'not all'
        : query,
    ),
  );
};

// IntersectionObserver の知らせは描画のあとに来る。2 フレーム待つ
const twoFrames = (): Promise<unknown> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });

// ペイロードを頼んだ優先度を順に集め、どれにも NEXT で答える
const recordPriorities = (): Array<RequestPriority | undefined> => {
  const asked: Array<RequestPriority | undefined> = [];
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (!asksForPayload(input)) return passThrough(input, init);
    asked.push(init?.priority);
    return Promise.resolve(payloadResponse(NEXT));
  });
  return asked;
};

// ビルドの書いた部品の一覧を返し、ページのペイロードには NEXT で答えるホスト。
// 一覧を読み終えたかと、ペイロードを頼まれたときに file が張られていたかを返す
const answerListing = (
  listed: { files: string[]; pages: Record<string, number[]> },
  file: string,
): { read: boolean; linkedWhenAsked: boolean | undefined } => {
  const host = {
    read: false,
    linkedWhenAsked: undefined as boolean | undefined,
  };
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (urlOf(input).pathname === '/client-files.json') {
      const response = Response.json(listed);
      const parse = response.json.bind(response);
      response.json = async () => {
        const parsed: unknown = await parse();
        host.read = true;
        return parsed;
      };
      return Promise.resolve(response);
    }
    if (!asksForPayload(input)) return passThrough(input, init);
    host.linkedWhenAsked =
      document.head.querySelector(`link[href="${file}"]`) !== null;
    return Promise.resolve(payloadResponse(NEXT));
  });
  return host;
};

// 部品の一覧を release まで返さず、ペイロードを頼まれたときに file の link が
// どの優先度で張られていたかを集めるホスト。ペイロードには NEXT で答える
const answerListingLater = (
  listed: { files: string[]; pages: Record<string, number[]> },
  file: string,
): { priorities: Array<string | undefined>; release: () => void } => {
  const listing = Promise.withResolvers<undefined>();
  const priorities: Array<string | undefined> = [];
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    if (urlOf(input).pathname === '/client-files.json') {
      return listing.promise.then(() => Response.json(listed));
    }
    if (!asksForPayload(input)) return passThrough(input, init);
    priorities.push(
      document.head.querySelector<HTMLLinkElement>(`link[href="${file}"]`)
        ?.fetchPriority,
    );
    return Promise.resolve(payloadResponse(NEXT));
  });
  return {
    priorities,
    release: () => {
      listing.resolve(undefined);
    },
  };
};

// pathname のペイロードの要求を、中止されるまで開けておくホスト。要求の
// signal を集め、ほかのページには NEXT で答える
const holdOpen = (pathname: string): AbortSignal[] => {
  const signals: AbortSignal[] = [];
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    const signal = init?.signal;
    if (urlOf(input).pathname !== pathname || !signal) {
      return asksForPayload(input)
        ? Promise.resolve(payloadResponse(NEXT))
        : passThrough(input, init);
    }
    signals.push(signal);
    return new Promise<Response>((_resolve, reject) => {
      signal.addEventListener('abort', () => {
        reject(signal.reason as Error);
      });
    });
  });
  return signals;
};

// AppRouter の外に置くリンク。ページが替わっても画面に残る
const linkOutsideTheTree = (href: string): HTMLAnchorElement => {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = href;
  link.style.pointerEvents = 'none';
  document.body.prepend(link);
  return link;
};

describe('under a static build', () => {
  beforeEach(() => {
    vi.stubEnv('K8ORDO_MODE', 'static');
    vi.stubEnv('DEV', false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    for (const link of document.head.querySelectorAll(
      'link[href^="/listed-app/"]',
    )) {
      link.remove();
    }
  });

  it('goes back to the page the document arrived as without asking for it', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );
    await navigation.navigate('/next').finished;

    await navigation.back().finished;

    await expect.element(screen.getByText('first page')).toBeInTheDocument();
    expect(requested).toStrictEqual(['/next/index.rsc']);
  });

  it('shows a page visited before without asking for it again', async () => {
    const requested = recordPayloadRequests();
    const screen = await render(
      <AppRouter arrived={documentPayload('first page')} />,
    );
    await navigation.navigate('/next').finished;
    await navigation.back().finished;

    await navigation.navigate('/next').finished;

    await expect.element(screen.getByText('next page')).toBeInTheDocument();
    expect(requested).toStrictEqual(['/next/index.rsc']);
  });

  it('lets the request of a page it left run on, so the page comes back whole', async () => {
    const signalOf = answerEachHeldOpen();
    rsc.payloads.set('/a/index.rsc', () => ({
      tree: (
        <>
          page a
          <Suspense fallback={null}>
            <StillToCome on={signalOf('/a/index.rsc')} />
          </Suspense>
        </>
      ),
      pathname: '/a',
      client: RUNNING,
    }));
    rsc.payloads.set('/b/index.rsc', () => ({
      tree: 'page b',
      pathname: '/b',
      client: RUNNING,
    }));
    const screen = await renderRouter();
    await navigation.navigate('/a').finished;

    await navigation.navigate('/b').finished;
    await expect.element(screen.getByText('page b')).toBeInTheDocument();
    await twoFrames();

    expect(signalOf('/a/index.rsc')?.aborted).toBe(false);
  });

  it('fetches the links on screen ahead under a coarse pointer, at low priority', async () => {
    pointer('coarse');
    const priorities = recordPriorities();

    // 本物のポインタは (0, 0) にあり、Linux では左上のリンクに本物の
    // pointerover が届いて、先にホバーの先読みが走る
    await render(
      <AppRouter
        arrived={documentPayload(
          <a href="/next" style={{ pointerEvents: 'none' }}>
            next
          </a>,
        )}
      />,
    );

    await vi.waitFor(
      () => {
        expect(priorities).toStrictEqual(['low']);
      },
      { timeout: IN_VIEW_DWELL + 2000 },
    );
  });

  it('fetches a page on screen ahead once its files are listed, and links them at low priority', async () => {
    pointer('coarse');
    const host = answerListingLater(
      { files: ['/listed-app/next.js'], pages: { '/next/index.rsc': [0] } },
      '/listed-app/next.js',
    );
    await render(
      <AppRouter
        arrived={documentPayload(
          <a href="/next" style={{ pointerEvents: 'none' }}>
            next
          </a>,
        )}
      />,
    );
    await new Promise((resolve) => {
      setTimeout(resolve, IN_VIEW_DWELL + 200);
    });
    const beforeTheList = [...host.priorities];

    host.release();

    expect(beforeTheList).toStrictEqual([]);
    await vi.waitFor(() => {
      expect(host.priorities).toStrictEqual(['low']);
    });
  });

  it('gives the connection over to a navigation, asking again for the page on screen it called off once the next page shows', async () => {
    pointer('coarse');
    const signals = holdOpen('/elsewhere/index.rsc');
    const kept = linkOutsideTheTree('/elsewhere');
    try {
      await render(<AppRouter arrived={documentPayload('first page')} />);
      await vi.waitFor(
        () => {
          expect(signals).toHaveLength(1);
        },
        { timeout: IN_VIEW_DWELL + 2000 },
      );

      await navigation.navigate('/next').finished;

      expect(signals[0]?.aborted).toBe(true);
      await vi.waitFor(() => {
        expect(signals).toHaveLength(2);
      });
    } finally {
      kept.remove();
    }
  });

  it('leaves the links on screen to a pointer’s intent under a fine pointer', async () => {
    pointer('fine');
    const requested = countPayloadRequests();
    const screen = await render(
      <AppRouter
        arrived={documentPayload(
          <a href="/next" style={{ pointerEvents: 'none' }}>
            next
          </a>,
        )}
      />,
    );
    await twoFrames();
    const beforeIntent = requested();

    pointerOnto(screen.getByRole('link').element());

    expect(beforeIntent).toBe(0);
    await vi.waitFor(() => {
      expect(requested()).toBe(1);
    });
  });

  it('links the files its build listed for a page before asking for the page', async () => {
    const host = answerListing(
      { files: ['/listed-app/next.js'], pages: { '/next/index.rsc': [0] } },
      '/listed-app/next.js',
    );
    // 一覧を読む前に本物のポインタのホバーで先読みが走らないよう、当てない
    const screen = await render(
      <AppRouter
        arrived={documentPayload(
          <a href="/next" style={{ pointerEvents: 'none' }}>
            next
          </a>,
        )}
      />,
    );
    await vi.waitFor(() => {
      expect(host.read).toBe(true);
    });
    await nextTask();

    pointerOnto(screen.getByRole('link').element());

    await vi.waitFor(() => {
      expect(host.linkedWhenAsked).toBe(true);
    });
  });
});
