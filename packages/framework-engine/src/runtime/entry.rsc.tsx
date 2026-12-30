import {
  normalizePathname,
  plugLocaleSource,
  stateCookies,
  withBase,
  withoutBase,
} from '@k8ordo/contracts';
import { isNotFound } from '@k8ordo/router';
import type { Match, RouteComponent } from '@k8ordo/router';
import {
  createTemporaryReferenceSet,
  decodeAction,
  decodeFormState,
  decodeReply,
  loadServerAction,
  renderToReadableStream,
} from '@vitejs/plugin-rsc/rsc/server';
import type { ReactNode } from 'react';
import { rewritesHtml } from 'virtual:k8ordo/document';
// 環境は、アプリのどのモジュールより先に読む。レイアウトがモジュールの最上位で
// env を読んでも、決まった値が見える
import { envProblem } from 'virtual:k8ordo/env';
import { Fonts } from 'virtual:k8ordo/fonts';
// locale の集合は評価されたときに自分を登録する。下の表が読み込むレイアウト
// より先に評価させないと、集合を import しないルートの文言が集合を知らない
import 'virtual:k8ordo/locales';
import { onServerError } from 'virtual:k8ordo/on-error';
import table from 'virtual:k8ordo/routes';

import type { Mode } from '../host';
import { actionBody } from './action-body';
import { noticeCancel } from './cancel';
import {
  defaultPolicy,
  serializePolicy,
  withAdded,
  withFrameworkStyle,
} from './csp';
import { SAID_NOT_FOUND } from './ended';
import type { SaidNotFound } from './ended';
import type * as SsrEntry from './entry.ssr';
import { runGuards } from './guard';
import { PageShown } from './page-shown';
import { watchPage } from './page-watch';
import type { WatchedPage } from './page-watch';
import { parseCatchAllParams, parseParams } from './params';
import type { ParsedParams } from './params';
import {
  FALLBACK_SEGMENT,
  NOT_FOUND_SEGMENT,
  withoutTrailingSlash,
} from './pathname';
import {
  ACTION_ID_HEADER,
  CLIENT_DEPS_HEADER,
  clientDepsHeader,
  NOT_FOUND_DIGEST,
  NONCE_HEADER,
  NOT_FOUND_HEADER,
  SERVER_STYLESHEETS_HEADER,
  serverStylesheetsHeader,
  SHELL_HEADER,
} from './payload';
import type { ClientDeps, Payload } from './payload';
import { isPayloadPath, pagePathFor } from './payload-path';
import { Redirect, redirectResponse, resolveRedirects } from './redirect';
import { renderMatch, renderNotFound } from './render';
import {
  answer,
  currentCookies,
  errorTeller,
  inPhase,
  nonce,
  refuseSharedLocale,
  tellErrorsTo,
  withRequest,
} from './request-scope';
import type { HandlerContext } from './request-scope';
import { methodNotAllowed, routeAnswerFor, runRoute } from './route';
import type { Leaf } from './route-files';
import { searchDefinitionOf } from './search';
import { shellParams } from './shell';

const {
  catchAllDeclarations,
  fallbacks,
  guards,
  pageModules,
  paramDeclarations,
  paths,
  redirects,
  routeModules,
  routes,
  searchDefinitions,
} = table;

type ActionResult = {
  returnValue?: unknown;
  formState?: unknown;
  /** Where the action sent the visitor instead of returning. */
  redirect?: string;
};

tellErrorsTo(onServerError);
plugLocaleSource(refuseSharedLocale);

const redirectFor = resolveRedirects(redirects);

/**
 * Where Vite serves the application, as the build was told (`base`). A host
 * serving the client build's files needs it to find them — `serve` reads it
 * from here, so it cannot disagree with the handler it runs.
 */
export const base = import.meta.env.BASE_URL;

/**
 * The mode the handler was built for. `serve` reads it to know whether it
 * serves a build into files — as a static host would — or runs the handler.
 */
export const mode: Mode = import.meta.env.K8ORDO_MODE;

const filePayloads = new WeakMap<Response, ArrayBuffer>();

/**
 * The payload a document written into a file was rendered from: what a
 * request for that page's payload would answer, byte for byte, without
 * rendering the page a second time. The build into files writes it beside
 * the HTML, so a page reads its data once per build, and the HTML and the
 * payload of a page can never be two renders that disagree. Kept by the
 * answer itself, which under `'static'` is the handler's own — nothing there
 * can add a header or a cookie for `answer()` to rebuild it around.
 * `undefined` for any other answer, a running server's included.
 */
export const payloadOf = (response: Response): ArrayBuffer | undefined =>
  filePayloads.get(response);

/**
 * The headers `framework({ headers })` declared for every response. Whatever
 * serves the build's files reads them from here, since a file never passes
 * through the handler.
 */
