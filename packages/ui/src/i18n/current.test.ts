import { defineLocales } from '@k8ordo/i18n';
import { resetLocales } from '@k8ordo/i18n/testing';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
} from 'vite-plus/test';

import { resetMessages } from '../testing';
import { getLocale, getMessages, registerMessages } from './current';
import { en } from './en';
import { ja } from './ja';

// @k8ordo/i18n の集合も ui の辞書も globalThis に登録されるので、テストの
// 前後でどちらも消す
const reset = (): void => {
  resetLocales();
  resetMessages();
};
beforeEach(reset);
afterEach(reset);

const tokyo = { timeZone: 'Asia/Tokyo', dir: 'ltr' } as const;
const utc = { timeZone: 'UTC', dir: 'ltr' } as const;

describe('getMessages', () => {
  it('speaks Japanese where the application has defined no locale set', () => {
    expect(getLocale()).toBe('ja');
    expect(getMessages()).toBe(ja);
  });

  it("follows @k8ordo/i18n's current locale, which is the set's default when nothing names one", () => {
    const locales = defineLocales({ locales: { ja: tokyo, en: utc } });
    expect(getMessages()).toBe(ja);
    expect(locales.run('en', () => getMessages())).toBe(en);
  });

  it("reads a regional tag's language when the tag has no text of its own", () => {
    const locales = defineLocales({
      locales: { 'ja-JP': tokyo, 'en-US': utc },
    });
    expect(getMessages()).toBe(ja);
    expect(locales.run('en-US', () => getMessages())).toBe(en);
  });

  it('reads a registered dictionary, and a registered one over the built-in', () => {
    const locales = defineLocales({ locales: { ja: tokyo, fr: utc } });
    const fr = { ...en, close: 'Fermer' };
    registerMessages('fr', fr);
    expect(locales.run('fr', () => getMessages().close)).toBe('Fermer');
    registerMessages('ja', { ...ja, close: '閉じる（Esc）' });
    expect(getMessages().close).toBe('閉じる（Esc）');
  });

  it('refuses a locale nothing has text for, naming how to register it', () => {
    const locales = defineLocales({ locales: { ja: tokyo, fr: utc } });
    expect(() => locales.run('fr', () => getMessages())).toThrow(
      /^getMessages: no built-in text for "fr" — register it with registerMessages\("fr", …\)/u,
    );
  });

  it('refuses to register a tag that is not BCP 47, naming it', () => {
    expect(() => {
      // @ts-expect-error -- a tag that is not BCP 47 is no locale of a set either; at run time it is refused by name
      registerMessages('en_US', en);
    }).toThrow(
      new TypeError('registerMessages: "en_US" is not a BCP 47 language tag'),
    );
  });

  it("takes only a locale of @k8ordo/i18n's registered set", () => {
    expectTypeOf(registerMessages).toBeCallableWith('fr', en);
    // @ts-expect-error -- de is not in the set the tests register
    expectTypeOf(registerMessages).toBeCallableWith('de', en);
  });

  it('goes back to the built-in text once the registered dictionaries are reset', () => {
    registerMessages('ja', { ...ja, close: '閉じる（Esc）' });
    expect(getMessages().close).toBe('閉じる（Esc）');
    resetMessages();
    expect(getMessages()).toBe(ja);
  });
});
