import { field } from '@k8ordo/field';
import { href } from '@k8ordo/router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import { definePageState } from './page-state';
import type { StateOf } from './use-app-state';

const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    tags: field.list(field.string()),
    sort: field.enum(['new', 'old']),
  },
});

describe('parseUrl', () => {
  it('fills every absent param with its default', () => {
    expect(listState.parseUrl(new URLSearchParams())).toStrictEqual({
      q: '',
      page: 1,
      tags: [],
      sort: undefined,
    });
  });

  it('reads the string the URL carries as the declared kind', () => {
    const parsed = listState.parseUrl(new URLSearchParams('q=shoes&page=3'));
    expect(parsed.q).toBe('shoes');
    expect(parsed.page).toBe(3);
  });

  it('salvages one broken param to its own default without dropping the rest', () => {
    const parsed = listState.parseUrl(new URLSearchParams('page=zero&q=shoes'));
    expect(parsed.page).toBe(1);
    expect(parsed.q).toBe('shoes');
  });

  it('treats a constraint violation like any other broken param', () => {
    expect(listState.parseUrl(new URLSearchParams('page=0')).page).toBe(1);
    expect(listState.parseUrl(new URLSearchParams('page=1.5')).page).toBe(1);
  });

  it('collects repeated params into a list', () => {
    expect(
      listState.parseUrl(new URLSearchParams('tags=a&tags=b')).tags,
    ).toStrictEqual(['a', 'b']);
  });

  it('drops the items of a list it refuses and keeps the rest', () => {
    const picks = definePageState('picks', {
      url: { tags: field.list(field.enum(['sale', 'new'])) },
    });
    expect(
      picks.parseUrl(new URLSearchParams('tags=sale&tags=old&tags=new')).tags,
    ).toStrictEqual(['sale', 'new']);
  });

  it('reads the first of repeated params into a single field', () => {
    expect(listState.parseUrl(new URLSearchParams('q=red&q=blue')).q).toBe(
      'red',
    );
  });

  it('reads the record shape frameworks hand to a page', () => {
    const parsed = listState.parseUrl({
      q: 'x',
      tags: ['a', 'b'],
      page: undefined,
    });
    expect(parsed).toStrictEqual({
      q: 'x',
      page: 1,
      tags: ['a', 'b'],
      sort: undefined,
    });
  });

  it('ignores params the fields do not name', () => {
    expect(listState.parseUrl(new URLSearchParams('other=1')).q).toBe('');
  });

  it('leaves a field with no empty value undefined until the URL provides it', () => {
    expect(listState.parseUrl(new URLSearchParams()).sort).toBeUndefined();
    expect(listState.parseUrl(new URLSearchParams('sort=new')).sort).toBe(
      'new',
    );
    expect(
      listState.parseUrl(new URLSearchParams('sort=newest')).sort,
    ).toBeUndefined();
  });

  it('reads a boolean as true and false, anything else as its default', () => {
    const flags = definePageState('flags', {
      url: { open: field.boolean({ default: true }) },
    });
    expect(flags.parseUrl(new URLSearchParams('open=false')).open).toBe(false);
    expect(flags.parseUrl(new URLSearchParams('open=1')).open).toBe(true);
    expect(flags.parseUrl(new URLSearchParams()).open).toBe(true);
  });
});