const everyAnswer = import.meta.env.K8ORDO_HEADERS;
export { everyAnswer as headers };

const declaredEntries = Object.entries(everyAnswer);

/**
 * `response` carrying the declared headers it does not already have: what a
 * guard.ts or a route.ts set for this request stays. Under `'static'` the
 * answer becomes a file, which has no headers of its own to carry.
 */
const withDeclared = (response: Response): Response => {
  if (import.meta.env.K8ORDO_MODE === 'static') return response;
  const missing = declaredEntries.filter(
    ([name]) => !response.headers.has(name),
  );
  if (missing.length === 0) return response;
  // Response.redirect() や fetch の答えのヘッダーは書き換えられないので、作り直す
  const merged = new Headers(response.headers);
  for (const [name, value] of missing) merged.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: merged,
  });
};

/**
 * What a `paths.ts` answers when asked for its parameter's values, given the
 * params above it as the build spelled them. The build into files, and
 * `vite dev`, ask through here, from the RSC environment, so the file runs
 * as the pages do — the application's aliases, and the module instances the
 * pages read their data through. The params above are first read by the
 * declarations of the layouts in the directories above the file's, and the file
 * receives what they produced; when one of them refuses, the file is not
 * asked and the answer is `null`. Otherwise whatever it returned is handed
 * back as it is, as `values`: the build is what says a value is not one.
 */
export const pathValues = async (
  file: string,
  above: Readonly<Record<string, string>>,
): Promise<{ readonly values: unknown } | null> => {
  const supply = paths[file];
  if (supply === undefined) {
    throw new TypeError(`pathValues: ${file} is not a paths.ts of this build`);
  }
  const accepted = parseParams(supply.declarations, above);
  if (accepted === null) return null;
  const { default: values } = await supply.load();
  if (typeof values !== 'function') {
    throw new TypeError(
      `paths.ts: ${file} has to export default a function returning its parameter's values`,
    );
  }
  return {
    values: await (
      values as (params: Readonly<Record<string, unknown>>) => unknown
    )(accepted.params),
  };
};

/** A request for a shell: the URL is the shell pathname itself. */
type Shell = {
  /** The pattern whose fallback.tsx renders it. */
  readonly pattern: string;
  /** Reads the fallback.tsx. */
  readonly load: () => Promise<Leaf>;
  /** The params the shell fills; the rest are left to the browser. */
  readonly known: Match['params'];
};

/** What answers a pathname, as the walk through the table found it. */
type Found = {
  readonly match: Match | null;
  readonly parsed: ParsedParams;
  /**
   * The page or the route.ts that answers, read as the walk reached it.
   * None for a catch-all — its not-found is read when it renders — a shell,
   * or a redirect.
   */
  readonly leaf?: Leaf;
  readonly shell?: Shell;
};

const NO_PARAMS: ParsedParams = { params: {}, enter: (fn) => fn() };

/**
 * The pattern that answers a pathname. A param a declaration refuses is a
 * pathname the pattern does not answer, so the walk goes on to whatever the
 * table declares next — the catch-all in the end. A catch-all answers
 * whatever its params hold: a 404 is already what a refused param means. The
 * layouts' declarations above it still run, for what they write — `/en/missing`
 * renders in the locale its URL names. What answers runs inside
 * `parsed.enter`, so it sees what the declarations of the pattern that answered
 * wrote to the async context, and nothing a refused pattern's did.
 *
 * A page's declaration is an export of the page, and the table reads a page only
 * when a request reaches it, so the walk reads each file before running the
 * declarations along its stack, in the table's order.
 */
const find = async (pathname: string): Promise<Found> => {
  for (const fit of routes.matchAll(pathname)) {
    if (fit.pattern.endsWith('/*')) {
      return {
        match: fit,
        parsed: parseCatchAllParams(
          catchAllDeclarations[fit.pattern] ?? [],
          fit.params,
        ),
      };
    }
    // A shell pathname (`/ja/posts/!fallback`) of a pattern with a
    // fallback.tsx: the page's own declaration never runs — there is no value —
    // and the layouts' run over the params the shell fills, for what they
    // write; one refusing is this pattern not answering, as for a page.
    const fallback = fallbacks[fit.pattern];
    const known =
      fallback === undefined ? null : shellParams(fit.params, fallback.open);
    if (fallback !== undefined && known !== null) {
      const accepted = parseParams(fallback.declarations, known);
      if (accepted === null) continue;
      return {
        match: fit,
        parsed: accepted,
        shell: { pattern: fit.pattern, load: fallback.load, known },
      };
    }
    const leaf = await (
      routeModules[fit.pattern] ?? pageModules[fit.pattern]
    )?.();
    const accepted = parseParams(
      leaf === undefined ? [] : (paramDeclarations[fit.pattern]?.(leaf) ?? []),
      fit.params,
    );
    if (accepted === null) continue;
    return { match: fit, parsed: accepted, leaf };
  }
  return { match: null, parsed: NO_PARAMS };
};

