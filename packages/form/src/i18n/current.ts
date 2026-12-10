import { currentLocale, formMessagesSlot } from '@k8ordo/contracts';
import type { RegisteredLocale } from '@k8ordo/i18n';

import { en } from './en';
import { ja } from './ja';
import type { Messages } from './messages';

const BUILT_IN: Readonly<Record<string, Messages>> = { ja, en };

// RSC と SSR は 1 つのプロセスの別のモジュールグラフなので、登録は
// @k8ordo/i18n の集合と同じく globalThis に置く。片方のグラフで登録した
// 辞書を、もう片方の描画も読める。
const REGISTRY = formMessagesSlot<Messages>();

const registry = (): Map<string, Messages> => {
  const existing = REGISTRY.get();
  if (existing !== undefined) return existing;
  const created = new Map<string, Messages>();
  REGISTRY.set(created);
  return created;
};

/**
 * Forgets every dictionary `registerMessages` registered, so a form speaks
 * the built-in `ja` and `en` again. For tests, through
 * `@k8ordo/form/testing`.
 */
export const resetMessages = (): void => {
  REGISTRY.set(undefined);
};

/**
 * Registers the words a form shows for a refused value in one locale — a
 * locale `ja` and `en` do not cover, or one of them with some flags replaced
 * (`{ ...en, valueMissing: () => 'Required.' }`). Call it in a module the
 * server loads before `prepareForm` and `parseForm` run — next to
 * `@k8ordo/i18n`'s `defineLocales` when the application has one; the browser
 * never reads the words. The last registration for a locale wins. The locale
 * is one of the set `@k8ordo/i18n`'s `Register` declares, so a tag the application does not serve is a type error; without
 * `@k8ordo/i18n` a form speaks `ja`, and any tag type-checks. A tag that is
 * not BCP 47 is refused.
 */
export const registerMessages = (
  locale: RegisteredLocale,
  messages: Messages,
): void => {
  try {
    Intl.getCanonicalLocales(locale);
  } catch {
    throw new RangeError(
      `registerMessages: ${JSON.stringify(locale)} is not a BCP 47 language tag`,
    );
  }
  registry().set(locale, messages);
};

const find = (tag: string): Messages | undefined =>
  registry().get(tag) ?? BUILT_IN[tag];

/**
 * The words in the locale the form speaks: `@k8ordo/i18n`'s current locale,
 * or `ja` when the application has none. A registered dictionary wins over a
 * built-in one; a regional tag without one of its own (`en-US`) reads its
 * language's (`en`).
 */
export const getMessages = (api: string): Messages => {
  const locale = currentLocale() ?? 'ja';
  const messages = find(locale) ?? find(new Intl.Locale(locale).language);
  if (messages === undefined) {
    throw new TypeError(
      `${api}: no words for ${JSON.stringify(locale)} — register them with registerMessages(${JSON.stringify(locale)}, …) from '@k8ordo/form/i18n'`,
    );
  }
  return messages;
};
