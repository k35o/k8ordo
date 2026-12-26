import { AsyncLocalStorage } from 'node:async_hooks';

import { createCookies, parseCookies } from './cookies';
import type { Cookies } from './cookies';
import type { ServerErrorHandler } from './route-files';

/**
 * What is running for the request: a `guard.ts`, a `route.ts`, a Server
 * Action, or the render. Every phase reads the request; only what answers
 * it writes the response. A page is a render, and a render that wrote the
 * response would be a second handler.
 */
export type Phase = 'guard' | 'route' | 'action' | 'render';

/** What the final response carries beyond what answered it. */
type Outgoing = {
  readonly headers: Headers;
  /** The `Set-Cookie` lines the request's jar has to say. */
  readonly cookies: () => readonly string[];
};

/**
 * What whoever calls the handler hands it beside the request: the host's own
 * `waitUntil`, where it has one. A Worker's `ctx` fits as it is, and so does
 * `{ waitUntil }` around a function a host exports.
 */
export type HandlerContext = {
  /** Keeps the host running until `promise` settles. */
  readonly waitUntil?: (promise: Promise<unknown>) => void;
};

type Scope = {
  readonly request: Request;
  readonly host: HandlerContext;
  readonly phase: Phase;
  readonly cookies: Cookies;
  /** The same cookies, as the render reads them: writing refuses by name. */
  readonly renderCookies: Cookies;
  readonly currentCookies: () => ReadonlyMap<string, string>;
  readonly outgoing: Outgoing;
  /** What this answer's inline scripts are signed with. */
  readonly nonce: string;
  readonly toldErrors: Set<unknown>;
};

const storage = new AsyncLocalStorage<Scope>();

const shared = new AsyncLocalStorage<true>();
// モジュールが読まれるのは、どのリクエストにも答えていないとき。その文脈に戻せば、
// i18n の locale のように、ここの知らないリクエストごとの値も残らない
const outside = AsyncLocalStorage.snapshot();

/**
 * Runs `fn` in no request: what it answers is kept for every visitor, so
 * reading one visitor's request in it throws by name.
 */
export const outsideRequest = <T>(fn: () => T): T =>
  outside(() => shared.run(true, fn));

const refuseShared = (caller: string): void => {
  if (shared.getStore() === undefined) return;
  throw new Error(
    `${caller} belongs to one request, and what cached() keeps is handed to every visitor — read it before the call, and pass what it says as an argument`,
  );
};

/** For `plugLocaleSource`: the locale is the request's too. */
export const refuseSharedLocale = (): undefined => {
  refuseShared('the current locale');
};

// CSP は nonce に 128 ビット以上の乱数を求める
const freshNonce = (): string =>
  crypto.getRandomValues(new Uint8Array(16)).toBase64();

const POLICY = 'content-security-policy';

// ページのポリシーはフレームワークが書き、アプリは framework({ csp }) で足す。
// guard が別に書くと、どちらのポリシーが送られるかが答えごとに変わる
class ResponseHeaders extends Headers {
  override append(name: string, value: string): void {
    refusePolicy(name);
    super.append(name, value);
  }

  override set(name: string, value: string): void {
    refusePolicy(name);
    super.set(name, value);
  }
}

const refusePolicy = (name: string): void => {
  if (name.toLowerCase() !== POLICY) return;
  throw new TypeError(
    "responseHeaders(): the Content-Security-Policy is the framework's — add sources to it with framework({ csp }) in vite.config.ts",
  );
};

// 描画は応答を書かない。読むことはできるので、書いたときだけ名前つきで断る
const refuseInRender =
  (method: 'set' | 'delete') =>
  (name: string): never => {
    throw new Error(
      `cookies().${method}: a page is a render, and a render does not write the response — ${method} the cookie ${JSON.stringify(name)} from a guard.ts, a route.ts or a Server Action`,
    );
  };

/**
 * Runs `fn` as the handling of `request`, starting in the render, with what
 * the handler's caller handed it as `host`.
 */