/** What a route file renders: its default export. */
const componentOf = (leaf: Leaf): RouteComponent =>
  leaf.default as RouteComponent;

/**
 * A catch-all's match with its not-found in the leaf's place, read now. The
 * table holds `lazy()` there, which the render would read by itself; read
 * here, a not-found that fails to load fails the request, as a page does,
 * rather than a response already under way.
 */
const withNotFound = async (match: Match): Promise<Match> => {
  const leaf = await pageModules[match.pattern]?.();
  return leaf === undefined
    ? match
    : { ...match, stack: [...match.stack.slice(0, -1), componentOf(leaf)] };
};

/**
 * A `redirect.ts` target is written the way the route table is: a pathname
 * from the application's root, which the URL spells with the base in front.
 * Anything else — another origin, a protocol-relative URL — is left as
 * written.
 */
const locationOf = (to: string): string =>
  to.startsWith('/') && !to.startsWith('//') ? withBase(to) : to;

// ページは GET（ヘッダーだけなら HEAD）で読まれ、Server Action は POST で届く。
// route file はほかのメソッドに答えを宣言できないので、POST 以外をすべて
// ページとして描くと、受け付けていない PUT や DELETE に 200 を返してしまう
const METHODS = ['GET', 'HEAD', 'POST'];

const HTML_TYPE = 'text/html;charset=utf-8';
const PAYLOAD_TYPE = 'text/x-component;charset=utf-8';

type TemporaryReferences = ReturnType<typeof createTemporaryReferenceSet>;

/**
 * A Server Action arrives two ways, and both have to work: as a POST the
 * client runtime addressed with an action id, and as a plain form submission
 * from a browser that never ran the JavaScript. The second is the reason the
 * first cannot be the only one.
 */
const runAction = async (
  request: Request,
  body: Response,
  temporaryReferences: TemporaryReferences,
): Promise<ActionResult> => {
  try {
    return await invokeAction(request, body, temporaryReferences);
  } catch (error) {
    // A redirect is how an action ends, not how it fails.
    if (error instanceof Redirect) return { redirect: error.to };
    throw error;
  }
};

const invokeAction = async (
  request: Request,
  body: Response,
  temporaryReferences: TemporaryReferences,
): Promise<ActionResult> => {
  const id = request.headers.get(ACTION_ID_HEADER);
  if (id !== null) {
    const action = (await loadServerAction(id)) as (
      ...args: unknown[]
    ) => unknown;
    const contentType = request.headers.get('content-type') ?? '';
    const sent = contentType.startsWith('multipart/form-data')
      ? await body.formData()
      : await body.text();
    const args = await decodeReply(sent, {
      temporaryReferences,
    });
    return { returnValue: await action(...args) };
  }
  const formData = await body.formData();
  // React's own type says the decoded action returns nothing; it returns
  // whatever the action returned, and `useActionState` needs that value.
  // It returns null for a form that carries no action at all — a POST from
  // somewhere else entirely, which is a request for the page, not a call.
  const action = (await decodeAction(formData)) as
    | (() => Promise<unknown>)
    | null;
  if (action === null) return {};
  const returnValue: unknown = await action();
  return {
    returnValue,
    formState: await decodeFormState(returnValue, formData),
  };
};

/**
 * A Server Action is a function the application exported, reachable by name
 * from anywhere that can make a POST — including another origin's form, which
 * the browser sends with the visitor's cookies attached. Nothing in an action
 * identifies its caller, so the request has to: a cross-site POST does not
 * carry an `Origin` matching where the page is served from.
 *
 * The comparison is against the URL this handler was asked for, not against a
 * header, so there is one answer to "where am I" and no second one to keep in
 * step. A deployment behind a proxy is then a matter of handing the handler
 * the public URL — which whatever adapter builds the `Request` was already
 * deciding.
 *
 * `Origin` is set by the browser on every POST and page script cannot forge
 * it, which is what makes it the check.
 */
const sameOrigin = (request: Request, url: URL): boolean => {
  const origin = request.headers.get('origin');
  if (origin === null) return false;
  try {
    return new URL(origin).host === url.host;
  } catch {
    return false;
  }
};

/**
 * A page that could not be rendered, as mode: 'static' receives it: the
 * build writes nothing for a 500 and stops with the message.
 */
const renderFailed = (error: unknown): Response =>
  new Response(
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'a component threw something that is not an Error',
    {
      status: 500,
      headers: { 'content-type': 'text/plain;charset=utf-8' },
    },
  );

