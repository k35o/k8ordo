import {
  mkdtemp,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'vite-plus/test';

import { writeStaticVercelOutput, writeVercelOutput } from './vercel-output';
import type { VercelOptions } from './vercel-output';

type Entry = {
  readonly default: { readonly fetch: (request: Request) => Promise<Response> };
};

type Route = {
  readonly src?: string;
  readonly dest?: string;
  readonly status?: number;
  readonly handle?: string;
  readonly headers?: { readonly Location?: string };
  readonly continue?: boolean;
  readonly caseSensitive?: boolean;
};

/** Vercel は src をパスの全体に当て、caseSensitive が無ければ大文字と小文字を区別しない */
const matches = (route: Route | undefined, pathname: string): boolean =>
  new RegExp(
    `^(?:${route?.src ?? ''})$`,
    route?.caseSensitive === true ? '' : 'i',
  ).test(pathname);

let root: string;
let output: string;

const read = async (file: string): Promise<unknown> =>
  JSON.parse(await readFile(path.join(output, file), 'utf8')) as unknown;

const filesUnder = async (dir: string): Promise<string[]> =>
  (
    await readdir(path.join(output, dir), {
      recursive: true,
      withFileTypes: true,
    })
  )
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(
        path.join(output, dir),
        path.join(entry.parentPath, entry.name),
      ),
    )
    .toSorted();

// 本物のビルドは要らない: 書き出すのは dist の 3 つのディレクトリの写しと設定だけ
beforeAll(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'k8ordo-vercel-'));
  output = path.join(root, '.vercel', 'output');
  const dist = path.join(root, 'dist');
  await mkdir(path.join(dist, 'client', 'assets'), { recursive: true });
  await mkdir(path.join(dist, 'rsc'), { recursive: true });
  await mkdir(path.join(dist, 'ssr'), { recursive: true });
  await writeFile(
    path.join(dist, 'client', 'assets', 'app-abc123.js'),
    'export {};',
  );
  await writeFile(
    path.join(dist, 'client', 'assets', 'app-abc123.js.br'),
    'br',
  );
  await writeFile(
    path.join(dist, 'client', 'assets', 'app-abc123.js.gz'),
    'gz',
  );
  await writeFile(path.join(dist, 'client', 'archive.tar.gz'), 'a download');
  // ハンドラは隣の ssr を相対パスで読む。組み上がったものと同じ形
  await writeFile(
    path.join(dist, 'rsc', 'index.js'),
    `export default async (request) => {
      const { rendered } = await import('../ssr/index.js');
      return new Response(rendered(new URL(request.url).pathname));
    };`,
  );
  await writeFile(
    path.join(dist, 'ssr', 'index.js'),
    'export const rendered = (pathname) => "<p>" + pathname + "</p>";',
  );
  // vercel pull が書いたもの。出力を書き直しても残す
  await mkdir(output, { recursive: true });
  await writeFile(path.join(root, '.vercel', 'project.json'), '{}');
  await writeFile(path.join(output, 'from-an-earlier-build.txt'), 'stale');

  await writeVercelOutput(
    root,
    {
      client: path.join(dist, 'client'),
      rsc: path.join(dist, 'rsc'),
      ssr: path.join(dist, 'ssr'),
    },
    '/',
  );
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('writeVercelOutput', () => {
  it('sends every request that names no file to the handler', async () => {
    const { version, routes } = (await read('config.json')) as {
      version: number;
      routes: readonly Route[];
    };

    expect(version).toBe(3);
    expect(routes.slice(0, 2)).toStrictEqual([
      { handle: 'filesystem' },
      { src: '^/.*$', dest: '/handler' },
    ]);
  });

  it('ships the client build as static files, without the copies compressed for serve', async () => {
    expect(await filesUnder('static')).toStrictEqual([
      'archive.tar.gz',
      path.join('assets', 'app-abc123.js'),
    ]);
  });

  it('declares the handler a streaming Node.js function', async () => {
    expect(await read('functions/handler.func/.vc-config.json')).toStrictEqual({
      runtime: 'nodejs26.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: false,
      supportsResponseStreaming: true,
    });
  });

  it('hands Vercel the handler as fetch, able to reach the ssr build beside it', async () => {
    const entry = path.join(output, 'functions', 'handler.func', 'index.mjs');
    const { default: fn } = (await import(pathToFileURL(entry).href)) as Entry;
    const response = await fn.fetch(
      new Request('https://example.test/products/1'),
    );
    expect(await response.text()).toBe('<p>/products/1</p>');
  });

  it('starts from an empty output, leaving what vercel pull wrote beside it', async () => {
    expect(await readdir(output)).not.toContain('from-an-earlier-build.txt');
    expect(
      await readFile(path.join(root, '.vercel', 'project.json'), 'utf8'),
    ).toBe('{}');
  });

  it('adds the headers framework() declared ahead of every route, and goes on', async () => {
    await writeVercelOutput(
      root,
      {
        client: path.join(root, 'dist', 'client'),
        rsc: path.join(root, 'dist', 'rsc'),
        ssr: path.join(root, 'dist', 'ssr'),
      },
      '/',
      { 'X-Content-Type-Options': 'nosniff' },
    );

    const { routes } = (await read('config.json')) as {
      routes: readonly Route[];
    };

    expect(routes.slice(0, 2)).toStrictEqual([
      {
        src: '^/.*$',
        headers: { 'X-Content-Type-Options': 'nosniff' },
        continue: true,
      },
      { handle: 'filesystem' },
    ]);
  });

  it('passes maxDuration and regions on to the function, and leaves out what was not given', async () => {
    const dirs = {
      client: path.join(root, 'dist', 'client'),
      rsc: path.join(root, 'dist', 'rsc'),
      ssr: path.join(root, 'dist', 'ssr'),
    };

    await writeVercelOutput(root, dirs, '/', {}, { maxDuration: 800 });
    const durationOnly = await read('functions/handler.func/.vc-config.json');
    await writeVercelOutput(
      root,
      dirs,
      '/',
      {},
      { maxDuration: 'max', regions: ['hnd1'] },
    );

    expect(durationOnly).toStrictEqual({
      runtime: 'nodejs26.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: false,
      supportsResponseStreaming: true,
      maxDuration: 800,
    });
    expect(await read('functions/handler.func/.vc-config.json')).toStrictEqual({
      runtime: 'nodejs26.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: false,
      supportsResponseStreaming: true,
      maxDuration: 'max',
      regions: ['hnd1'],
    });
  });
});