describe('definePageState', () => {
  it('refuses a list with a default in the url — [] could never be written', () => {
    expect(() =>
      definePageState('tags', {
        url: { tags: field.list(field.string(), { default: ['x'] }) },
      }),
    ).toThrow(
      /^definePageState: url field "tags" is a list with a default — an absent param and an empty list are the same URL/u,
    );
  });

  it('refuses an object in the url, which a param cannot spell', () => {
    expect(() =>
      definePageState('nested', {
        // @ts-expect-error a URL param holds one string or a list of them
        url: { filter: field.object({ min: field.number() }) },
      }),
    ).toThrow(
      /^definePageState: url field "filter" is an object, which a URL param cannot spell$/u,
    );
  });

  it('refuses what only a form declares, naming it', () => {
    expect(() =>
      definePageState('form-field', {
        // @ts-expect-error a state never requires a value
        url: { q: field.string({ required: true }) },
      }),
    ).toThrow(
      /^definePageState: url field "q" is required — a state reads an absent value as its default$/u,
    );
    expect(() =>
      definePageState('password-field', {
        // @ts-expect-error a password is a form's control, never a state's
        url: { secret: field.password() },
      }),
    ).toThrow(
      /^definePageState: url field "secret" is a password, which a state never holds$/u,
    );
    expect(() =>
      definePageState('nullable-field', {
        // @ts-expect-error a state reads an absent value as its default
        url: { note: field.nullable(field.string()) },
      }),
    ).toThrow(
      /^definePageState: url field "note" is nullable, which a state never holds$/u,
    );
    expect(() =>
      definePageState('optional-field', {
        // @ts-expect-error nor does it tell one from a value left out
        entry: { note: field.optional(field.string()) },
      }),
    ).toThrow(
      /^definePageState: entry field "note" is optional, which a state never holds$/u,
    );
  });

  it('keeps a url field’s messages, for a GET form whose fields they are', () => {
    const words = { rangeUnderflow: 'Page 1 or later' };
    const paged = definePageState('worded', {
      url: { page: field.integer({ min: 1, messages: words }) },
    });
    expect(paged.url.page.messages).toBe(words);
  });

  it('refuses messages outside the url, where nothing shows them', () => {
    expect(() =>
      definePageState('worded-entry', {
        // @ts-expect-error an entry is shown to no visitor
        entry: { step: field.integer({ messages: { badInput: 'A step' } }) },
      }),
    ).toThrow(
      /^definePageState: entry field "step" has messages — a state shows a visitor no refusal; only a GET form whose fields are a url declaration does$/u,
    );
  });

  it('round-trips an empty list through the URL', () => {
    expect(listState.href('', { tags: [] })).toBe('');
    expect(listState.parseUrl(new URLSearchParams()).tags).toStrictEqual([]);
  });

  it('round-trips a boolean through the URL in one spelling', () => {
    const flags = definePageState('flags', {
      url: { open: field.boolean({ default: true }) },
    });
    expect(flags.href('', { open: false })).toBe('?open=false');
    expect(flags.href('', { open: true })).toBe('');
  });
});