/**
 * The one entry both modes share: a request in, a page out. mode: 'server'
 * calls it per request; mode: 'static' calls it at build time, for each
 * route's HTML and again for its payload, and writes the answers to files.
 * What it knows of the mode is compiled in (`K8ORDO_MODE`): whether a page
 * gets the request, and whether a failed render may still stream. `host` is
 * what the caller offers beside the request — its `waitUntil` — and may be
 * left out: the build, `vite dev` and `vite preview` hand none.
 */
export default function handler(
  request: Request,
  host?: HandlerContext,
): Promise<Response> {
  // ビルドでは、答える途中で投げたもの（読み込んで投げた route file など）も
  // 書けないファイルなので、描けなかったページと同じく URL を名指して止める。
  // スタックがファイルと行を名指すので、丸ごと出す
  return withRequest(
    request,
    async () =>
      withDeclared(
        answer(
          await (import.meta.env.K8ORDO_MODE === 'static'
            ? respond(request).catch((error: unknown) => {
                reportFailed('answering', new URL(request.url).pathname, error);
                return renderFailed(error);
              })
            : respond(request).catch((error: unknown) => {
                errorTeller().tell(error);
                throw error;
              })),
        ),
      ),
    host,
  );
}

// pathname は引数として渡す。第 1 引数はフォーマット文字列なので、`%s` を
// 含む URL では error が食われて消える
const reportFailed = (
  doing: string,
  pathname: string,
  error: unknown,
): void => {
  console.error(`k8ordo: ${doing} %s failed`, pathname, error);
};

const plainNotFound = (body: string): Response =>
  new Response(body, {
    status: 404,
    headers: { 'content-type': 'text/plain;charset=utf-8' },
  });