describe('writeVercelOutput under a base', () => {
  let under: string;

  // base を '/site/' にしたビルド。client/ の中身はその下で配られる
  beforeAll(async () => {
    under = await mkdtemp(path.join(tmpdir(), 'k8ordo-vercel-base-'));
    const dist = path.join(under, 'dist');
    await mkdir(path.join(dist, 'client', 'assets'), { recursive: true });
    await mkdir(path.join(dist, 'rsc'), { recursive: true });
    await mkdir(path.join(dist, 'ssr'), { recursive: true });
    await writeFile(
      path.join(dist, 'client', 'assets', 'app-abc123.js'),
      'export {};',
    );
    await writeFile(path.join(dist, 'rsc', 'index.js'), 'export default {};');
    await writeVercelOutput(
      under,
      {
        client: path.join(dist, 'client'),
        rsc: path.join(dist, 'rsc'),
        ssr: path.join(dist, 'ssr'),
      },
      '/site.v2/',
    );
  });

  afterAll(async () => {
    await rm(under, { recursive: true, force: true });
  });

  it('puts the client build at its URL under the base', async () => {
    const files = await readdir(
      path.join(under, '.vercel', 'output', 'static', 'site.v2', 'assets'),
    );
    expect(files).toStrictEqual(['app-abc123.js']);
  });
});

/** ファイルの後の書き換えの経路のうち、最初に合うものの宛先 */
const destOf = (routes: readonly Route[], pathname: string) =>
  routes
    .slice(
      routes.findIndex((route) => route.handle === 'filesystem') + 1,
      routes.findIndex((route) => route.handle === 'hit'),
    )
    .find((route) => matches(route, pathname)) ?? null;

/** The first route ahead of the files that answers it, or `null`. */
const answeredBeforeFiles = (routes: readonly Route[], pathname: string) =>
  routes
    .slice(
      0,
      routes.findIndex((route) => route.handle === 'filesystem'),
    )
    .find((route) => route.continue !== true && matches(route, pathname)) ??
  null;

/** Where Vercel redirects it before looking for a file, or `null`. */
const redirectedTo = (
  routes: readonly Route[],
  pathname: string,
): string | null => {
  const route = answeredBeforeFiles(routes, pathname);
  const location = route?.headers?.Location;
  if (route?.src === undefined || location === undefined) return null;
  return pathname.replace(new RegExp(route.src, 'iu'), location);
};

