import {
  inBrowser,
  localeSetSlot,
  localeStorage,
  namedLocale,
} from '@k8ordo/contracts';
import type { LocaleStorage } from '@k8ordo/contracts';
import { field } from '@k8ordo/field';
import type { EnumData, Field, ObjectData } from '@k8ordo/field';

import { parseAcceptLanguage } from './accept-language';
import { intlFormats } from './format';
import type { IntlFormats } from './format';

export type Delocalized<L extends string> = {
  /** The locale the first segment spelled, or `null` when it spelled none. */
  readonly locale: L | null;
  /** The pathname with that segment removed — never empty, `/` at least. */
  readonly pathname: string;
};

/**
 * What a locale carries besides its tag. The time zone is declared rather
 * than derived: the runtime's own differs between a server and each
 * visitor's browser.
 */
export type LocaleSettings = {
  /**
   * The IANA time zone this locale's dates are shown in (`'Asia/Tokyo'`) —
   * the same one on the server and in every browser, so a date renders the
   * same on both sides.
   */
  readonly timeZone: string;
};

/**
 * An application's locale set. `L` is the union of its tags, `D` the default
 * among them.
 */
export type Locales<
  L extends string = string,
  D extends L = L,
> = IntlFormats & {
  /** Every locale, in the order defined; the first is the default unless told otherwise. */
  readonly all: readonly L[];
  /**
   * Each locale's settings as given, and the direction its text runs in,
   * read from its tag (`Intl.Locale#getTextInfo`):
   * `definitions[locale].dir` for `<html dir>`.
   */
  readonly definitions: Readonly<
    Record<L, LocaleSettings & { readonly dir: 'ltr' | 'rtl' }>
  >;
  /** The locale used when negotiation finds nothing better, and when nothing names one. */
  readonly default: D;
  /** Membership, as a type guard — the check `params.locale` and a pathname segment go through. */
  readonly is: (value: unknown) => value is L;
  /**
   * The best supported locale for a preference list — `navigator.languages`
   * in the browser. Each requested tag is tried in order — the exact tag,
   * then the first supported locale that speaks its language — and nothing
   * matching is the default. A tag that is not BCP 47 is skipped, not thrown
   * on: the list is user input. So are `null` and `undefined`, a choice not
   * made yet: `negotiate([saved?.value, ...navigator.languages])`.
   */
  readonly negotiate: (requested: Iterable<string | null | undefined>) => L;
  /**
   * The locale a request asks for, for a server that answers before any
   * page renders — sending `/` to a locale. `options.chosen` comes first: the
   * visitor's own choice, read from wherever the application keeps it. Then
   * the `Accept-Language` header, in its order of preference. Both go
   * through `negotiate`, so a choice holding a locale the set no longer has
   * falls through to the header, and nothing matching is the default.
   * `request` is anything with the request's `headers` — a `Request`, or
   * `@k8ordo/framework`'s `request` prop.
   */
  readonly negotiateRequest: (
    request: { readonly headers: Headers },
    options?: NegotiateRequestOptions,
  ) => L;
  /**
   * The same pathname in `locale`: a leading segment that is one of the
   * set's locales is replaced (`'/ja/ui'` → `'/en/ui'`), and one is put in
   * front otherwise (`'/ui'` → `'/en/ui'`, `'/'` → `'/en'`, `'/fr/ui'` →
   * `'/en/fr/ui'`). So the pathname `usePathname` returns takes the page on
   * screen to another locale as it is.
   */
  readonly localize: (pathname: string, locale: L) => string;
  /** The inverse: `'/en/ui'` → `{ locale: 'en', pathname: '/ui' }`, `'/x'` → `{ locale: null, pathname: '/x' }`. */
  readonly delocalize: (pathname: string) => Delocalized<L>;
  /**
   * The params declaration of a `[locale]` route segment, for
   * `@k8ordo/framework`: exported from the segment's layout, it makes
   * `/fr/…` a pathname the pattern does not answer. On a server, the
   * framework makes the locale it accepted the current one for the render of
   * the page that accepted it, which is how `getLocale()` knows it there.
   */
  readonly params: Field<
    { locale: L },
    Omit<ObjectData, 'fields'> & {
      readonly fields: {
        readonly locale: Field<
          L,
          Omit<EnumData, 'required' | 'messages'> & { readonly required: true }
        >;
      };
    }
  >;
  /**
   * The locale of the render in progress. In the browser it is the first
   * segment of `location.pathname` below Vite's `base`; on the server it is the locale a
   * `[locale]` route accepted for this request, or what `run` set. Under
   * Next.js it is the root layout's `[locale]`, through `@k8ordo/i18n/next`.
   * Neither names one → the default. Not a hook: call it anywhere a
   * `text()` call could be.
   */
  readonly getLocale: () => L;
  /**
   * Runs `fn` with `locale` as the current one for everything it starts —
   * a test, a job, a Server Action outside `@k8ordo/framework`. A Server
   * Action posted from a `[locale]` page already runs in that page's locale
   * under the framework. Server only: in the browser the URL is the locale.
   */
  readonly run: <T>(locale: L, fn: () => T) => T;
};

