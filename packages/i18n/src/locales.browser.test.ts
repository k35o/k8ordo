import {
  acceptLocale,
  currentLocale,
  hydratingPathnameSlot,
  localeSetSlot,
} from '@k8ordo/contracts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { defineLocales } from './locales';
import { text } from './text';

declare module './register' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
  interface Register {
    locale: 'ja' | 'en';
  }
}

const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'America/New_York', dir: 'ltr' },
  },
});
const home = () => text({ ja: 'ホーム', en: 'Home' });

describe('getLocale (browser)', () => {
  it('is the first segment of location.pathname, or the default when the URL has none', () => {
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/en/ui');
      expect(locales.getLocale()).toBe('en');
      expect(home()).toBe('Home');
      history.replaceState(null, '', '/ja');
      expect(home()).toBe('ホーム');
      history.replaceState(null, '', '/');
      expect(locales.getLocale()).toBe('ja');
      history.replaceState(null, '', '/fr/ui');
      expect(home()).toBe('ホーム');
    } finally {
      history.replaceState(null, '', original);
    }
  });

  it('throws before a set is defined, naming the module that has to run, whatever the URL starts with', () => {
    const saved = localeSetSlot.get();
    const original = location.pathname;
    try {
      localeSetSlot.set(undefined);
      history.replaceState(null, '', '/en/ui');
      expect(() => home()).toThrow(
        /^text: no locale set is defined in this browser — import the module that calls defineLocales from a client module that loads before any text\(\) call: a Client Component the root layout renders \(with Next\.js, the client providers\)/u,
      );
      history.replaceState(null, '', '/');
      expect(() => home()).toThrow(/no locale set is defined in this browser/u);
    } finally {
      localeSetSlot.set(saved);
      history.replaceState(null, '', original);
    }
  });

  it('takes no locale from a route’s params: the URL already is the locale', () => {
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/ja/ui');
      acceptLocale({ locale: 'en' });
      expect(locales.getLocale()).toBe('ja');
    } finally {
      history.replaceState(null, '', original);
    }
  });

  it('refuses run: the URL is the locale here', () => {
    expect(() => locales.run('en', () => 'x')).toThrow(
      /the URL is the locale/u,
    );
  });

  it("writes a date in the time zone of the URL's locale, not the browser's", () => {
    // 東京は 3/6 0:30、ニューヨークは 3/5 10:30。ブラウザのタイムゾーンが
    // どちらでも、片方のアサーションが落ちる。
    const instant = new Date('2022-03-05T15:30:00Z');
    const numeric = {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    } as const;
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/ja/ui');
      expect(locales.dateTimeFormat(numeric).format(instant)).toBe('2022/3/6');
      history.replaceState(null, '', '/en/ui');
      expect(locales.dateTimeFormat(numeric).format(instant)).toBe('3/5/2022');
    } finally {
      history.replaceState(null, '', original);
    }
  });

  it('gives a library the URL locale, or null without a set whatever the URL spells', () => {
    const saved = localeSetSlot.get();
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/en/ui');
      expect(currentLocale()).toBe('en');
      history.replaceState(null, '', '/fr/ui');
      expect(currentLocale()).toBe('ja');
      localeSetSlot.set(undefined);
      history.replaceState(null, '', '/ja/ui');
      expect(currentLocale()).toBeNull();
    } finally {
      localeSetSlot.set(saved);
      history.replaceState(null, '', original);
    }
  });
});

describe('getLocale under a base', () => {
  beforeEach(() => {
    vi.stubEnv('BASE_URL', '/docs/');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reads the first segment below the base Vite serves the application under', () => {
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/docs/en/ui');
      expect(locales.getLocale()).toBe('en');
      expect(home()).toBe('Home');
      history.replaceState(null, '', '/docs/');
      expect(locales.getLocale()).toBe('ja');
    } finally {
      history.replaceState(null, '', original);
    }
  });

  it('reads the pathname a framework is hydrating as it is given, in the table’s terms', () => {
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/docs/ja/posts/3');
      hydratingPathnameSlot.set('/en/posts/!fallback');
      expect(home()).toBe('Home');
    } finally {
      hydratingPathnameSlot.set(undefined);
      history.replaceState(null, '', original);
    }
  });
});

describe('while a framework hydrates HTML rendered for another pathname', () => {
  it('reads the locale of the pathname the HTML was rendered for, and the URL’s once hydration is done', () => {
    const original = location.pathname;
    try {
      // 404.html はビルドの番兵の pathname で描かれ、どの URL でも配られる
      history.replaceState(null, '', '/en/missing');
      hydratingPathnameSlot.set('/__k8ordo-not-found__/__k8ordo-not-found__');
      expect(home()).toBe('ホーム');
      expect(locales.getLocale()).toBe('ja');
      expect(currentLocale()).toBe('ja');

      hydratingPathnameSlot.set(undefined);

      expect(home()).toBe('Home');
      expect(locales.getLocale()).toBe('en');
    } finally {
      hydratingPathnameSlot.set(undefined);
      history.replaceState(null, '', original);
    }
  });
});