describe('href', () => {
  it('omits every field that sits at its default', () => {
    expect(listState.href('/products', { page: 2 })).toBe('/products?page=2');
    expect(listState.href('/products', { page: 1 })).toBe('/products');
    expect(listState.href('/products')).toBe('/products');
  });

  it('writes an empty value only where the default is another, so the URL reads it back', () => {
    const blankState = definePageState('blank', {
      url: {
        q: field.string(),
        scope: field.string({ default: 'all' }),
        open: field.boolean(),
        shown: field.boolean({ default: true }),
        sort: field.enum(['new', 'old']),
      },
    });
    expect(
      blankState.href('/products', {
        q: '',
        scope: '',
        open: false,
        shown: false,
        sort: undefined,
      }),
    ).toBe('/products?scope=&shown=false');
  });

  it('serializes a list as repeated params', () => {
    expect(listState.href('', { tags: ['a', 'b'] })).toBe('?tags=a&tags=b');
  });

  it('round-trips through parseUrl', () => {
    const link = listState.href('', { q: 'x', page: 3 });
    const parsed = listState.parseUrl(new URLSearchParams(link));
    expect(parsed.q).toBe('x');
    expect(parsed.page).toBe(3);
  });

  it('round-trips the numbers of an enum, and reads another as the default', () => {
    const pager = definePageState('pager', {
      url: { size: field.enum([10, 20, 50], { default: 10 }) },
    });
    const link = pager.href('', { size: 20 });
    expect(link).toBe('?size=20');
    expect(pager.parseUrl(new URLSearchParams(link)).size).toBe(20);
    expect(pager.parseUrl(new URLSearchParams('?size=30')).size).toBe(10);
  });

  it('refuses a value of another kind instead of writing garbage', () => {
    expect(() => listState.href('', { page: '2' as never })).toThrow(
      /^href: url field "page" holds a string, which field\.integer\(\) cannot write to a URL$/u,
    );
  });

  it('puts the state on the URL the router built, the route table checking the pattern there', () => {
    expect(
      listState.href(href('/posts/:slug', { slug: 'a b' }), { page: 2 }),
    ).toBe('/posts/a%20b?page=2');
  });

  it('takes the empty URL for the page itself, as a link relative to it', () => {
    expect(listState.href('', { page: 2 })).toBe('?page=2');
    expect(listState.href('')).toBe('');
  });

  it('rewrites only its own params, keeping the others where they were', () => {
    expect(
      listState.href('/products?ref=mail&page=5&tags=x&tags=y&utm=a', {
        page: 2,
      }),
    ).toBe('/products?ref=mail&utm=a&page=2');
    expect(listState.href('/products?page=5&q=old')).toBe('/products');
  });

  it('keeps the spelling of the params it does not own', () => {
    expect(listState.href('/products?name=a%20b&x=c+d', { q: 'é' })).toBe(
      '/products?name=a%20b&x=c+d&q=%C3%A9',
    );
  });

  it('keeps the fragment of the URL it is given, having no hash slot', () => {
    expect(listState.href('/products#reviews', { page: 2 })).toBe(
      '/products?page=2#reviews',
    );
    expect(listState.href('/products?page=5#reviews')).toBe(
      '/products#reviews',
    );
  });

  it('takes an absolute URL as well', () => {
    expect(
      listState.href('https://example.com/products?x=1', { page: 2 }),
    ).toBe('https://example.com/products?x=1&page=2');
  });

  it('keeps the URL literal in the type, so a typed route survives', () => {
    expectTypeOf(listState.href('/products', { page: 2 })).toEqualTypeOf<
      '/products' | `/products?${string}`
    >();
    expectTypeOf(listState.href('', { page: 2 })).toEqualTypeOf<
      '' | `?${string}`
    >();
    expectTypeOf(
      listState.href(href('/products'), { page: 2 }),
    ).toEqualTypeOf<string>();
  });
});

const deckState = definePageState('deck', {
  url: { mode: field.enum(['view', 'present'], { default: 'view' }) },
  hash: field.integer({ min: 1, default: 1 }),
});

describe('the hash slot', () => {
  it('builds a link whose fragment is the value', () => {
    expect(deckState.href('/items', { hash: 3 })).toBe('/items#3');
    expect(deckState.href('/items', { mode: 'present', hash: 3 })).toBe(
      '/items?mode=present#3',
    );
  });

  it('writes no fragment for the default', () => {
    expect(deckState.href('/items', { hash: 1 })).toBe('/items');
    expect(deckState.href('/items')).toBe('/items');
  });

  it('writes an empty value only where the default is another', () => {
    const shownState = definePageState('shown', {
      hash: field.boolean({ default: true }),
    });
    expect(shownState.href('/items', { hash: false })).toBe('/items#false');
    expect(shownState.href('/items', { hash: true })).toBe('/items');
    const openState = definePageState('open', { hash: field.boolean() });
    expect(openState.href('/items', { hash: false })).toBe('/items');
    expect(openState.href('/items', { hash: true })).toBe('/items#true');
  });

  it('replaces the fragment of the URL it is given, and drops it at the default', () => {
    expect(deckState.href('/items#old', { hash: 3 })).toBe('/items#3');
    expect(deckState.href('/items?ref=x#old')).toBe('/items?ref=x');
  });

  it('percent-encodes a fragment, so any string is one value', () => {
    const noteState = definePageState('note', { hash: field.string() });
    expect(noteState.href('/items', { hash: 'a b%41#c' })).toBe(
      '/items#a%20b%2541%23c',
    );
  });

  it('keeps the path literal in the type, with or without a fragment', () => {
    expectTypeOf(deckState.href('/items', { hash: 2 })).toEqualTypeOf<
      '/items' | `/items?${string}` | `/items#${string}`
    >();
  });

  it('can be the only slot', () => {
    const tabState = definePageState('tab', {
      hash: field.enum(['a', 'b'], { default: 'a' }),
    });
    expect(tabState.href('/items', { hash: 'b' })).toBe('/items#b');
  });

  it('refuses a list, which a fragment cannot spell', () => {
    expect(() =>
      // @ts-expect-error a fragment holds one value
      definePageState('many', { hash: field.list(field.string()) }),
    ).toThrow(
      /^definePageState: hash field "hash" is a list, which a fragment cannot spell$/u,
    );
  });

  it('rejects a url or entry field named hash beside it, the name the value takes in the state', () => {
    expect(() =>
      definePageState('clash', {
        url: { hash: field.string() },
        // @ts-expect-error hash is the name the fragment's value takes
        hash: field.string(),
      }),
    ).toThrow(
      /^definePageState: "clash" declares hash beside a url or entry field named hash/u,
    );
  });
});