export type NegotiateRequestOptions = {
  /**
   * The locale the visitor chose before, as the application read it — a
   * cookie its language switcher wrote (`cookies().get('locale')` under
   * `@k8ordo/framework`), the language of a signed-in visitor's profile.
   * `null` and `undefined` are no choice, and only `Accept-Language` is
   * read.
   */
  readonly chosen?: string | null | undefined;
};

// 型引数の推論は余分なキーを拒まないので、設定に無いキーを理由の文字列に
// 写して、4.x の dir を書き残した呼び出しを型エラーにする
type OnlySettings<S> = {
  readonly [K in keyof S]: {
    readonly [P in keyof S[K]]: P extends keyof LocaleSettings
      ? S[K][P]
      : 'a locale takes only timeZone; its text direction is read from its tag';
  };
};

/** What `defineLocales` takes. */
export type LocalesOptions<
  S extends Readonly<Record<string, LocaleSettings>>,
  D extends keyof S & string,
> = {
  /** Each locale's settings, keyed by its BCP 47 tag, in the order they are listed. */
  readonly locales: S & OnlySettings<S>;
  /** The default locale. Must be one of `locales`; the first one when omitted. */
  readonly default?: D;
};

/** The locale union of a `Locales` — `LocaleOf<typeof locales>`. */
export type LocaleOf<Ls> = Ls extends Locales<infer L, infer _D> ? L : never;

/** `Intl.Locale` throws a RangeError on a tag that is not BCP 47; that is the only check a tag needs. */
const parseTag = (tag: string): Intl.Locale | null => {
  try {
    return new Intl.Locale(tag);
  } catch {
    return null;
  }
};

/**
 * Where a server keeps the locale. Without one this throws rather than
 * falling back: the locale set would be ignored and the page rendered in the
 * default.
 */
const serverStorage = (caller: string): LocaleStorage => {
  const storage = localeStorage();
  if (storage === null) {
    throw new Error(
      `${caller}: this runtime has no AsyncLocalStorage to scope a locale to`,
    );
  }
  return storage;
};

/** Server only: the browser has no request, and its URL already is the locale. */
const run = <T>(locale: string, fn: () => T): T => {
  if (inBrowser) {
    throw new Error(
      'locales.run: in the browser the URL is the locale — navigate instead',
    );
  }
  return serverStorage('locales.run').run(locale, fn);
};

/**
 * `Intl.DateTimeFormat` throws a RangeError on a time zone it does not know,
 * and quietly takes the runtime's own for a missing one — the very value
 * that differs between a server and a browser — so both are `null` here.
 */
const resolveTimeZone = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  try {
    return new Intl.DateTimeFormat('en', { timeZone: value }).resolvedOptions()
      .timeZone;
  } catch {
    return null;
  }
};

/**
 * Declares the locale set once. Everything that needs to know which locales
 * exist — the params declaration of the `[locale]` segment, the static
 * build's path expansion, the language switcher, negotiation for a `/`
 * redirect, every `text()` call — reads this value, so the list is spelled in one
 * place.
 *
 * ```ts
 * export const locales = defineLocales({
 *   locales: {
 *     ja: { timeZone: 'Asia/Tokyo' },
 *     en: { timeZone: 'America/New_York' },
 *   },
 * });
 * ```
 */
export const defineLocales = <
  const S extends Readonly<Record<string, LocaleSettings>>,
  D extends keyof S & string = keyof S & string,