describe('writeStaticVercelOutput', () => {
  let built: string;

  /** static-basic の書き換え: ページでない URL のペイロード、殻の文書、殻のペイロード */
  const REWRITES = [
    { from: '/en/posts/first/index.rsc', to: '/en/posts/!fallback/' },
    { from: '/en/posts/:p1', to: '/en/posts/!fallback/' },
    { from: '/en/posts/:p1/index.rsc', to: '/en/posts/!fallback/index.rsc' },
  ];

  type Config = {
    readonly version: number;
    readonly routes: readonly Route[];
    readonly overrides?: Readonly<Record<string, { contentType: string }>>;
  };

  const writeConfig = async (
    base: string,
    notFound: boolean,
    routes?: VercelOptions,
    types: ReadonlyMap<string, string> = new Map(),
  ): Promise<Config> => {
    await writeStaticVercelOutput(
      { root: built, client: path.join(built, 'dist', 'client'), base },
      {
        rewrites: REWRITES.map((rule) => ({
          from: `${base.slice(0, -1)}${rule.from}`,
          to: `${base.slice(0, -1)}${rule.to}`,
        })),
        notFound,
        types,
      },
      routes,
    );
    const config = JSON.parse(
      await readFile(
        path.join(built, '.vercel', 'output', 'config.json'),
        'utf8',
      ),
    ) as Config;
    expect(config.version).toBe(3);
    return config;
  };

  const writeStatic = async (
    base: string,
    notFound: boolean,
    routes?: VercelOptions,
  ): Promise<readonly Route[]> =>
    (await writeConfig(base, notFound, routes)).routes;

  beforeEach(async () => {
    built = await mkdtemp(path.join(tmpdir(), 'k8ordo-vercel-static-'));
    const client = path.join(built, 'dist', 'client');
    await mkdir(path.join(client, 'en', 'posts', '!fallback'), {
      recursive: true,
    });
    await mkdir(path.join(client, 'assets'), { recursive: true });
    await writeFile(path.join(client, 'index.html'), '<p>home</p>');
    await writeFile(
      path.join(client, 'en', 'posts', '!fallback', 'index.html'),
      '<p>shell</p>',
    );
    await writeFile(
      path.join(client, 'en', 'posts', '!fallback', 'index.rsc'),
      'shell payload',
    );
    await mkdir(path.join(client, 'story book'));
    await writeFile(
      path.join(client, 'story book', 'index.html'),
      '<p>its own</p>',
    );
    await writeFile(path.join(client, 'assets', 'app-abc123.js'), 'export {};');
    await writeFile(path.join(client, '404.html'), '<p>not found</p>');
    await writeFile(path.join(client, '_redirects'), '/a /b 200\n');
    await writeFile(path.join(client, '_headers'), '/*\n  X-A: b\n');
  });

  afterEach(async () => {
    await rm(built, { recursive: true, force: true });
  });

  it('ships the client build as static files, without the _redirects and _headers Vercel never reads, and no function', async () => {
    await writeStatic('/', true);
    const written = path.join(built, '.vercel', 'output');

    expect(
      (
        await readdir(path.join(written, 'static'), {
          recursive: true,
          withFileTypes: true,
        })
      )
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path.relative(
            path.join(written, 'static'),
            path.join(entry.parentPath, entry.name),
          ),
        )
        .toSorted(),
    ).toStrictEqual([
      '404.html',
      path.join('assets', 'app-abc123.js'),
      path.join('en', 'posts', '!fallback', 'index.html'),
      path.join('en', 'posts', '!fallback', 'index.rsc'),
      'index.html',
      path.join('story book', 'index.html'),
    ]);
    expect(await readdir(written)).not.toContain('functions');
  });

  it('rewrites only once no file answered, in the order _redirects gives', async () => {
    const routes = await writeStatic('/', true);

    const rewrites = routes.slice(
      routes.findIndex((route) => route.handle === 'filesystem') + 1,
    );
    expect(rewrites.slice(0, 3).map((route) => route.dest)).toStrictEqual([
      '/en/posts/!fallback/index.html',
      '/en/posts/!fallback/index.html',
      '/en/posts/!fallback/index.rsc',
    ]);
    expect(
      rewrites.slice(0, 3).every((route) => route.caseSensitive === true),
    ).toBe(true);
  });

  it.each([
    ['/en/posts/3', '/en/posts/!fallback/index.html'],
    ['/en/posts/3/index.rsc', '/en/posts/!fallback/index.rsc'],
    ['/en/posts/first/index.rsc', '/en/posts/!fallback/index.html'],
    ['/EN/posts/3', '/404.html'],
    ['/en/posts/3/4', '/404.html'],
  ])('answers %s with %s', async (pathname, dest) => {
    const routes = await writeStatic('/', true);

    expect(destOf(routes, pathname)?.dest).toBe(dest);
  });

  it.each([
    ['/en/posts/3/', '/en/posts/3'],
    ['/en/posts/3/index.html', '/en/posts/3'],
    ['/en/posts/%E3%81%82/', '/en/posts/%E3%81%82'],
    ['/index.html', '/'],
    ['/nope/', '/nope'],
  ])('redirects %s to its one URL, %s', async (pathname, location) => {
    const routes = await writeStatic('/', true);

    expect(redirectedTo(routes, pathname)).toBe(location);
  });

  it.each(['/', '/en/posts/3', '/en/posts/3/index.rsc', '/assets/app.js'])(
    'leaves %s to the files',
    async (pathname) => {
      const routes = await writeStatic('/', true);

      expect(answeredBeforeFiles(routes, pathname)).toBeNull();
    },
  );

  it.each([
    '//evil.test/',
    '/\\evil.test/',
    '/\t/evil.test/',
    '//evil.test/index.html',
  ])(
    'makes no Location of %j, which a browser reads as another host',
    async (pathname) => {
      const routes = await writeStatic('/', true);

      expect(redirectedTo(routes, pathname)).toBeNull();
    },
  );

  it.each(['/story%20book/', '/story%20book/index.html'])(
    'serves %s from public/ at its trailing slash, which its relative URLs need',
    async (pathname) => {
      const routes = await writeStatic('/', true);

      expect(answeredBeforeFiles(routes, pathname)?.dest).toBe(
        '/story%20book/index.html',
      );
    },
  );

  it('answers 404.html asked for by name under 404', async () => {
    const routes = await writeStatic('/', true);

    expect(answeredBeforeFiles(routes, '/404.html')).toMatchObject({
      dest: '/404.html',
      status: 404,
    });
  });

  it('redirects to the URL under the base, and leaves the base itself alone', async () => {
    const routes = await writeStatic('/site/', true);

    expect(redirectedTo(routes, '/site/en/posts/3/')).toBe('/site/en/posts/3');
    expect(redirectedTo(routes, '/site/index.html')).toBe('/site/');
    expect(redirectedTo(routes, '/site/')).toBeNull();
    expect(redirectedTo(routes, '/other/')).toBeNull();
  });

  it('answers what nothing rewrote with 404.html under 404', async () => {
    const routes = await writeStatic('/', true);

    expect(destOf(routes, '/nope')).toStrictEqual({
      src: '^/.*$',
      dest: '/404.html',
      status: 404,
    });
  });

  it('leaves what nothing rewrote to Vercel without a 404.html', async () => {
    const routes = await writeStatic('/', false);

    expect(destOf(routes, '/nope')).toBeNull();
  });

  it.each([
    [
      '/',
      '/assets/app-abc123.js',
      ['/assets/', '/en/assets/app-abc123.js', '/index.html'],
    ],
    [
      '/site.v2/',
      '/site.v2/assets/app-abc123.js',
      [
        '/site.v2/assets/',
        '/site.v2/en/assets/app-abc123.js',
        '/siteXv2/assets/app-abc123.js',
        '/assets/app-abc123.js',
      ],
    ],
  ])(
    'under the base %s, marks %s immutable once a file answered, matching the whole path as Vercel does, and nothing else',
    async (base, hashed, others) => {
      const routes = await writeStatic(base, true);

      expect(routes.at(-2)).toStrictEqual({ handle: 'hit' });
      expect(routes.at(-1)).toMatchObject({
        headers: { 'cache-control': 'public, max-age=31536000, immutable' },
        continue: true,
        important: true,
      });
      expect(matches(routes.at(-1), hashed)).toBe(true);
      for (const pathname of others) {
        expect(matches(routes.at(-1), pathname)).toBe(false);
      }
    },
  );

  it('puts beforeFiles ahead of the files and beforeNotFound between the shells and 404.html, each as given and in order', async () => {
    const accept = [
      { type: 'header', key: 'accept', value: '.*text/markdown.*' },
    ] as const;

    const routes = await writeStatic('/', true, {
      beforeFiles: [
        {
          src: '^/.*$',
          headers: { 'X-Content-Type-Options': 'nosniff' },
          continue: true,
        },
        {
          src: '^/((?:[^/]+/)*[^/]+)/$',
          status: 308,
          headers: { Location: '/$1' },
        },
        {
          src: '^/en/posts/([a-z0-9-]+)$',
          has: accept,
          dest: '/en/posts/$1/article.md',
          check: true,
          caseSensitive: true,
        },
      ],
      beforeNotFound: [
        { src: '^/.*$', headers: { Vary: 'Accept' }, continue: true },
        { src: '^/.*$', has: accept, dest: '/not-found.md', status: 404 },
      ],
    });

    expect(routes).toStrictEqual([
      {
        src: '^/.*$',
        headers: { 'X-Content-Type-Options': 'nosniff' },
        continue: true,
      },
      {
        src: '^/((?:[^/]+/)*[^/]+)/$',
        status: 308,
        headers: { Location: '/$1' },
      },
      {
        src: '^/en/posts/([a-z0-9-]+)$',
        has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
        dest: '/en/posts/$1/article.md',
        check: true,
        caseSensitive: true,
      },
      {
        src: '^\\/story\\x2520book\\/(?:index\\.html)?$',
        dest: '/story%20book/index.html',
        caseSensitive: true,
      },
      { src: '^\\/index\\.html$', status: 308, headers: { Location: '/' } },
      {
        src: '^(/(?:[^/\\\\\\x00-\\x20\\x7f]+/)*[^/\\\\\\x00-\\x20\\x7f]+)/(?:index\\.html)?$',
        status: 308,
        headers: { Location: '$1' },
      },
      { src: '^\\/404\\.html$', dest: '/404.html', status: 404 },
      { handle: 'filesystem' },
      {
        src: '^\\/en\\/posts\\/first\\/index\\.rsc$',
        dest: '/en/posts/!fallback/index.html',
        caseSensitive: true,
      },
      {
        src: '^\\/en\\/posts\\/[^/]+$',
        dest: '/en/posts/!fallback/index.html',
        caseSensitive: true,
      },
      {
        src: '^\\/en\\/posts\\/[^/]+\\/index\\.rsc$',
        dest: '/en/posts/!fallback/index.rsc',
        caseSensitive: true,
      },
      { src: '^/.*$', headers: { Vary: 'Accept' }, continue: true },
      {
        src: '^/.*$',
        has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
        dest: '/not-found.md',
        status: 404,
      },
      { src: '^/.*$', dest: '/404.html', status: 404 },
      { handle: 'hit' },
      {
        src: '^\\/assets\\/.+$',
        headers: { 'cache-control': 'public, max-age=31536000, immutable' },
        continue: true,
        important: true,
      },
    ]);
  });

  it('adds the headers framework() declared ahead of beforeFiles, which may write a name over', async () => {
    const beforeFiles = [
      { src: '^/feed$', headers: { 'X-Frame-Options': 'SAMEORIGIN' } },
    ];
    await writeStaticVercelOutput(
      { root: built, client: path.join(built, 'dist', 'client'), base: '/' },
      { rewrites: [], notFound: false, types: new Map() },
      { beforeFiles },
      { 'X-Frame-Options': 'DENY' },
    );

    const { routes } = JSON.parse(
      await readFile(
        path.join(built, '.vercel', 'output', 'config.json'),
        'utf8',
      ),
    ) as Config;

    expect(routes.slice(0, 2)).toStrictEqual([
      { src: '^/.*$', headers: { 'X-Frame-Options': 'DENY' }, continue: true },
      ...beforeFiles,
    ]);
  });

  it('puts the client build, the rewrites and 404.html under the base', async () => {
    const routes = await writeStatic('/site/', true);

    expect(
      await readdir(path.join(built, '.vercel', 'output', 'static', 'site')),
    ).toContain('index.html');
    expect(destOf(routes, '/site/en/posts/3')?.dest).toBe(
      '/site/en/posts/!fallback/index.html',
    );
    expect(destOf(routes, '/en/posts/3')?.dest).toBe('/site/404.html');
  });

  it("serves a route.ts's file with the type its GET answered, keyed under the base", async () => {
    const { overrides } = await writeConfig(
      '/site/',
      true,
      {},
      new Map([
        ['feed', 'application/rss+xml;charset=utf-8'],
        ['en/posts/a b/article.md', 'text/markdown; charset=utf-8'],
      ]),
    );

    expect(overrides).toStrictEqual({
      'site/feed': { contentType: 'application/rss+xml;charset=utf-8' },
      'site/en/posts/a b/article.md': {
        contentType: 'text/markdown; charset=utf-8',
      },
    });
  });

  it('writes the types in the order of the files, whichever order the build wrote them in', async () => {
    const { overrides } = await writeConfig(
      '/',
      true,
      {},
      new Map([
        ['posts.json', 'application/json'],
        ['feed', 'application/rss+xml;charset=utf-8'],
        ['en/feed', 'application/rss+xml;charset=utf-8'],
      ]),
    );

    expect(Object.keys({ ...overrides })).toStrictEqual([
      'en/feed',
      'feed',
      'posts.json',
    ]);
  });

  it('leaves a file whose GET named no type to its extension', async () => {
    const config = await writeConfig('/', true);

    expect(config).not.toHaveProperty('overrides');
  });
});
