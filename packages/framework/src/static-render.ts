import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import {
  CLIENT_DEPS_HEADER,
  CLIENT_FILES_PATH,
  FALLBACK_SEGMENT,
  NONCE_HEADER,
  NOT_FOUND_HEADER,
  payloadPathFor,
  readClientDeps,
  readServerStylesheets,
  SERVER_STYLESHEETS_HEADER,
  SHELL_HEADER,
} from '@k8ordo/framework-engine';

import {
  asFile,
  clientFiles,
  isLastModified,
  redirectPage,
  saidToSearch,
  writtenOutsideScripts,
} from './documents';
import type { ContentSecurityPolicy, SaidToSearch } from './documents';
import { dirFor, fileAt } from './paths';
import type { PathPlan, Shell } from './paths';

export type Handler = (request: Request) => Promise<Response>;

/**
 * A render is a whole page: components, their data, and whatever the app's
 * own highlighting or markdown does. Starting every one of them at once ties
 * peak memory to the size of the site, which is the number that grows. A
 * fixed width keeps the machine's cost flat while still overlapping the
 * waiting.
 */
const WIDTH = 8;

export const inParallel = async <T>(
  tasks: ReadonlyArray<() => Promise<T>>,
): Promise<T[]> => {
  const results: T[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    for (let at = next++; at < tasks.length; at = next++) {
      // A worker is sequential on purpose — that is what bounds the width.
      results[at] = await (tasks[at] as () => Promise<T>)();
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(WIDTH, tasks.length) }, worker),
  );
  return results;
};

/** What the build asks the handler with, and where it writes the answers. */
export type Render = {
  readonly handler: Handler;
  /**
   * The payload the handler rendered a document from (the engine's
   * `payloadOf`): written beside the HTML as it is, so a page is rendered
   * once and its two files are one render.
   */
  readonly payloadOf: (response: Response) => ArrayBuffer | undefined;
  /** The client build, absolute. */
  readonly clientDir: string;
  /** A pathname in the table's terms as the URL the handler is asked for. */
  readonly urlFor: (pathname: string) => string;
  /** The policy every page's `<meta>` says, its hashes aside. */
  readonly policy: ContentSecurityPolicy;
};

/** What stops the build, by kind; `FAILURES` words each. */
type Failure = keyof typeof FAILURES;

/** What writing one pathname, `404.html` or a shell came to. */
type Rendered =
  | {
      readonly kind: 'failure';
      readonly failure: Failure;
      /** How the message names it. */
      readonly name: string;
    }
  | {
      readonly kind: 'route';
      readonly pathname: string;
      /** The `Content-Type` its `GET` answered with. */
      readonly type: string | null;
    }
  | { readonly kind: 'redirect'; readonly pathname: string }
  | {
      readonly kind: 'document';
      /** `null` when the handler did not say. */
      readonly files: readonly string[] | null;
      /** `null` for `404.html` and a shell, which are at no URL of their own. */
      readonly page: {
        readonly pathname: string;
        /** Its payload, as a browser's URL spells its path. */
        readonly payload: string;
        readonly said: SaidToSearch;
      } | null;
    };

const FAILURES = {
  render: (names: readonly string[]) =>
    `static build could not render ${names.join(', ')} — see the error above`,
  route: (names: readonly string[]) =>
    `static build writes a route.ts from a GET that answers 200, and these did not: ${names.join(', ')}`,
  refused: (names: readonly string[]) =>
    `a paths.ts returned values a params declaration refused: ${names.join(', ')}`,
  disowned: (names: readonly string[]) =>
    `a paths.ts returned values whose page called notFound(): ${names.join(', ')}`,
  shellRefused: (names: readonly string[]) =>
    `the shells stand where a params declaration refuses the values above them: ${names.join(', ')}`,
  shellDisowned: (names: readonly string[]) =>
    names
      .map(
        (location) =>
          `the shell for ${location} called notFound() while it rendered, and a shell has no value to disown — call notFound() from the client component that reads the value in the browser`,
      )
      .join('\n'),
  shellTaken: (names: readonly string[]) => names.join('\n'),
  modified: (names: readonly string[]) =>
    `sitemap.xml takes a page's last modification from its article:modified_time, a date like 2026-01-31 or 2026-01-31T09:00:00Z, and these say another: ${names.join(', ')}`,
};

const failed = (failure: Failure, name: string): Rendered => ({
  kind: 'failure',
  failure,
  name,
});

/** Every kind that stopped the build, in `FAILURES`' order, each sorted. */
export const failureMessages = (rendered: readonly Rendered[]): string[] =>
  Object.entries(FAILURES).flatMap(([failure, message]) => {
    const names = rendered
      .flatMap((each) =>
        each.kind === 'failure' && each.failure === failure ? [each.name] : [],
      )
      .toSorted();
    return names.length === 0 ? [] : [message(names)];
  });