export const withRequest = <T>(
  request: Request,
  fn: () => T,
  host: HandlerContext = {},
): T => {
  const jar = createCookies(
    parseCookies(request.headers.get('cookie')),
    new URL(request.url),
  );
  return storage.run(
    {
      request,
      host,
      phase: 'render',
      cookies: jar.cookies,
      renderCookies: {
        get: jar.cookies.get,
        has: jar.cookies.has,
        set: refuseInRender('set'),
        delete: refuseInRender('delete'),
      },
      currentCookies: jar.current,
      outgoing: { headers: new ResponseHeaders(), cookies: jar.lines },
      nonce: freshNonce(),
      toldErrors: new Set(),
    },
    fn,
  );
};

let onError: ServerErrorHandler | null = null;

export const tellErrorsTo = (handler: ServerErrorHandler | null): void => {
  onError = handler;
};

const tellIn = async (scope: Scope, error: unknown): Promise<void> => {
  const { request, toldErrors } = scope;
  if (onError === null || toldErrors.has(error)) return;
  toldErrors.add(error);
  const handler = onError;
  try {
    await storage.run(scope, () => handler(error, { request }));
  } catch (failure) {
    // 受け口の失敗を受け口に渡すと、いつまでも終わらない
    console.error('k8ordo: src/on-error.server.ts failed', failure);
  }
};

/**
 * Tells the application of the errors of the request in progress. Taken as
 * the work starts, not where it fails: a stream is read in the context of
 * whoever reads it, which is in no request.
 */
export const errorTeller = (): {
  readonly tell: (error: unknown) => void;
  readonly alreadyTold: (error: unknown) => void;
} => {
  const scope = storage.getStore();
  return {
    tell: (error) => {
      if (scope === undefined) return;
      const telling = tellIn(scope, error);
      scope.host.waitUntil?.(telling);
    },
    alreadyTold: (error) => {
      scope?.toldErrors.add(error);
    },
  };
};

/**
 * The cookies of the request in progress as the render reads them: what it
 * carried, with what a guard or a Server Action set or deleted before.
 */
export const currentCookies = (): ReadonlyMap<string, string> => {
  const scope = storage.getStore();
  if (scope === undefined) {
    throw new Error(
      'currentCookies() needs a request — the handler reads it while one is answered, before the render',
    );
  }
  return scope.currentCookies();
};

/** The phase of the request in progress; `undefined` outside one. */
export const currentPhase = (): Phase | undefined => storage.getStore()?.phase;

/** Runs `fn` as `phase` of the request in progress. */
export const inPhase = <T>(phase: Phase, fn: () => T): T => {
  const current = storage.getStore();
  if (current === undefined) return fn();
  return storage.run({ ...current, phase }, fn);
};

/**
 * `response`, carrying what the request in progress added to the final
 * response. Built anew rather than changed in place: `Response.redirect()`
 * and a fetched response hand out headers that cannot be written.
 */
