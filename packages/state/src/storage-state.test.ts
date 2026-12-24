import { field } from '@k8ordo/field';
import { describe, expect, it } from 'vite-plus/test';

import { defineMemoryState } from './memory-state';
import { defineLocalState, defineSessionState } from './storage-state';

const storageWith = (
  rows: Record<string, string>,
): Pick<Storage, 'getItem'> => ({
  getItem: (key) => rows[key] ?? null,
});

/**
 * Plays the browser: evaluates the inline expression with `localStorage` and
 * `sessionStorage` bound to fakes, the way an inline `<script>` would see the
 * real ones.
 */
const evaluateInline = (
  expression: string,
  storage: Pick<Storage, 'getItem'>,
  session: Pick<Storage, 'getItem'> = storageWith({}),
): unknown => {
  // oxlint-disable-next-line no-new-func, no-implied-eval -- the expression under test is generated source; evaluating it is the test
  const read = new Function(
    'localStorage',
    'sessionStorage',
    `return ${expression};`,
  ) as (
    storage: Pick<Storage, 'getItem'>,
    session: Pick<Storage, 'getItem'>,
  ) => unknown;
  return read(storage, session);
};

describe('defineLocalState', () => {
  it('refuses a field a state never holds, naming it', () => {
    expect(() =>
      defineLocalState('strict-local', {
        // @ts-expect-error a state never holds a password
        fields: { secret: field.password() },
      }),
    ).toThrow(
      /^defineLocalState: local field "secret" is a password, which a state never holds$/u,
    );
    expect(() =>
      defineLocalState('nullable-local', {
        // @ts-expect-error nor a nullable, at any depth
        fields: { rows: field.list(field.nullable(field.string())) },
      }),
    ).toThrow(
      /^defineLocalState: local field "rows\[\]" is nullable, which a state never holds$/u,
    );
    expect(() =>
      defineLocalState('present-local', {
        // @ts-expect-error nor a present, which has no value to start from
        fields: { note: field.present(field.string()) },
      }),
    ).toThrow(
      /^defineLocalState: local field "note" is present, which a state never holds$/u,
    );
    expect(() =>
      defineLocalState('record-local', {
        // @ts-expect-error nor a record
        fields: { open: field.record(field.boolean()) },
      }),
    ).toThrow(
      /^defineLocalState: local field "open" is a record, which a state never holds$/u,
    );
    expect(() =>
      defineLocalState('either-local', {
        // @ts-expect-error nor an either, which has no value to start from
        fields: { id: field.either([field.integer(), field.string()]) },
      }),
    ).toThrow(
      /^defineLocalState: local field "id" is an either, which a state never holds$/u,
    );
    expect(() =>
      defineLocalState('union-local', {
        // @ts-expect-error nor a union, which has no value to start from
        fields: { target: field.union('kind', { a: field.object({}) }) },
      }),
    ).toThrow(
      /^defineLocalState: local field "target" is a union, which a state never holds$/u,
    );
    expect(() =>
      defineLocalState('unknown-local', {
        // @ts-expect-error nor what it could not check
        fields: { draft: field.object({ body: field.unknown() }) },
      }),
    ).toThrow(
      /^defineLocalState: local field "draft\.body" is unknown, which a state never holds$/u,
    );
  });

  it('refuses a version without a migrate, and a migrate without a version', () => {
    expect(() =>
      // @ts-expect-error a version comes with its migrate
      defineLocalState('half', { fields: {}, version: 2 }),
    ).toThrow(/^defineLocalState: "half" has a version but no migrate$/u);
    expect(() =>
      // @ts-expect-error a migrate comes with its version
      defineLocalState('half', { fields: {}, migrate: () => ({}) }),
    ).toThrow(/^defineLocalState: "half" has a migrate but no version$/u);
  });

  it('exposes the storage key the store writes under', () => {
    const theme = defineLocalState('theme', {
      fields: { mode: field.enum(['light', 'dark']) },
    });
    expect(theme.storageKey).toBe('k8ordo-state:theme');
  });
});

describe('inlineRead', () => {
  const theme = defineLocalState('theme', {
    fields: { mode: field.enum(['light', 'dark']) },
  });

  it('evaluates to the stored object before hydration', () => {
    const stored = storageWith({
      [theme.storageKey]: JSON.stringify({ mode: 'dark' }),
    });
    expect(evaluateInline(theme.inlineRead(), stored)).toStrictEqual({
      mode: 'dark',
    });
  });

  it('evaluates to null when nothing is stored', () => {
    expect(evaluateInline(theme.inlineRead(), storageWith({}))).toBeNull();
  });

  it('evaluates to null instead of throwing on corrupt JSON', () => {
    const stored = storageWith({ [theme.storageKey]: '{"mode":' });
    expect(evaluateInline(theme.inlineRead(), stored)).toBeNull();
  });

  it('evaluates to null when the stored JSON is not an object', () => {
    for (const text of ['5', '"dark"', 'null', '["dark"]']) {
      const stored = storageWith({ [theme.storageKey]: text });
      expect(evaluateInline(theme.inlineRead(), stored)).toBeNull();
    }
  });

  it('evaluates to null when storage itself cannot be read', () => {
    const blocked: Pick<Storage, 'getItem'> = {
      getItem: () => {
        throw new DOMException('denied', 'SecurityError');
      },
    };
    expect(evaluateInline(theme.inlineRead(), blocked)).toBeNull();
  });

  it('is usable as an expression in any position', () => {
    const stored = storageWith({
      [theme.storageKey]: JSON.stringify({ mode: 'dark' }),
    });
    const mode = evaluateInline(
      `(${theme.inlineRead()} ?? { mode: 'light' }).mode`,
      stored,
    );
    expect(mode).toBe('dark');
  });

  it('escapes the key so no key can break the literal or close the script', () => {
    const odd = defineLocalState('a"b\\c</script><d', {
      fields: { n: field.number({ default: 0 }) },
    });
    const expression = odd.inlineRead();
    expect(expression).not.toContain('</script>');
    expect(expression).not.toContain('<');
    const stored = storageWith({ [odd.storageKey]: JSON.stringify({ n: 3 }) });
    expect(evaluateInline(expression, stored)).toStrictEqual({ n: 3 });
  });
});

describe('defineSessionState', () => {
  const draft = defineSessionState('draft', {
    fields: { step: field.integer({ default: 1 }) },
  });

  it('refuses a field a state never holds, naming it', () => {
    expect(() =>
      defineSessionState('strict-session', {
        // @ts-expect-error a state never holds a file
        fields: { upload: field.file() },
      }),
    ).toThrow(
      /^defineSessionState: session field "upload" is a file, which a state never holds$/u,
    );
  });

  it('exposes the storage key the store writes under', () => {
    expect(draft.storageKey).toBe('k8ordo-state:draft');
  });

  it('reads sessionStorage before hydration, never localStorage', () => {
    const row = { [draft.storageKey]: JSON.stringify({ step: 3 }) };

    expect(
      evaluateInline(draft.inlineRead(), storageWith({}), storageWith(row)),
    ).toStrictEqual({ step: 3 });
    expect(
      evaluateInline(draft.inlineRead(), storageWith(row), storageWith({})),
    ).toBeNull();
  });
});

describe('defineMemoryState', () => {
  it('detaches the definition from the initial-values object it was given', () => {
    const initial = { open: false };
    const def = defineMemoryState('detached', { initial });
    initial.open = true;
    expect(def.initial.open).toBe(false);
  });
});