const respond = async (request: Request): Promise<Response> => {
  // 本番では、環境が満たさなければ handler は読み込めない。ここに来るのは
  // vite dev だけで、サーバーを止めずに理由を答え続ける
  if (envProblem !== null) {
    return new Response(envProblem, {
      status: 500,
      headers: { 'content-type': 'text/plain;charset=utf-8' },
    });
  }
  const url = new URL(request.url);
  // 表は base の下の pathname で書かれている。base の外はこのアプリの URL ではない
  const own = withoutBase(url.pathname);
  if (own === null) return plainNotFound('not found');
  const wantsPayload = isPayloadPath(own);
  const pathname = wantsPayload ? pagePathFor(own) : own;
  const found = await find(pathname);
  const { match, parsed, leaf, shell } = found;

  // A redirect.ts holds its place in the table, so it answers only the URLs
  // the walk reached it for — a literal page beside a [slug]/redirect.ts keeps
  // its own — and before anything renders.
  const declared = match === null ? null : redirectFor(match.pattern, pathname);
  if (declared !== null) {
    const redirected = answerRedirect(request, declared);
    return wantsPayload
      ? redirectInPayload(request, redirected, pathname)
      : redirected;
  }

  // Before the guards, which would answer the URL twice, and for a URL
  // nothing matches too: a static host answers it before it knows. A POST
  // keeps its URL — an old document's form still posts to it.
  const canonical =
    request.method === 'GET' || request.method === 'HEAD'
      ? withoutTrailingSlash(own)
      : null;
  if (canonical !== null) {
    return redirectResponse(`${withBase(canonical)}${url.search}`, 308);
  }

  // A guard or a route.ts that said notFound() leaves the URL to the nearest
  // not-found.tsx, as if nothing had answered it.
  const ended =
    match !== null &&
    leaf !== undefined &&
    routeModules[match.pattern] !== undefined
      ? await answerRoute(request, match, parsed, leaf, wantsPayload)
      : await refusedBeforePage(
          wantsPayload ? pageRequestOf(request, url, pathname) : request,
          found,
        );
  if (ended instanceof Response) {
    return wantsPayload ? redirectInPayload(request, ended, pathname) : ended;
  }
  const disowned = ended === SAID_NOT_FOUND;

  const isAction = request.method === 'POST' && !disowned;
  const addressed = request.headers.get(ACTION_ID_HEADER) !== null;
  const temporaryReferences = createTemporaryReferenceSet();
  const body = isAction
    ? await actionBody(request, import.meta.env.K8ORDO_ACTION_BODY_LIMIT)
    : undefined;
  if (body === null) {
    return new Response('request body too large', {
      status: 413,
      headers: { 'content-type': 'text/plain;charset=utf-8' },
    });
  }
  // An action answers the request as much as a guard does: it reads and
  // writes the cookies, and what it writes goes on the answer. It runs in the
  // context the declarations of the page it was posted to left, as the guards and
  // the render do — the text() it calls is in the locale that page's URL
  // names.
  const action: ActionResult =
    body === undefined
      ? {}
      : await parsed.enter(() =>
          inPhase('action', () =>
            runAction(request, body, temporaryReferences),
          ),
        );
  if (action.redirect !== undefined && !addressed) {
    // A form posted without JavaScript: the browser follows a 303 with a GET.
    return redirectResponse(action.redirect, 303);
  }

  // An action the client addressed answers in the shape the client already
  // knows how to read, so applying its result and applying a navigation are
  // the same code path. A form posted without JavaScript gets HTML back,
  // because that browser has nothing to apply a payload with.
  const answersPayload = wantsPayload || addressed;
  const contentType = answersPayload ? PAYLOAD_TYPE : HTML_TYPE;
  const missing = disowned || match === null || match.pattern.endsWith('/*');
  // ページでない答え（not-found）のステータスは描く前に決まるので、HEAD は
  // ここで答える。描いてから本文を捨てると、誰も受け取らない本文のために
  // データ取得まで走る。ページは notFound() と言うかもしれないので描く
  if (request.method === 'HEAD' && missing) {
    return new Response(null, {
      status: 404,
      headers: { 'content-type': contentType },
    });
  }
  const ssr = await import.meta.viteRsc.loadModule<typeof SsrEntry>(
    'ssr',
    'index',
  );

  // Only a page that declared what of the search it reads is handed it, read
  // by the page state it exports; the payload says which search it was
  // rendered with, so the browser loads the page again when it moves.
  const definitionOf =
    match === null || missing ? undefined : searchDefinitions[match.pattern];
  const search =
    definitionOf === undefined || leaf === undefined
      ? undefined
      : searchDefinitionOf(definitionOf(leaf)).parseUrl(url.searchParams);
  // ページの描画と同じ Cookie を読む。ガードとアクションが書いた後の値
  const seed =
    import.meta.env.K8ORDO_MODE === 'server'
      ? {
          search: url.search.slice(1),
          cookies: stateCookies(currentCookies()),
        }
      : undefined;

  /**
   * What the table answers for a URL nothing matched here — the nearest
   * not-found.tsx — and the context its layouts' declarations leave.
   */
  const nearestNotFound = async (): Promise<{
    readonly tree: ReactNode;
    readonly enter: ParsedParams['enter'];
  }> => {
    const nearest = matchNotFound(pathname, shell !== undefined);
    return {
      tree:
        nearest.match === null
          ? renderNotFound(routes, pathname, rewritesHtml)
          : renderMatch(await withNotFound(nearest.match), {
              pathname,
              params: nearest.parsed.params,
              rewritesHtml,
            }),
      enter: nearest.parsed.enter,
    };
  };

  const render = (
    tree: ReactNode,
    enter: ParsedParams['enter'],
    renderedSearch?: string,
    notFound?: ReactNode,
  ): Rendered =>
    renderPayload(
      {
        tree:
          Fonts === null || tree === null ? (
            tree
          ) : (
            <>
              <Fonts />
              {tree}
            </>
          ),
        pathname,
        search: renderedSearch,
        seed,
        notFound,
        client: ssr.clientEntry,
        returnValue: action.returnValue,
        formState: action.formState,
        redirect: action.redirect,
      },
      enter,
      isAction ? temporaryReferences : undefined,
    );

  const shown = shell === undefined ? leaf : await shell.load();
  // A page is watched, so what it says of itself can still decide the answer,
  // and followed by what tells the HTML render it has arrived. Followed in a
  // payload too, so a navigation's tree has the shape the document's had.
  const page =
    match === null ||
    missing ||
    action.redirect !== undefined ||
    shown === undefined
      ? null
      : watchPage(componentOf(shown), <PageShown />);
  let showsPage = page?.followed === true;
  let status = missing ? 404 : 200;
  const disownedBy = disowned ? await nearestNotFound() : null;
  let { enter } = disownedBy ?? parsed;
  let rendered = render(
    // An action that redirected renders nothing: the client is about to
    // leave this page for the one it was sent to.
    disownedBy === null
      ? action.redirect === undefined
        ? match === null
          ? renderNotFound(routes, pathname, rewritesHtml)
          : renderMatch(
              // A catch-all renders its not-found, read. A shell's layouts
              // receive the params it fills, and nothing for the ones it
              // leaves to the browser.
              missing
                ? await withNotFound(match)
                : shell === undefined
                  ? match
                  : { ...match, params: shell.known },
              {
                pathname,
                params: parsed.params,
                page: page?.Page,
                search,
                shell: shell !== undefined,
                rewritesHtml,
              },
            )
        : null
      : disownedBy.tree,
    enter,
    search === undefined ? undefined : url.search,
    // A shell carries the nearest not-found, rendered with it in the context
    // its layouts' declarations left: its client code finds out only in the
    // browser that the value has nothing behind it, and a file cannot be
    // asked for another answer then.
    shell === undefined ? undefined : (await nearestNotFound()).tree,
  );

  // A document's status leaves before its body, so it waits for the page to
  // answer: a page that says notFound() is not a 200. A payload does not
  // wait — a client navigation has no status to get right, and a page that
  // says it late is sent back to the server as a document load (PageBoundary).
  if (page !== null && (!answersPayload || request.method === 'HEAD')) {
    const answered = await pageAnswer(rendered, page);
    ({ rendered } = answered);
    if (answered.saidNotFound) {
      rendered.abort();
      const nearest = await nearestNotFound();
      status = 404;
      showsPage = false;
      ({ enter } = nearest);
      rendered = render(nearest.tree, enter);
    }
  }
  // ビルドは頼んだ殻のパターンと比べる。表は自分の順で歩くので、先の
  // パターンが同じ殻の pathname を取ることがある
  const shellSaid: Record<string, string> =
    import.meta.env.K8ORDO_MODE === 'static' &&
    shell !== undefined &&
    status === 200
      ? { [SHELL_HEADER]: shell.pattern }
      : {};
  if (request.method === 'HEAD') {
    rendered.abort();
    return new Response(null, {
      status,
      headers: { 'content-type': contentType, ...shellSaid },
    });
  }
  if (answersPayload) {
    return new Response(rendered.stream, {
      status,
      headers: { 'content-type': contentType, ...shellSaid },
    });
  }
  // A build into files is told a page said notFound() apart from a refused
  // param: both are a 404, and only the page's is a pathname the application
  // named and then disowned.
  const saidByPage: Record<string, string> =
    import.meta.env.K8ORDO_MODE === 'static' && status === 404 && !missing
      ? { [NOT_FOUND_HEADER]: 'page' }
      : {};
  return answerHtml(ssr, rendered, enter, {
    status,
    showsPage,
    carriesFormState: action.formState !== undefined,
    headers: { ...saidByPage, ...shellSaid },
  });
};

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

