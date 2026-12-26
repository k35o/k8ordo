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
import { cached } from './cached';
import {
  cookies,
  nonce,
  requestHeaders,
  waitUntil,
  withRequest,
} from './request-scope';

const SHARED =
  'belongs to one request, and what cached() keeps is handed to every visitor — read it before the call, and pass what it says as an argument';

describe('cached', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** A function answering `<name> <how often it was loaded>`. */
  const counted = (maxAge = 60) => {
    let loads = 0;
    return cached(
      async (name: string) => {
        loads += 1;
        await Promise.resolve();
        return `${name} ${String(loads)}`;
      },
      { maxAge },
    );
  };

  it('answers the same arguments from the first load, until the answer is maxAge old', async () => {
    const read = counted(60);

    expect(await read('a')).toBe('a 1');
    vi.advanceTimersByTime(59_999);
    expect(await read('a')).toBe('a 1');
    vi.advanceTimersByTime(1);
    expect(await read('a')).toBe('a 2');
  });

  it('loads each set of arguments apart, a number from the text that spells it', async () => {
    let loads = 0;
    const read = cached(
      (_first: string | number | null, _second?: string) => {
        loads += 1;
        return loads;
      },
      { maxAge: 60 },
    );

    expect([
      await read(1),
      await read('1'),
      await read(null),
      await read('null'),
      await read('a', 'b'),
      await read('a,b'),
      await read(1),
    ]).toStrictEqual([1, 2, 3, 4, 5, 6, 1]);
  });

  it('has calls made while an answer loads wait for that one load', async () => {
    const read = counted();
    expect(await Promise.all([read('a'), read('a'), read('a')])).toStrictEqual([
      'a 1',
      'a 1',
      'a 1',
    ]);
  });

  it('forgets the answer for the arguments, and no other', async () => {
    const read = counted();
    await read('a');
    await read('b');

    read.forget('a');

    expect(await read('b')).toBe('b 2');
    expect(await read('a')).toBe('a 3');
  });

  it('forgets every answer', async () => {
    const read = counted();
    await read('a');
    await read('b');

    read.forgetAll();

    expect(await read('a')).toBe('a 3');
    expect(await read('b')).toBe('b 4');
  });

  it('keeps nothing of a load that began before its arguments were forgotten', async () => {
    const read = counted();
    const before = read('a');

    read.forget('a');

    expect(await before).toBe('a 1');
    expect(await read('a')).toBe('a 2');
  });

  it('does not keep a rejection', async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValue('up');
    const read = cached(load, { maxAge: 60 });

    await expect(read()).rejects.toThrow('down');
    expect(await read()).toBe('up');
  });

  it('keeps the thousand answers used last', async () => {
    const read = counted();
    await read('used');
    await read('unused');
    for (let index = 0; index < 999; index += 1) {
      await read(String(index));
      await read('used');
    }

    expect(await read('used')).toBe('used 1');
    expect(await read('unused')).toBe('unused 1002');
  });

  it.each([
    ['cookies()', cookies],
    ['requestHeaders()', requestHeaders],
    ['nonce()', nonce],
    [
      'waitUntil()',
      () => {
        waitUntil(Promise.resolve());
      },
    ],
  ])('refuses %s in what it keeps, by name', async (name, readRequest) => {
    const read = cached(
      () => {
        readRequest();
      },
      { maxAge: 60 },
    );
    await withRequest(new Request('https://k8ordo.test/'), async () => {
      expect(readRequest).not.toThrow();
      await expect(read()).rejects.toThrow(`${name} ${SHARED}`);
    });
  });

  it('refuses an argument that nothing can be looked up by', () => {
    const read = cached((id: number) => id, { maxAge: 60 }) as unknown as (
      ...args: readonly unknown[]
    ) => Promise<number>;
    expect(() => read(1, { id: 1 })).toThrow(
      new TypeError(
        'cached: argument 2 is an object, which says nothing to look an answer up by — pass the values it is told apart by, such as its id',
      ),
    );
  });

  it.each([0, -1, Number.NaN])('refuses a maxAge of %s', (maxAge) => {
    expect(() => cached(() => null, { maxAge })).toThrow(
      new TypeError(
        `cached: maxAge is the seconds an answer is kept, a number above 0 — got ${String(maxAge)}`,
      ),
    );
  });
});

describe('cached, in a built application', () => {
  let built: BuiltFixture;

  beforeAll(async () => {
    built = await buildFixture('cached');
  }, 120_000);

  afterAll(async () => {
    await built.dispose();
  });

  const text = async (pathname: string, method = 'GET'): Promise<string> => {
    const response = await built.handler(
      new Request(`https://k8ordo.test${pathname}`, { method }),
    );
    return response.text();
  };

  it('is shared by every request, until an answer to one forgets it', async () => {
    expect(await text('/product')).toContain('product 1, load 1');
    expect(await text('/product')).toContain('product 1, load 1');

    await text('/forget', 'POST');

    expect(await text('/product')).toContain('product 1, load 2');
  });

  it.each([
    ['/visitor', 'cookies()'],
    ['/en', 'the current locale'],
  ])('fails the request to %s, which keeps %s', async (pathname, what) => {
    await expect(text(pathname)).rejects.toThrow(`${what} ${SHARED}`);
  });
});