>(
  options: LocalesOptions<S, D>,
): Locales<keyof S & string, D> => {
  type L = keyof S & string;
  // 型は { locales } を求めるが、JS からの呼び出しや `as` で通した値は通り抜ける
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- 上のとおり型に反して来うる
  if (typeof options?.locales !== 'object' || options.locales === null) {
    throw new TypeError(
      'defineLocales: no locales — list them as { locales: { ja: { timeZone }, … } }',
    );
  }
  // BCP 47 のタグは英字で始まるので、整数に見えるキーは無く、オブジェクトの
  // キーは書いた順に並ぶ。
  const byTag: Readonly<Record<L, LocaleSettings>> = options.locales;
  const list = Object.keys(byTag) as L[];
  if (list.length === 0) {
    throw new TypeError('defineLocales: no locale is defined');
  }
  // 型は既定値が一覧に含まれることを保証するが、`as` で通した値や JS からの
  // 呼び出しは通り抜ける。ここで確かめておけば negotiate が既定値を返した
  // 瞬間に「一覧に無いロケール」が漏れることはない。
  const fallback = (options.default ?? list[0]) as D;
  if (!list.includes(fallback)) {
    throw new TypeError(
      `defineLocales: the default ${JSON.stringify(fallback)} is not in ${JSON.stringify(list)}`,
    );
  }
  const supported = list.map((tag) => {
    const parsed = parseTag(tag);
    if (parsed === null) {
      throw new TypeError(
        `defineLocales: ${JSON.stringify(tag)} is not a BCP 47 language tag`,
      );
    }
    const settings: Readonly<Record<string, unknown>> = byTag[tag];
    const unknown = Object.keys(settings).filter((key) => key !== 'timeZone');
    if (unknown.length > 0) {
      throw new TypeError(
        `defineLocales: the settings of ${JSON.stringify(tag)} have ${unknown.join(', ')}, which a locale does not take — it takes timeZone`,
      );
    }
    const { timeZone } = settings;
    if (typeof timeZone !== 'string' || resolveTimeZone(timeZone) === null) {
      throw new TypeError(
        `defineLocales: the timeZone of ${JSON.stringify(tag)}, ${JSON.stringify(timeZone)}, is not a time zone`,
      );
    }
    // 仕様では必ず ltr か rtl を返すが、TypeScript の lib は省略可能と書く。
    // 推し量って ltr にはしない
    const { direction } = parsed.getTextInfo();
    if (direction === undefined) {
      throw new Error(
        `defineLocales: this runtime does not say which way ${JSON.stringify(tag)} is written`,
      );
    }
    return {
      tag,
      language: parsed.language,
      definition: { timeZone, dir: direction },
    };
  });
  const definitions = Object.fromEntries(
    supported.map((s) => [s.tag, s.definition]),
  ) as Locales<L, D>['definitions'];
  const byExactTag = new Map(
    supported.map((s) => [s.tag.toLowerCase(), s.tag]),
  );

  const is = (value: unknown): value is L =>
    typeof value === 'string' && list.includes(value);

  const negotiate = (requested: Iterable<string | null | undefined>): L => {
    // 要求の順に、完全一致 → 同じ言語を話す最初の対応ロケール、の順で見る
    // (RFC 4647 の lookup と同じ形)。全要求の完全一致を先に探すと、
    // ['en-US', 'ja'] に対して 'en' を持っていても 'ja' が勝ってしまう。
    for (const tag of requested) {
      if (tag === null || tag === undefined) continue;
      const exact = byExactTag.get(tag.toLowerCase());
      if (exact !== undefined) return exact;
      const parsed = parseTag(tag);
      if (parsed === null) continue;
      const spoken = supported.find((s) => s.language === parsed.language);
      if (spoken !== undefined) return spoken.tag;
    }
    return fallback;
  };

  const negotiateRequest = (
    request: { readonly headers: Headers },
    { chosen }: NegotiateRequestOptions = {},
  ): L =>
    negotiate([
      chosen,
      ...parseAcceptLanguage(request.headers.get('accept-language')),
    ]);

  const delocalize = (pathname: string): Delocalized<L> => {
    const first = pathname.split('/')[1] ?? '';
    if (!is(first)) return { locale: null, pathname };
    const rest = pathname.slice(first.length + 1);
    return { locale: first, pathname: rest === '' ? '/' : rest };
  };

  const localize = (pathname: string, locale: L): string => {
    if (pathname !== '' && !pathname.startsWith('/')) {
      throw new TypeError(
        `locales.localize: ${JSON.stringify(pathname)} is not a pathname — it does not start with "/"`,
      );
    }
    const rest = delocalize(pathname === '' ? '/' : pathname).pathname;
    return rest === '/' ? `/${locale}` : `/${locale}${rest}`;
  };

  const getLocale = (): L => {
    const named = namedLocale();
    return is(named) ? named : fallback;
  };

  // 件数は上で確かめた
  const params = field.object({
    locale: field.enum(list as [L, ...L[]], { required: true }),
  });

  // text() は集合を引数に取らない（文言ごとに集合を渡させない）ので、既定値と
  // membership はここで登録して、そちらから読ませる。
  localeSetSlot.set({ default: fallback, is });

  return {
    all: list,
    definitions,
    default: fallback,
    is,
    negotiate,
    negotiateRequest,
    localize,
    delocalize,
    params,
    getLocale,
    run,
    ...intlFormats(getLocale, definitions),
  };
};