/**
 * A payload request answered with a redirect, answered instead with a
 * payload naming where it goes. fetch would follow the redirect to an answer
 * that is not a payload, and the client would load the document; told, it
 * follows the redirect itself before the URL commits, in the same history
 * entry. Any other answer, and the headers beside the redirect (a cookie a
 * guard wrote), pass as they are.
 */
const redirectInPayload = async (
  request: Request,
  response: Response,
  pathname: string,
): Promise<Response> => {
  const to = response.headers.get('location');
  if (!REDIRECT_STATUSES.has(response.status) || to === null) return response;
  const headers = new Headers(response.headers);
  headers.delete('location');
  headers.set('content-type', PAYLOAD_TYPE);
  if (request.method === 'HEAD') return new Response(null, { headers });
  const ssr = await import.meta.viteRsc.loadModule<typeof SsrEntry>(
    'ssr',
    'index',
  );
  const { stream } = renderPayload(
    { tree: null, pathname, client: ssr.clientEntry, redirect: to },
    (fn) => fn(),
    undefined,
  );
  return new Response(stream, { headers });
};

/** A `redirect.ts`'s answer: it answers a read and nothing else. */
const answerRedirect = (
  request: Request,
  { to, permanent }: NonNullable<ReturnType<typeof redirectFor>>,
): Response => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('method not allowed', {
      status: 405,
      headers: { allow: 'GET, HEAD' },
    });
  }
  return redirectResponse(locationOf(to), permanent ? 308 : 307);
};

/**
 * A `route.ts`'s answer, by its own methods, from anywhere: no origin check,
 * since what posts to it — a webhook — is not a form on this site, and it
 * checks what it needs itself.
 */
const answerRoute = async (
  request: Request,
  match: Match,
  parsed: ParsedParams,
  module: Leaf,
  wantsPayload: boolean,
): Promise<Response | SaidNotFound> => {
  // A route has no payload. A client navigation that asks for one gets
  // something that is not, and loads the document instead — as it would
  // from a static host, where no index.rsc sits beside the file.
  if (wantsPayload) return plainNotFound('not a page');
  const found = routeAnswerFor(module, request.method);
  if (found === null) return methodNotAllowed(module);
  const guarded = await parsed.enter(() =>
    runGuards(guards[match.pattern] ?? [], { request, params: match.params }),
  );
  if (guarded !== null) return guarded;
  return parsed.enter(() =>
    runRoute(found, { request, params: parsed.params }),
  );
};

// guard は URL からページを判断し、戻り先を組む。クライアント遷移のペイロード
// の要求にも、文書の要求と同じページの URL を見せる。本文のある要求は作り直さない
const pageRequestOf = (request: Request, url: URL, pathname: string): Request =>
  request.method === 'GET' || request.method === 'HEAD'
    ? new Request(new URL(`${withBase(pathname)}${url.search}`, url), request)
    : request;

/**
 * What answers a page's request before anything renders, if anything does: a
 * method a page does not take, a Server Action from another origin, a guard.
 */