export const renderRoute = async (
  { handler, clientDir, urlFor }: Render,
  pathname: string,
): Promise<Rendered> => {
  const { status, type } = await writeBody(
    path.join(clientDir, dirFor(pathname)),
    handler,
    urlFor(pathname),
  );
  return status === 200
    ? { kind: 'route', pathname, type }
    : failed('route', `${pathname} (${String(status)})`);
};

export const renderPage = async (
  render: Render,
  pathname: string,
): Promise<Rendered> => {
  // URL はエスケープのまま頼み、ファイルの名前だけを復号する
  const dir = path.join(render.clientDir, dirFor(pathname));
  const { status, notFound, files, payload, said } = await writeHtml(
    path.join(dir, 'index.html'),
    render,
    render.urlFor(pathname),
    { notFoundIsPage: false },
  );
  if (status === 500) return failed('render', pathname);
  if (status === 404)
    return failed(notFound ? 'disowned' : 'refused', pathname);
  // クライアントの遷移は、行き先を名指すペイロードを読んで URL を確定させる前に追う
  if (status === 307 || status === 308) {
    const answered = await writeBody(
      path.join(dir, 'index.rsc'),
      render.handler,
      render.urlFor(payloadPathFor(pathname)),
    );
    return answered.status === 200
      ? { kind: 'redirect', pathname }
      : failed('render', pathname);
  }
  // 200 の文書は、描いたペイロードを必ず持つ。持たないなら約束が破れているので、
  // index.rsc の無いページを黙って書かない
  if (payload === null || said === null) return failed('render', pathname);
  if (said.modified !== null && !isLastModified(said.modified)) {
    return failed('modified', `${pathname} ("${said.modified}")`);
  }
  await writeFile(path.join(dir, 'index.rsc'), Buffer.from(payload));
  return {
    kind: 'document',
    files,
    page: {
      pathname,
      payload: new URL(render.urlFor(payloadPathFor(pathname))).pathname,
      said,
    },
  };
};

export const renderNotFound = async (
  render: Render,
  pathname: string,
): Promise<Rendered> => {
  const { status, files } = await writeHtml(
    path.join(render.clientDir, '404.html'),
    render,
    render.urlFor(pathname),
    { notFoundIsPage: true },
  );
  return status === 500
    ? failed('render', '404.html')
    : { kind: 'document', files, page: null };
};

export const renderShell = async (
  render: Render,
  shell: Shell,
  fallbacks: ReadonlyMap<string, string>,
): Promise<Rendered> => {
  const dir = path.join(render.clientDir, dirFor(shell.pathname));
  const answered = await writeHtml(
    path.join(dir, 'index.html'),
    render,
    render.urlFor(shell.pathname),
    { notFoundIsPage: false, shell: shell.pattern },
  );
  const named = `${shell.location} (${fallbacks.get(shell.pattern) ?? ''})`;
  if (answered.status === 500) return failed('render', shell.location);
  if (answered.status === 404) {
    return failed(
      answered.notFound ? 'shellDisowned' : 'shellRefused',
      shell.location,
    );
  }
  if (answered.shell === null) {
    return failed(
      'shellTaken',
      `the shell for ${named} was answered by another route, which took "${FALLBACK_SEGMENT}" as a value`,
    );
  }
  if (answered.shell !== shell.pattern) {
    return failed(
      'shellTaken',
      `the shell for ${named} was answered by ${fallbacks.get(answered.shell) ?? answered.shell}, which the table tries first — put the shell where that pattern cannot match, with a paths.ts above it`,
    );
  }
  if (answered.payload === null) return failed('render', shell.location);
  await writeFile(path.join(dir, 'index.rsc'), Buffer.from(answered.payload));
  return { kind: 'document', files: answered.files, page: null };
};

/** The shells whose HTML outside its scripts holds the shell pathname. */
export const leakingShells = async (
  clientDir: string,
  shells: readonly Shell[],
): Promise<string[]> =>
  (
    await Promise.all(
      shells.map(async (shell) => {
        const html = await readFile(
          path.join(clientDir, dirFor(shell.pathname), 'index.html'),
          'utf8',
        );
        return writtenOutsideScripts(html).some((written) =>
          written.includes(FALLBACK_SEGMENT),
        )
          ? [shell.location]
          : [];
      }),
    )
  ).flat();

export const writeClientFiles = async (
  clientDir: string,
  rendered: readonly Rendered[],
): Promise<void> => {
  const documents = rendered.flatMap((each) =>
    each.kind === 'document' && each.files !== null ? [each] : [],
  );
  await writeFile(
    path.join(clientDir, CLIENT_FILES_PATH.slice(1)),
    JSON.stringify(
      clientFiles(
        new Map(
          documents.flatMap(({ page, files }) =>
            page === null || files === null ? [] : [[page.payload, files]],
          ),
        ),
        documents.map(({ files }) => files ?? []),
      ),
    ),
  );
};

