import { currentLocale, uiMessagesSlot } from '@k8ordo/contracts';
import type { RegisteredLocale } from '@k8ordo/i18n';

import { en } from './en';
import { ja } from './ja';
import type { Messages } from './messages';

const BUILT_IN: Readonly<Record<string, Messages>> = { ja, en };

// RSC と SSR は 1 つのプロセスの別のモジュールグラフなので、登録は
// @k8ordo/i18n の集合と同じく globalThis に置く。片方のグラフで登録した
// 辞書を、もう片方の描画も読める。
const REGISTRY = uiMessagesSlot<Messages>();

const registry = (): Map<string, Messages> => {
  const existing = REGISTRY.get();
  if (existing !== undefined) return existing;
  const created = new Map<string, Messages>();
  REGISTRY.set(created);
  return created;
};

/**
 * Forgets every dictionary `registerMessages` registered, so the components
 * speak the built-in `ja` and `en` again. For tests, through
 * `@k8ordo/ui/testing`.
 */
export const resetMessages = (): void => {
  REGISTRY.set(undefined);
};

/**
 * Registers the built-in text for one locale — a locale `ja` and `en` do not
 * cover, or one of them with some keys replaced (`{ ...en, close: 'Dismiss' }`).
 * Call it in a module both the server and the browser import — next to
 * `@k8ordo/i18n`'s `defineLocales` when the application has one; the last
 * registration for a locale wins. The locale is one of the set
 * `@k8ordo/i18n`'s `Register` declares, written as the set spells it, so a
 * tag the application does not serve is a type error. Without
 * `@k8ordo/i18n` the components speak `ja`, so that is the one locale worth
 * registering, and any tag type-checks. A tag that is not BCP 47 is refused.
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

/**
 * The locale the components speak: `@k8ordo/i18n`'s current locale, or `ja`
 * when the application has defined no locale set or does not use
 * `@k8ordo/i18n` at all. Not a hook.
 */
export const getLocale = (): string => currentLocale() ?? 'ja';

const find = (tag: string): Messages | undefined =>
  registry().get(tag) ?? BUILT_IN[tag];

/**
 * The built-in text in the locale the components speak. A registered
 * dictionary wins over a built-in one; a regional tag without one of its own
 * (`en-US`) reads its language's (`en`). Not a hook: a Server Component
 * calls it as readily as a Client Component.
 */
export const getMessages = (): Messages => {
  const locale = getLocale();
  const messages = find(locale) ?? find(new Intl.Locale(locale).language);
  if (messages === undefined) {
    throw new TypeError(
      `getMessages: no built-in text for ${JSON.stringify(locale)} — register it with registerMessages(${JSON.stringify(locale)}, …) from '@k8ordo/ui/i18n'`,
    );
  }
  return messages;
};