const refusedBeforePage = async (
  request: Request,
  { match, parsed }: Found,
): Promise<Response | SaidNotFound | null> => {
  const url = new URL(request.url);
  if (!METHODS.includes(request.method)) {
    return new Response('method not allowed', {
      status: 405,
      headers: { allow: METHODS.join(', ') },
    });
  }
  if (request.method === 'POST' && !sameOrigin(request, url)) {
    return new Response('cross-origin action', { status: 403 });
  }
  // The guards along the pattern, before anything else answers — the action
  // a POST carries included. A URL nothing answers is still below the root,
  // so the root's run for it. They run in the context the declarations left, so a
  // guard reads the locale the URL names.
  return parsed.enter(() =>
    runGuards(guards[match?.pattern ?? '/*'] ?? [], {
      request,
      params: match?.params ?? {},
    }),
  );
};

/**
 * What a page said of itself, once a document can tell: the render, its
 * stream still to be read, and whether the page said notFound().
 */
const pageAnswer = async (
  rendered: Rendered,
  page: WatchedPage,
): Promise<{ readonly rendered: Rendered; readonly saidNotFound: boolean }> => {
  const [forAnswer, forWatch] = rendered.stream.tee();
  // A build into files reads the whole payload, by the end of which the
  // render has heard every notFound() said in it.
  const threw = await (import.meta.env.K8ORDO_MODE === 'static'
    ? drain(forWatch)
    : Promise.race([page.settled, rendered.saidNotFound, drain(forWatch)]));
  return {
    rendered: { ...rendered, stream: forAnswer },
    saidNotFound: rendered.notFound() || isNotFound(threw),
  };
};

/**
 * The `Content-Security-Policy` of a document answered per request: the
 * framework's, by this answer's nonce, with what `framework({ csp })` adds.
 */
const policyHeader = (): string => {
  const signed = { nonce: nonce(), dev: import.meta.env.DEV };
  return serializePolicy(
    withFrameworkStyle(
      withAdded(
        defaultPolicy({
          by: 'nonce',
          mode: import.meta.env.K8ORDO_MODE,
          ...signed,
        }),
        import.meta.env.K8ORDO_CSP,
      ),
      signed,
    ),
  );
};

/** A document's HTML, rendered from its payload. */
const answerHtml = async (
  ssr: typeof SsrEntry,
  rendered: Rendered,
  enter: ParsedParams['enter'],
  {
    status,
    showsPage,
    carriesFormState,
    headers,
  }: {
    readonly status: number;
    readonly showsPage: boolean;
    readonly carriesFormState: boolean;
    readonly headers: Readonly<Record<string, string>>;
  },
): Promise<Response> => {
  if (import.meta.env.K8ORDO_MODE !== 'static') {
    const html = await enter(() =>
      ssr.renderHtml(rendered.stream, {
        nonce: nonce(),
        showsPage,
        carriesFormState,
        failed: rendered.failedInHtml,
        left: rendered.abort,
      }),
    );
    return new Response(html, {
      status,
      headers: {
        'content-type': HTML_TYPE,
        'content-security-policy': policyHeader(),
        ...headers,
      },
    });
  }
  // A build into files can afford to wait for the whole page, and has to: a
  // Server Component that threw would otherwise be written as a page whose
  // error shows only once a visitor's browser has rendered it. Under a
  // running server the same page streams and the browser shows error.tsx; at
  // build time it is a build that stops, naming the page. The payload is
  // read to its end first — a not-found's too, whose rows the HTML render
  // does not wait for — so the render is handed every client component it
  // names.
  const [forHtml, forFile] = rendered.stream.tee();
  const payload = await new Response(forFile).arrayBuffer();
  const linked = new Set<string>();
  let body: ArrayBuffer;
  try {
    const html = await enter(() =>
      ssr.renderHtml(forHtml, {
        nonce: nonce(),
        showsPage,
        carriesFormState,
        named: [...rendered.named.values()],
        linked: (href) => {
          linked.add(href);
        },
      }),
    );
    body = await new Response(html).arrayBuffer();
  } catch (error) {
    // With no Suspense boundary above the throw the HTML render itself
    // rejects, with the SSR environment's copy of a Server Component's
    // error — React's generic production message. The original is the one
    // `onError` recorded; a client component that threw left no record,
    // and what rejected is its own error.
    return renderFailed(rendered.failures[0] ?? error);
  }
  const failed = rendered.failures[0];
  if (failed !== undefined) return renderFailed(failed);
  const response = new Response(body, {
    status,
    headers: {
      'content-type': HTML_TYPE,
      // ファイルのポリシーはビルドがハッシュで <meta> に書く。vite dev はファイルを
      // 書かず、この答えをそのまま返すので、nonce のポリシーをヘッダーで付ける
      ...(import.meta.env.DEV
        ? { 'content-security-policy': policyHeader() }
        : {}),
      [NONCE_HEADER]: nonce(),
      [CLIENT_DEPS_HEADER]: clientDepsHeader(rendered.named.values()),
      [SERVER_STYLESHEETS_HEADER]: serverStylesheetsHeader(linked),
      ...headers,
    },
  });
  filePayloads.set(response, payload);
  return response;
};