/** The type each route.ts's `GET` answered with, by the file it wrote. */
export const typesOf = (rendered: readonly Rendered[]): Map<string, string> =>
  new Map(
    rendered.flatMap((each) =>
      each.kind === 'route' && each.type !== null
        ? [[fileAt(each.pathname), each.type] as const]
        : [],
    ),
  );

/** What the build says it wrote, after `k8ordo: wrote `. */
export const summaryOf = (
  plan: PathPlan,
  {
    notFound,
    sitemap: listed,
  }: { readonly notFound: boolean; readonly sitemap: boolean },
): string => {
  const shells =
    plan.shells.length === 0
      ? ''
      : `, ${String(plan.shells.length)} ${plan.shells.length === 1 ? 'shell' : 'shells'} (${plan.shells.map((shell) => shell.location).join(', ')})`;
  return `${String(plan.paths.length)} routes${shells}${notFound ? ' and 404.html' : ''}${listed ? ' and sitemap.xml' : ''}${plan.shells.length === 0 ? '' : ' and _redirects'}`;
};

type Written = {
  readonly status: number;
  /** The page itself said notFound(), rather than a declaration refusing it. */
  readonly notFound: boolean;
  /** The pattern whose shell the handler said it rendered, if any. */
  readonly shell: string | null;
  /**
   * What the payload of the HTML written needs: the files of the client
   * components it names, and the stylesheets its Server Components link;
   * `null` for what was not written as HTML, or whose handler did not say.
   */
  readonly files: readonly string[] | null;
  /** What that HTML says to a search engine; `null` where none was written. */
  readonly said: SaidToSearch | null;
  /** The payload that HTML was rendered from; `null` where no HTML was. */
  readonly payload: ArrayBuffer | null;
};

/**
 * Writes the HTML the handler answered, and says with which status. A page's
 * HTML says the nonce the framework signed its scripts with, which the file
 * says as hashes in its policy: the framework's, with what the application
 * added.
 */
const writeHtml = async (
  file: string,
  { handler, payloadOf, policy }: Render,
  url: string,
  {
    notFoundIsPage,
    shell,
  }: {
    readonly notFoundIsPage: boolean;
    /** For a shell: the pattern that has to have answered, or nothing is written. */
    readonly shell?: string;
  },
): Promise<Written> => {
  const response = await handler(new Request(url));
  const notFound = response.headers.has(NOT_FOUND_HEADER);
  const answered = response.headers.get(SHELL_HEADER);
  const written = {
    status: response.status,
    notFound,
    shell: answered,
    files: null,
    said: null,
    payload: payloadOf(response) ?? null,
  };
  // A page that failed to render is not a page, and neither is a 404 anywhere
  // but the not-found's own file: nothing is written, and the caller stops
  // the build with its name.
  if (response.status === 500) {
    console.error(`k8ordo: ${url} — ${await response.text()}`);
    return written;
  }
  if (response.status === 404 && !notFoundIsPage) return written;
  if (shell !== undefined && (response.status !== 200 || answered !== shell)) {
    return written;
  }
  await mkdir(path.dirname(file), { recursive: true });
  const location = response.headers.get('location');
  if (
    (response.status === 307 || response.status === 308) &&
    location !== null
  ) {
    await writeFile(file, redirectPage(location));
    return written;
  }
  const nonce = response.headers.get(NONCE_HEADER);
  if (nonce === null) {
    throw new Error(
      `framework: ${url} answered HTML without saying the nonce it signed its scripts with`,
    );
  }
  const html = await response.text();
  await writeFile(file, asFile(html, nonce, policy));
  const named = response.headers.get(CLIENT_DEPS_HEADER);
  const linked = response.headers.get(SERVER_STYLESHEETS_HEADER);
  return {
    ...written,
    said: saidToSearch(html),
    files:
      named === null
        ? null
        : [
            ...readClientDeps(named).flatMap(({ js, css }) => js.concat(css)),
            ...(linked === null ? [] : readServerStylesheets(linked)),
          ],
  };
};

/**
 * Writes the body a 200 answered as it is — a route.ts's file, a payload —
 * and says the type it answered with: a file keeps none, so a static host
 * serves it with the type its extension says, and only an adapter that can
 * name a file's type (`vercel()`) serves the GET's. Anything but a 200 is not
 * a file the site has, and nothing is written.
 */
const writeBody = async (
  file: string,
  handler: Handler,
  url: string,
): Promise<{ readonly status: number; readonly type: string | null }> => {
  const response = await handler(new Request(url));
  if (response.status !== 200) {
    if (response.status === 500) {
      console.error(`k8ordo: ${url} — ${await response.text()}`);
    }
    return { status: response.status, type: null };
  }
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  return {
    status: response.status,
    type: response.headers.get('content-type'),
  };
};
