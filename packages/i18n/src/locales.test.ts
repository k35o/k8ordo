import {
  acceptLocale,
  currentLocale,
  localeSetSlot,
  localeStorageSlot,
} from '@k8ordo/contracts';
import { read } from '@k8ordo/field';
import type { ValueOf } from '@k8ordo/field';
import { createElement } from 'react';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { defineLocales } from './locales';
import { message } from './message';
import { text } from './text';

declare module './register' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
  interface Register {
    locale: 'ja' | 'en';
  }
}

const ja = { timeZone: 'Asia/Tokyo', dir: 'ltr' } as const;
const en = { timeZone: 'America/New_York', dir: 'ltr' } as const;
const locales = defineLocales({ locales: { ja, en } });

const request = (headers: Record<string, string>) =>
  new Request('https://example.com/', { headers });

describe('defineLocales', () => {
  it('takes the first locale as the default unless told otherwise', () => {
    expect(locales.default).toBe('ja');
    expect(defineLocales({ locales: { ja, en }, default: 'en' }).default).toBe(
      'en',
    );
    expect(locales.all).toStrictEqual(['ja', 'en']);
    expectTypeOf(locales.default).toEqualTypeOf<'ja' | 'en'>();
    expectTypeOf(locales.all).toEqualTypeOf<ReadonlyArray<'ja' | 'en'>>();
  });

  it("gives back each locale's time zone and text direction", () => {
    const set = defineLocales({
      locales: {
        ja,
        ar: { timeZone: 'Africa/Cairo', dir: 'rtl' },
      },
    });
    expect(set.definitions.ar).toStrictEqual({
      timeZone: 'Africa/Cairo',
      dir: 'rtl',
    });
    expect(set.definitions.ja.dir).toBe('ltr');
    expectTypeOf(set.definitions.ar.dir).toEqualTypeOf<'ltr' | 'rtl'>();
  });

  it('refuses an empty set, a default that is not listed, and a tag that is not BCP 47', () => {
    expect(() => defineLocales({ locales: {} })).toThrow(
      /no locale is defined/u,
    );
    expect(() =>
      // @ts-expect-error -- the locales go under `locales`; the runtime check is for JS callers
      defineLocales({ ja, en }),
    ).toThrow(/^defineLocales: no locales — list them as \{ locales: /u);
    expect(() =>
      // @ts-expect-error -- the default must be one of the list; the runtime check is for JS callers
      defineLocales({ locales: { ja, en }, default: 'fr' }),
    ).toThrow(/default "fr" is not in/u);
    expect(() => defineLocales({ locales: { ja, 'not a tag': en } })).toThrow(
      /not a BCP 47 language tag/u,
    );
  });

  it('refuses a time zone the runtime does not know, and a missing one that would fall back to its own', () => {
    expect(() =>
      defineLocales({
        locales: { ja: { timeZone: 'Asia/Tokio', dir: 'ltr' } },
      }),
    ).toThrow(/the timeZone of "ja", "Asia\/Tokio", is not a time zone/u);
    expect(() =>
      // @ts-expect-error -- timeZone is required; the runtime check is for JS callers
      defineLocales({ locales: { ja: { dir: 'ltr' } } }),
    ).toThrow(/the timeZone of "ja", undefined, is not a time zone/u);
  });

  it('refuses a direction other than ltr and rtl', () => {
    expect(() =>
      defineLocales({
        // @ts-expect-error -- dir is 'ltr' or 'rtl'; the runtime check is for JS callers
        locales: { ja: { timeZone: 'Asia/Tokyo', dir: 'auto' } },
      }),
    ).toThrow(/the dir of "ja", "auto", is neither "ltr" nor "rtl"/u);
  });

  it('checks membership as a type guard', () => {
    expect(locales.is('en')).toBe(true);
    expect(locales.is('fr')).toBe(false);
    expect(locales.is('EN')).toBe(false);
    expect(locales.is(undefined)).toBe(false);
    expectTypeOf(locales.is).guards.toEqualTypeOf<'ja' | 'en'>();
  });
});

describe('negotiate', () => {
  it('tries each requested tag in order: the exact tag, then its language', () => {
    const set = defineLocales({ locales: { ja, en, 'en-GB': en } });
    expect(set.negotiate(['en-GB'])).toBe('en-GB');
    expect(set.negotiate(['en-GB', 'en'])).toBe('en-GB');
    expect(set.negotiate(['en-US', 'en-GB'])).toBe('en');
    expect(set.negotiate(['en-US', 'ja'])).toBe('en');
    expect(set.negotiate(['ja-JP', 'en'])).toBe('ja');
  });

  it('falls back to the first supported locale that speaks a requested language', () => {
    expect(locales.negotiate(['en-US'])).toBe('en');
    expect(locales.negotiate(['fr', 'en-AU', 'ja'])).toBe('en');
    expect(
      defineLocales({ locales: { 'en-US': en, 'en-GB': en } }).negotiate([
        'en',
      ]),
    ).toBe('en-US');
  });

  it('matches tags case-insensitively', () => {
    expect(locales.negotiate(['EN'])).toBe('en');
    expect(
      defineLocales({ locales: { 'en-GB': en } }).negotiate(['en-gb']),
    ).toBe('en-GB');
  });

  it('returns the default when nothing matches, and skips tags that are not BCP 47', () => {
    expect(locales.negotiate([])).toBe('ja');
    expect(locales.negotiate(['fr', 'de'])).toBe('ja');
    expect(locales.negotiate(['***', 'en'])).toBe('en');
  });

  it('accepts any iterable, so navigator.languages passes as is', () => {
    expect(locales.negotiate(new Set(['en']))).toBe('en');
  });

  it('skips null and undefined, so a choice not made yet goes in front as it is', () => {
    expect(locales.negotiate([undefined, 'en'])).toBe('en');
    expect(locales.negotiate([null, 'en'])).toBe('en');
    expect(locales.negotiate([undefined])).toBe('ja');
  });
});

describe('negotiateRequest', () => {
  it('negotiates from Accept-Language, in its order of preference', () => {
    expect(
      locales.negotiateRequest(
        request({ 'accept-language': 'fr;q=0.9, en-US;q=0.8, ja;q=0.5' }),
      ),
    ).toBe('en');
    expect(locales.negotiateRequest(request({}))).toBe('ja');
  });

  it("puts the visitor's choice before the header", () => {
    const asks = request({ 'accept-language': 'en' });
    expect(locales.negotiateRequest(asks, { chosen: 'ja' })).toBe('ja');
    expect(locales.negotiateRequest(asks, { chosen: 'ja-JP' })).toBe('ja');
  });

  it('falls through to the header when there is no choice, or it is not a locale of the set', () => {
    const asks = request({ 'accept-language': 'en' });
    expect(locales.negotiateRequest(asks)).toBe('en');
    expect(locales.negotiateRequest(asks, { chosen: undefined })).toBe('en');
    expect(locales.negotiateRequest(asks, { chosen: null })).toBe('en');
    expect(locales.negotiateRequest(asks, { chosen: 'fr' })).toBe('en');
    expect(locales.negotiateRequest(asks, { chosen: 'en_US' })).toBe('en');
  });

  it('reads no cookie of its own: the choice is what the caller hands it', () => {
    expect(
      locales.negotiateRequest(
        request({ 'accept-language': 'en', cookie: 'locale=ja' }),
      ),
    ).toBe('en');
  });

  it("takes anything with the request's headers, as a page's request prop has them", () => {
    const headers = new Headers({ 'accept-language': 'en' });
    expect(locales.negotiateRequest({ headers })).toBe('en');
  });
});

describe('localize / delocalize', () => {
  it('puts the locale in front of a pathname and takes it back off', () => {
    expect(locales.localize('/ui', 'en')).toBe('/en/ui');
    expect(locales.localize('/', 'en')).toBe('/en');
    expect(locales.localize('', 'en')).toBe('/en');
    expect(locales.delocalize('/en/ui')).toStrictEqual({
      locale: 'en',
      pathname: '/ui',
    });
    expect(locales.delocalize('/en')).toStrictEqual({
      locale: 'en',
      pathname: '/',
    });
    expect(locales.delocalize('/en/')).toStrictEqual({
      locale: 'en',
      pathname: '/',
    });
  });

  it('reports a pathname without a locale segment as such, rather than guessing', () => {
    expect(locales.delocalize('/')).toStrictEqual({
      locale: null,
      pathname: '/',
    });
    expect(locales.delocalize('/fr/ui')).toStrictEqual({
      locale: null,
      pathname: '/fr/ui',
    });
    expect(locales.delocalize('/english')).toStrictEqual({
      locale: null,
      pathname: '/english',
    });
  });

  it('replaces a leading locale segment rather than stacking another, and keeps a segment outside the set', () => {
    expect(locales.localize('/en/ui', 'ja')).toBe('/ja/ui');
    expect(locales.localize('/ja/ui', 'ja')).toBe('/ja/ui');
    expect(locales.localize('/en', 'ja')).toBe('/ja');
    expect(locales.localize('/en/', 'ja')).toBe('/ja');
    expect(locales.localize('/fr/ui', 'en')).toBe('/en/fr/ui');
    expect(locales.localize('/english', 'en')).toBe('/en/english');
  });

  it('refuses to localize something that is not a pathname', () => {
    expect(() => locales.localize('ui', 'en')).toThrow(
      /^locales\.localize: "ui" is not a pathname/u,
    );
  });
});

describe('params', () => {
  it('declares the locale param as one of the set, and nothing else', () => {
    expect(read(locales.params, { locale: 'en', slug: 'x' })).toStrictEqual({
      value: { locale: 'en' },
      issues: [],
    });
    expect(read(locales.params, { locale: 'fr' }).issues).toMatchObject([
      { path: ['locale'], flag: 'typeMismatch' },
    ]);
    expect(read(locales.params, {}).issues).toMatchObject([
      { path: ['locale'], flag: 'valueMissing' },
    ]);
  });

  it('types the locale it reads as the set’s union', () => {
    expectTypeOf<ValueOf<typeof locales.params>>().toEqualTypeOf<{
      locale: 'ja' | 'en';
    }>();
  });
});

describe('message', () => {
  // 登録は後勝ちで、上の describe が別の集合を inline で定義しているので、
  // 文言が読む集合をここで戻す。
  beforeEach(() => {
    defineLocales({ locales: { ja, en } });
  });

  const nav = {
    home: message({ ja: 'ホーム', en: 'Home' }),
    greeting: message({
      ja: (name: string) => `こんにちは、${name}`,
      en: (name) => `Hello, ${name}`,
    }),
  };

  it('renders in the current locale, which is the default when nothing names one', () => {
    expect(nav.home()).toBe('ホーム');
    expect(nav.greeting('k8o')).toBe('こんにちは、k8o');
    expectTypeOf(nav.home).toEqualTypeOf<() => string>();
    expectTypeOf(nav.greeting).toEqualTypeOf<(name: string) => string>();
  });

  it('types the arguments from the annotated variant and holds the others to them', () => {
    expectTypeOf(nav.greeting).parameters.toEqualTypeOf<[name: string]>();
    // @ts-expect-error -- a plain message takes no arguments
    nav.home('x');
    // @ts-expect-error -- the argument is a string
    nav.greeting(1);
    message({
      // @ts-expect-error -- every locale takes the same arguments
      ja: (count: number) => `${String(count)} 件`,
      en: (count: string) => `${count} items`,
    });
  });

  it('refuses a message that lacks a locale where it is read, not where it is declared', () => {
    // 宣言時に throw すると、バンドラが宣言を副作用と見なして使われない文言を
    // 落とせなくなる。だから欠けは描画の瞬間に言う。
    // @ts-expect-error -- every locale needs a text
    const partial = message({ ja: 'x' });
    expect(locales.run('ja', () => partial())).toBe('x');
    expect(() => locales.run('en', () => partial())).toThrow(
      /no text for "en"/u,
    );
  });

  it('throws where no set is defined rather than picking a variant, even while a locale is named', () => {
    const saved = localeSetSlot.get();
    try {
      localeSetSlot.set(undefined);
      expect(() => nav.home()).toThrow(
        /^message: no locale set is defined on this server — import the module that calls defineLocales from the root layout/u,
      );
      expect(() => locales.run('en', () => nav.home())).toThrow(
        /no locale set is defined on this server/u,
      );
    } finally {
      localeSetSlot.set(saved);
    }
  });
});

describe('text', () => {
  // 登録は後勝ちで、上の describe が別の集合を inline で定義しているので、
  // text() が読む集合をここで戻す。
  beforeEach(() => {
    defineLocales({ locales: { ja, en } });
  });

  const home = () => text({ ja: 'ホーム', en: 'Home' });

  it('returns the variant of the current locale, which is the default when nothing names one', () => {
    expect(home()).toBe('ホーム');
    expect(locales.run('en', home)).toBe('Home');
  });

  it('reads the locale at each call, so a variant kept from an earlier call stays in that call’s locale', () => {
    const kept = home();
    expect(locales.run('en', home)).toBe('Home');
    expect(kept).toBe('ホーム');
  });

  it('takes one React element as a variant, for text that holds markup', () => {
    const element = locales.run('en', () =>
      text({
        ja: createElement('b', null, 'ホーム'),
        en: createElement('b', null, 'Home'),
      }),
    );
    expect(element).toMatchObject({ type: 'b', props: { children: 'Home' } });
  });

  it('types the variant it returns, and refuses a locale missing or extra and a variant that is neither text nor an element', () => {
    expectTypeOf(home).returns.toEqualTypeOf<'ホーム' | 'Home'>();
    expectTypeOf(
      text({ ja: createElement('b'), en: createElement('b') }),
    ).toExtend<ReactElement>();
    const refused = () => [
      // @ts-expect-error -- every registered locale needs a variant
      text({ ja: 'ホーム' }),
      // @ts-expect-error -- a locale the set does not have
      text({ ja: 'ホーム', en: 'Home', fr: 'Accueil' }),
      // @ts-expect-error -- one call per text: an object of a component's words is refused
      text({ ja: { title: '注文' }, en: { title: 'Order' } }),
      // @ts-expect-error -- a number is not text; write it into a template literal
      text({ ja: 1, en: 1 }),
      // @ts-expect-error -- a variant is the text itself, not a function returning it
      text({ ja: (name: string) => name, en: (name: string) => name }),
    ];
    expectTypeOf(refused).toBeFunction();
  });

  it('throws when the current locale has no variant, listing those present', () => {
    const partial = () =>
      // @ts-expect-error -- every locale needs a variant
      text({ ja: 'x' });
    expect(locales.run('ja', partial)).toBe('x');
    expect(() => locales.run('en', partial)).toThrow(
      /^text: no text for "en" in \["ja"\]$/u,
    );
  });

  it('throws where no set is defined rather than picking a variant, even while a locale is named', () => {
    const saved = localeSetSlot.get();
    try {
      localeSetSlot.set(undefined);
      expect(home).toThrow(
        /^text: no locale set is defined on this server — import the module that calls defineLocales from the root layout/u,
      );
      expect(() => locales.run('en', home)).toThrow(
        /no locale set is defined on this server/u,
      );
    } finally {
      localeSetSlot.set(saved);
    }
  });
});

describe('getLocale / run (server)', () => {
  it('reads the locale a route accepted for the rest of that request, and what run set', async () => {
    expect(locales.getLocale()).toBe('ja');
    const rendered = await locales.run('en', async () => {
      await Promise.resolve();
      return locales.getLocale();
    });
    expect(rendered).toBe('en');
    const viaRoute = await locales.run('ja', async () => {
      acceptLocale({ locale: 'en' });
      await Promise.resolve();
      return locales.getLocale();
    });
    expect(viaRoute).toBe('en');
    expect(locales.getLocale()).toBe('ja');
  });

  it('refuses to run a locale where there is no AsyncLocalStorage to keep it in', () => {
    const saved = localeStorageSlot.get();
    const { getBuiltinModule } = process;
    try {
      localeStorageSlot.set(undefined);
      Object.assign(process, { getBuiltinModule: undefined });
      expect(() => locales.run('en', () => 'x')).toThrow(
        /no AsyncLocalStorage/u,
      );
    } finally {
      Object.assign(process, { getBuiltinModule });
      localeStorageSlot.set(saved);
    }
  });

  it('keeps concurrent renders apart', async () => {
    const seen = await Promise.all(
      (['en', 'ja', 'en'] as const).map((locale) =>
        locales.run(locale, async () => {
          await new Promise<void>((resolve) => {
            setTimeout(resolve, 1);
          });
          return locales.getLocale();
        }),
      ),
    );
    expect(seen).toStrictEqual(['en', 'ja', 'en']);
  });
});

describe('currentLocale, the locale a library reads through @k8ordo/contracts', () => {
  it('is the locale named, else the default of the set', () => {
    defineLocales({ locales: { ja, en } });
    expect(currentLocale()).toBe('ja');
    expect(locales.run('en', () => currentLocale())).toBe('en');
  });

  it('is null where no set is defined, even while a locale is named', () => {
    // 集合を定義していないアプリでは、サーバーもブラウザも null で揃う。
    const saved = localeSetSlot.get();
    try {
      localeSetSlot.set(undefined);
      expect(currentLocale()).toBeNull();
      expect(locales.run('en', () => currentLocale())).toBeNull();
    } finally {
      localeSetSlot.set(saved);
    }
  });
});
