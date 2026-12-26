import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { buildFixture } from '../../fixtures/build';
import type { BuiltFixture } from '../../fixtures/build';

const ORIGIN = 'https://k8ordo.test';

let built: BuiltFixture | undefined;

const told: Array<{ message: string; pathname: string }> = [];
const refuses = { now: false };

const answer = (
  request: string | Request,
  held: Array<Promise<unknown>> = [],
): Promise<Response> => {
  if (built === undefined) throw new Error('the fixture was not built');
  return built.handler(
    typeof request === 'string' ? new Request(`${ORIGIN}${request}`) : request,
    {
      waitUntil: (promise) => {
        held.push(promise);
      },
    },
  );
};

// フィクスチャの on-error.server.ts は、知らされたことをここに積む
beforeAll(async () => {
  Object.assign(globalThis, { told, refuses });
  built = await buildFixture('on-error');
}, 120_000);

beforeEach(() => {
  told.length = 0;
  refuses.now = false;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await built?.dispose();
  Reflect.deleteProperty(globalThis, 'told');
  Reflect.deleteProperty(globalThis, 'refuses');
});

const postedForm = async (): Promise<Request> => {
  const html = await (await answer('/')).text();
  const name = /name="(\$ACTION_ID_[^"]+)"/u.exec(html)?.[1];
  if (name === undefined) throw new Error('the page wrote no form');
  const body = new FormData();
  body.set(name, '');
  return new Request(`${ORIGIN}/`, {
    method: 'POST',
    headers: { origin: ORIGIN },
    body,
  });
};

describe('src/on-error.server.ts', () => {
  it.each([
    ['a Server Component', '/server', 'the server component failed'],
    [
      'a client component as the HTML is rendered',
      '/client',
      'the client component failed',
    ],
  ])('is told once of what %s threw', async (_what, pathname, message) => {
    const held: Array<Promise<unknown>> = [];

    const response = await answer(pathname, held);
    await response.text().catch(() => undefined);
    await Promise.all(held);

    expect(told).toStrictEqual([{ message, pathname }]);
  });

  it.each([
    ['a route.ts', '/answered', 'the route failed'],
    ['a guard.ts', '/guarded', 'the guard failed'],
  ])(
    'is told once of what %s threw, which still rejects for the host to answer',
    async (_what, pathname, message) => {
      const held: Array<Promise<unknown>> = [];

      await expect(answer(pathname, held)).rejects.toThrow(message);
      await Promise.all(held);

      expect(told).toStrictEqual([{ message, pathname }]);
    },
  );

  it('is told once of what a Server Action threw', async () => {
    const request = await postedForm();
    const held: Array<Promise<unknown>> = [];

    await answer(request, held)
      .then((response) => response.text())
      .catch(() => undefined);
    await Promise.all(held);

    expect(told).toStrictEqual([
      { message: 'the action failed', pathname: '/' },
    ]);
  });

  it('is told of a waitUntil() that rejected, before what the host waits for settles', async () => {
    const held: Array<Promise<unknown>> = [];

    const response = await answer('/later', held);
    await Promise.all(held);

    expect(await response.text()).toBe('answered');
    expect(told).toStrictEqual([
      { message: 'the save failed', pathname: '/later' },
    ]);
  });

  it('is told nothing of notFound(), which is an answer', async () => {
    const response = await answer('/refused');

    expect(await response.text()).toContain('nothing here');
    expect(response.status).toBe(404);
    expect(told).toStrictEqual([]);
  });

  it('changes no answer by failing itself, which is logged', async () => {
    refuses.now = true;
    const held: Array<Promise<unknown>> = [];

    const response = await answer('/later', held);

    expect(await response.text()).toBe('answered');
    await expect(Promise.all(held)).resolves.toBeDefined();
    expect(console.error).toHaveBeenLastCalledWith(
      'k8ordo: src/on-error.server.ts failed',
      expect.objectContaining({ message: 'the reporter is down' }),
    );
  });
});

describe('the files the browser is told by', () => {
  const textOf = async (side: 'rsc' | 'ssr' | 'client'): Promise<string> => {
    const dir = path.join(built?.out ?? '', side);
    const files = (await readdir(dir, { recursive: true })).filter((file) =>
      file.endsWith('.js'),
    );
    return (
      await Promise.all(
        files.map((file) => readFile(path.join(dir, file), 'utf8')),
      )
    ).join('\n');
  };

  it('are in the browser’s build and no other', async () => {
    const [client, rsc, ssr] = await Promise.all([
      textOf('client'),
      textOf('rsc'),
      textOf('ssr'),
    ]);

    for (const mark of ['MARK_ON_CLIENT_ERROR', 'MARK_DOCUMENT_ERROR']) {
      expect(client).toContain(mark);
      expect(rsc).not.toContain(mark);
      expect(ssr).not.toContain(mark);
    }
    expect(client).not.toContain('the reporter is down');
  });
});