describe('the entry slot', () => {
  it('rejects a field declared in both url and entry, naming it', () => {
    expect(() =>
      definePageState('twice', {
        url: { q: field.string() },
        // @ts-expect-error q is already a url field
        entry: { q: field.string() },
      }),
    ).toThrow(/^definePageState: "twice" declares in both url and entry: q$/u);
  });

  it('rejects a definition with neither slot', () => {
    // @ts-expect-error at least one slot is required
    expect(() => definePageState('empty', {})).toThrow(
      /^definePageState: "empty" declares neither url, entry nor hash$/u,
    );
  });

  it('holds an object, which a history entry keeps whole', () => {
    const wizard = definePageState('wizard', {
      entry: {
        draft: field.object({ step: field.integer({ default: 1 }) }),
      },
    });
    expect(wizard.href('/signup')).toBe('/signup');
    expect(wizard.href('/signup?step=2#top')).toBe('/signup?step=2#top');
  });
});

describe('parseUrl type', () => {
  it('derives the value types from the fields', () => {
    const parsed = listState.parseUrl(new URLSearchParams());
    expectTypeOf(parsed).toEqualTypeOf<{
      q: string;
      page: number;
      tags: string[];
      sort: 'new' | 'old' | undefined;
    }>();
  });

  it('types a date as its string and a boolean without undefined', () => {
    const typed = definePageState('typed', {
      url: {
        from: field.date(),
        open: field.boolean(),
        picks: field.list(field.enum(['a', 'b'])),
      },
    });
    expectTypeOf(typed.parseUrl(new URLSearchParams())).toEqualTypeOf<{
      from: string | undefined;
      open: boolean;
      picks: Array<'a' | 'b'>;
    }>();
  });

  it('keeps the types of fields held in a variable', () => {
    const fields = { sort: field.enum(['new', 'old'], { default: 'new' }) };
    const sorted = definePageState('sorted', { url: fields });
    expectTypeOf(sorted.parseUrl(new URLSearchParams()).sort).toEqualTypeOf<
      'new' | 'old'
    >();
  });
});

describe('href under a base', () => {
  beforeEach(() => {
    vi.stubEnv('BASE_URL', '/docs/');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('adds no base of its own, keeping the one the router put on the URL', () => {
    expect(listState.href('/products', { page: 2 })).toBe('/products?page=2');
    expect(listState.href(href('/products'), { page: 2 })).toBe(
      '/docs/products?page=2',
    );
  });
});

describe('StateOf', () => {
  it('is one object of a page state’s url, entry and hash values, as useAppState returns them', () => {
    const viewer = definePageState('viewer', {
      url: { q: field.string() },
      entry: { open: field.boolean() },
      hash: field.integer({ default: 1 }),
    });
    expectTypeOf<StateOf<typeof viewer>>().branded.toEqualTypeOf<{
      q: string;
      open: boolean;
      hash: number;
    }>();
  });
});