/**
 * Where a page that said notFound() is sent: the catch-all the table answers
 * for a URL nothing matched here. Asked with a segment below the pathname,
 * because `/:locale/*` does not match `/en` itself, and only a catch-all may
 * answer. For a shell, only one that takes none of the params the shell
 * leaves to the browser: its not-found is rendered at build time, for every
 * value the shell answers.
 */
const matchNotFound = (
  pathname: string,
  forShell: boolean,
): { match: Match | null; parsed: ParsedParams } => {
  const page = normalizePathname(pathname);
  for (const found of routes.matchAll(
    `${page === '/' ? '' : page}/${NOT_FOUND_SEGMENT}`,
  )) {
    if (!found.pattern.endsWith('/*')) continue;
    // 殻の pathname では、開いたパラメータに !fallback が入っている。それを
    // 受け取る not-found は、訪問者の値の代わりに !fallback を描いてしまう
    if (forShell && Object.values(found.params).includes(FALLBACK_SEGMENT)) {
      continue;
    }
    return {
      match: found,
      parsed: parseCatchAllParams(
        catchAllDeclarations[found.pattern] ?? [],
        found.params,
      ),
    };
  }
  return { match: null, parsed: NO_PARAMS };
};

type Rendered = {
  readonly stream: ReadableStream<Uint8Array>;
  /**
   * Under mode: 'static', the client modules it has named so far, by id.
   */
  readonly named: ReadonlyMap<string, ClientDeps>;
  /** What threw while rendering — notFound() aside, which is an answer. */
  readonly failures: readonly unknown[];
  readonly failedInHtml: (error: unknown) => void;
  /** Whether a component said notFound() yet. */
  readonly notFound: () => boolean;
  /** Settles when one does. */
  readonly saidNotFound: Promise<undefined>;
  /** Stops the render: its answer is not the one being sent. */
  readonly abort: () => void;
};

const renderPayload = (
  payload: Payload,
  enter: ParsedParams['enter'],
  // An action's, or none: `undefined` is one of the values this type admits.
  temporaryReferences: TemporaryReferences,
): Rendered => {
  const failures: unknown[] = [];
  const { tell, alreadyTold } = errorTeller();
  const named = new Map<string, ClientDeps>();
  let said = false;
  const { promise: saidNotFound, resolve } = Promise.withResolvers<undefined>();
  const controller = new AbortController();
  const flight = enter(() =>
    renderToReadableStream(
      payload,
      {
        temporaryReferences,
        signal: controller.signal,
        // Without this a component that throws simply truncates the stream, and
        // the browser reports a closed connection instead of the actual error.
        onError: (error: unknown) => {
          // notFound() is an answer, not a failure. What reaches the browser
          // is its digest, which is how PageBoundary knows it.
          if (isNotFound(error)) {
            said = true;
            resolve(undefined);
            return NOT_FOUND_DIGEST;
          }
          // 捨てた描画を止めると、その理由がここに届く。読み手が去って止めた
          // ときも同じ。どちらも失敗ではない
          if (controller.signal.aborted) return undefined;
          failures.push(error);
          reportFailed('rendering', payload.pathname, error);
          tell(error);
          return undefined;
        },
      },
      import.meta.env.K8ORDO_MODE === 'static'
        ? {
            onClientReference: ({ id, deps }) => {
              named.set(id, { js: deps.js, css: deps.css });
            },
          }
        : undefined,
    ),
  );
  // A reader that gives up stops the render first, so what it was still
  // rendering is not reported as failed.
  const stream = noticeCancel(flight, (reason) => {
    controller.abort(reason);
  });
  return {
    stream,
    named,
    failures,
    failedInHtml: (error) => {
      // Server Component の失敗は、HTML の描画には digest の付いた写しで届く。
      // 元のほうは、上の onError がもう知らせている
      if (error instanceof Error && 'digest' in error) alreadyTold(error);
      else tell(error);
    },
    notFound: () => said,
    saidNotFound,
    abort: () => {
      controller.abort();
    },
  };
};

/**
 * Reads a stream to its end, for when it ends — whatever it held; the other
 * branch of the tee has the content. A render that was stopped ends too.
 */
const drain = (stream: ReadableStream<Uint8Array>): Promise<void> =>
  stream.pipeTo(new WritableStream()).catch(() => undefined);

if (import.meta.hot) {
  import.meta.hot.accept();
}