export const answer = (response: Response): Response => {
  const outgoing = storage.getStore()?.outgoing;
  const cookies = outgoing?.cookies() ?? [];
  if (
    outgoing === undefined ||
    ([...outgoing.headers].length === 0 && cookies.length === 0)
  ) {
    return response;
  }
  const headers = new Headers(response.headers);
  for (const [name, value] of outgoing.headers) {
    // 同名を何度も持てるのは Set-Cookie だけで、反復も 1 つずつ渡してくる。
    // ほかは反復の時点で 1 つに畳まれているので、上書きでよい
    if (name === 'set-cookie') headers.append(name, value);
    else headers.set(name, value);
  }
  for (const line of cookies) headers.append('set-cookie', line);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

/**
 * Where the request is read: the request in progress, in any phase, the
 * render included.
 */
const reading = (caller: string): Scope => {
  const scope = storage.getStore();
  if (scope === undefined) {
    refuseShared(caller);
    throw new Error(
      `${caller} needs a request — call it while one is answered: from a guard.ts, a route.ts, a Server Action, or a layout or page`,
    );
  }
  return scope;
};

/**
 * Where the response is written: the request in progress, while something
 * that answers it runs.
 */
const answering = (caller: string): Scope => {
  const scope = reading(caller);
  if (scope.phase === 'render') {
    throw new Error(
      `${caller} belongs to what answers the request, and a page is a render — call it from a guard.ts, a route.ts or a Server Action`,
    );
  }
  return scope;
};

/**
 * The headers the final response will carry, whatever answers the request.
 * Set from a `guard.ts` that lets the request through or from one that ends
 * it, or from a Server Action: they are added to the answer. A header the
 * answer already carries is replaced. The `Content-Security-Policy` is the
 * framework's, and setting it throws: `framework({ csp })` adds to it.
 */
export const responseHeaders = (): Headers =>
  answering('responseHeaders()').outgoing.headers;

/**
 * The request's cookies: what the request carried, with what this answer
 * set or deleted since. A `guard.ts`, a `route.ts` or a Server Action also
 * writes through it, each write said as a `Set-Cookie` on the answer; a
 * layout or a page reads it, after the guards and the Server Action wrote,
 * and `set` or `delete` there throws by name, since a render does not
 * write the response.
 */
export const cookies = (): Cookies => {
  const scope = reading('cookies()');
  return scope.phase === 'render' ? scope.renderCookies : scope.cookies;
};

/**
 * The headers the request arrived with, wherever the request is answered:
 * a `guard.ts`, a `route.ts`, a Server Action, a layout or a page. Read
 * them; they are the request's own.
 */
export const requestHeaders = (): Headers =>
  reading('requestHeaders()').request.headers;

/**
 * The nonce this answer's inline scripts carry: the framework's own — the
 * payload written into the HTML, React's — and any the application signs
 * with it, which the `Content-Security-Policy` the framework writes then
 * allows. A new one per request. Readable wherever the request is in
 * progress, the render included: signing a script is not writing the
 * response.
 */
export const nonce = (): string => {
  const scope = storage.getStore();
  if (scope === undefined) {
    refuseShared('nonce()');
    throw new Error(
      'nonce() needs a request — call it while one is answered: from a guard.ts, a layout or page, or a Server Action',
    );
  }
  return scope.nonce;
};

/**
 * `body`, read as part of the request in progress. A stream's `pull` runs in
 * the async context of whoever reads it — the host writing the answer out,
 * which is in no request — so what a route.ts calls from inside the stream
 * it answered with would find none.
 */
export const readInRequest = (
  body: ReadableStream<Uint8Array>,
): ReadableStream<Uint8Array> => {
  const scope = storage.getStore();
  if (scope === undefined) return body;
  const reader = body.getReader();
  return new ReadableStream<Uint8Array>(
    {
      pull: (controller) =>
        storage.run(scope, async () => {
          const { done, value } = await reader.read();
          if (done) controller.close();
          else controller.enqueue(value);
        }),
      cancel: (reason) => storage.run(scope, () => reader.cancel(reason)),
    },
    // 元のストリームが自分で決めた以上には先読みしない
    { highWaterMark: 0 },
  );
};

/**
 * Keeps the host from stopping this request's work before `promise` settles:
 * what goes on after the answer has left — a generation read to its end and
 * saved once the visitor is gone. As a Service Worker's `waitUntil`: the
 * work has already started, and nothing here runs it again. Callable
 * wherever the request is in progress, the render included, since it writes
 * nothing to the response. A rejection is logged, once, and goes no further.
 */
export const waitUntil = (promise: Promise<unknown>): void => {
  const scope = storage.getStore();
  if (scope === undefined) {
    // 断っても、渡された処理はもう走っている。あとで失敗したときに受け手が
    // 無いと未処理の rejection になり、Node は既定でプロセスごと落とす
    promise.catch((error: unknown) => {
      console.error(
        'k8ordo: what a refused waitUntil() was handed failed',
        error,
      );
    });
    refuseShared('waitUntil()');
    throw new Error(
      'waitUntil() needs a request — call it while one is answered: from a guard.ts, a route.ts, a Server Action, or a layout or page',
    );
  }
  const { request, host } = scope;
  // ホストに渡すのは失敗を報告し終えたほう。元の promise を渡すと、reject の
  // 行き先がホストごとに変わり、口の無いホストでは未処理の rejection になる
  const reported = promise.then(
    () => undefined,
    (error: unknown) => {
      // メソッドと pathname は引数として渡す。第 1 引数はフォーマット文字列
      // なので、`%s` を含む URL では error が食われて消える
      console.error(
        'k8ordo: waitUntil() of %s %s failed',
        request.method,
        new URL(request.url).pathname,
        error,
      );
      return tellIn(scope, error);
    },
  );
  // ホストのメソッドのまま呼ぶ。Worker の ctx.waitUntil は ctx から外すと動かない
  host.waitUntil?.(reported);
};
