import { field } from '@k8ordo/field';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { defineCookieState } from '../cookie-state';
import { defineLocalState } from '../storage-state';
import type { Versioning } from './codec';

// v1 は { layout: 'list' | 'cards' } を書いていた。v2 で view に改名した
const viewFields = {
  view: field.enum(['grid', 'table'], { default: 'grid' }),
  pageSize: field.number({ default: 20 }),
};

const migrateView = vi.fn<Versioning<typeof viewFields>['migrate']>((old) => ({
  view: old.layout === 'list' ? 'table' : 'grid',
  pageSize: old.pageSize,
}));

const viewCookie = defineCookieState('view', {
  fields: viewFields,
  version: 2,
  migrate: migrateView,
});

const cookiesWith = (row: unknown): ReadonlyMap<string, string> =>
  new Map([[viewCookie.cookieName, JSON.stringify(row)]]);

beforeEach(() => {
  migrateView.mockClear();
});

describe('version and migrate', () => {
  it('reads a row of the current version as it is', () => {
    const values = viewCookie.parseCookies(
      cookiesWith([2, { view: 'table', pageSize: 50 }]),
    );

    expect(values).toStrictEqual({ view: 'table', pageSize: 50 });
    expect(migrateView).not.toHaveBeenCalled();
  });

  it('migrates a row an older version wrote before the fields read it', () => {
    const values = viewCookie.parseCookies(
      cookiesWith([1, { layout: 'list', pageSize: 50 }]),
    );

    expect(values).toStrictEqual({ view: 'table', pageSize: 50 });
    expect(migrateView).toHaveBeenCalledWith(
      { layout: 'list', pageSize: 50 },
      1,
    );
  });

  it('reads a row written before the definition had a version as version 0', () => {
    const values = viewCookie.parseCookies(cookiesWith({ layout: 'list' }));

    expect(values).toStrictEqual({ view: 'table', pageSize: 20 });
    expect(migrateView).toHaveBeenCalledWith({ layout: 'list' }, 0);
  });

  it('reads what migrate returns field by field', () => {
    const values = viewCookie.parseCookies(
      cookiesWith([1, { layout: 'list', pageSize: 'many' }]),
    );

    expect(values).toStrictEqual({ view: 'table', pageSize: 20 });
  });

  it('reads a row a failing migrate cannot turn as nothing stored, and says so with the key', () => {
    const thrown = new Error('unexpected shape');
    const failing = defineCookieState('failing', {
      fields: viewFields,
      version: 2,
      migrate: () => {
        throw thrown;
      },
    });
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const values = failing.parseCookies(
        new Map([[failing.cookieName, '[1,{"layout":"list"}]']]),
      );

      expect(values).toStrictEqual({ view: 'grid', pageSize: 20 });
      expect(logged).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining('"failing"'),
        thrown,
      );
    } finally {
      logged.mockRestore();
    }
  });

  it('says nothing of a row migrate turns', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      viewCookie.parseCookies(cookiesWith([1, { layout: 'list' }]));

      expect(logged).not.toHaveBeenCalled();
    } finally {
      logged.mockRestore();
    }
  });

  it('salvages a row a newer version wrote without migrating it', () => {
    const values = viewCookie.parseCookies(
      cookiesWith([3, { view: 'table', pageSize: 'all', sort: 'new' }]),
    );

    expect(values).toStrictEqual({ view: 'table', pageSize: 20 });
    expect(migrateView).not.toHaveBeenCalled();
  });

  it('writes the version together with the values', () => {
    expect(viewCookie.cookie({ view: 'table' }, new Map())[1]).toBe(
      '[2,{"view":"table","pageSize":20}]',
    );
  });

  it('writes a cookie an older version wrote back in the current one, the patch over it', () => {
    const [, value] = viewCookie.cookie(
      { view: 'grid' },
      cookiesWith([1, { layout: 'list', pageSize: 50 }]),
    );

    expect(value).toBe('[2,{"view":"grid","pageSize":50}]');
  });

  it('refuses to write over a cookie a failing migrate cannot turn', () => {
    const thrown = new Error('unexpected shape');
    const failing = defineCookieState('failing', {
      fields: viewFields,
      version: 2,
      migrate: () => {
        throw thrown;
      },
    });

    expect(() =>
      failing.cookie(
        { view: 'table' },
        new Map([[failing.cookieName, '[1,{"layout":"list"}]']]),
      ),
    ).toThrow(
      expect.objectContaining({
        message: expect.stringContaining('"failing"'),
        cause: thrown,
      }),
    );
  });

  it('refuses a version that is not a positive integer', () => {
    for (const version of [0, -1, 1.5, Number.NaN]) {
      expect(() =>
        defineLocalState('bad-version', {
          fields: viewFields,
          version,
          migrate: () => ({}),
        }),
      ).toThrow(
        /^defineLocalState: "bad-version" version must be a positive integer/u,
      );
    }
  });

  it('keeps the keys migrate returns to the fields', () => {
    expect(MigrateKeysCheckedByTypes).toBeInstanceOf(Function);
  });
});

// 型検査だけが目的で、呼ばない
const MigrateKeysCheckedByTypes = (): void => {
  defineLocalState('typed', {
    fields: viewFields,
    version: 2,
    // @ts-expect-error `layout` is not a field any more
    migrate: (old) => ({ layout: old.layout }),
  });
};

describe('inlineRead of a versioned local state', () => {
  const theme = defineLocalState('theme', {
    fields: { mode: field.enum(['light', 'dark']) },
    version: 2,
    migrate: () => ({}),
  });

  const evaluateWith = (text: string | null): unknown => {
    const storage: Pick<Storage, 'getItem'> = { getItem: () => text };
    // oxlint-disable-next-line no-new-func, no-implied-eval -- the expression under test is generated source; evaluating it is the test
    const read = new Function(
      'localStorage',
      `return ${theme.inlineRead()};`,
    ) as (storage: Pick<Storage, 'getItem'>) => unknown;
    return read(storage);
  };

  it('evaluates to the values of a row of the current version', () => {
    expect(evaluateWith('[2,{"mode":"dark"}]')).toStrictEqual({ mode: 'dark' });
  });

  it('evaluates to null for a row of another version, which only migrate can read', () => {
    expect(evaluateWith('[1,{"mode":"dark"}]')).toBeNull();
    expect(evaluateWith('{"mode":"dark"}')).toBeNull();
    expect(evaluateWith('[2,"dark"]')).toBeNull();
    expect(evaluateWith('[2,{"mode":"dark"},"extra"]')).toBeNull();
  });
});
