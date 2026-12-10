import { localeSetSlot, plugLocaleSource } from '@k8ordo/contracts';
import type { RegisteredSet } from '@k8ordo/contracts';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { cache, cacheSignal, use } from 'react';
import type { ReactNode } from 'react';

import { LocaleScope } from './client';

const registeredSet = (caller: string): RegisteredSet => {
  const set = localeSetSlot.get();
  if (set === undefined) {
    throw new Error(
      `${caller}: no locale set is defined — import the module that calls defineLocales from app/[locale]/layout.tsx`,
    );
  }
  return set;
};

// 名前つきの import にすると、[locale] の無いアプリでは Next が書き出す
// モジュールに locale が無く、ビルドが何の話か分からないエラーで止まる
const rootParam = (caller: string): (() => Promise<unknown>) => {
  const { locale } = rootParams as { locale?: () => Promise<unknown> };
  if (locale === undefined) {
    throw new Error(
      `${caller}: the root layout has no [locale] segment — it has to be app/[locale]/layout.tsx`,
    );
  }
  return locale;
};

const parsedRootLocale = cache(
  async (set: RegisteredSet, read: () => Promise<unknown>): Promise<string> => {
    const value = await read();
    if (typeof value !== 'string' || !set.is(value)) notFound();
    return value;
  },
);

// 呼び出し元の名前で拒めるよう、同期に確かめられることは cache の外で確かめる
const rootLocale = (caller: string): Promise<string> =>
  parsedRootLocale(registeredSet(caller), rootParam(caller));

const accepted = cache((): { locale?: string } => ({}));

// Server Action と Route Handler は描画の外で、cache は毎回新しいものを返し、
// root params も読めない
const inRender = (): boolean => cacheSignal() !== null;

plugLocaleSource(() => {
  if (!inRender()) return undefined;
  const { locale } = accepted();
  if (locale !== undefined) return locale;
  const read = rootLocale('text');
  try {
    return use(read);
  } catch (error) {
    // await の後の use は、React がフックの文脈を外していて TypeError になる。
    // それより前の throw（Suspense の合図、notFound）はそのまま通す
    if (!(error instanceof TypeError)) throw error;
    throw new Error(
      'text: read after an await — an async Server Component or generateMetadata awaits accept() first, before anything else',
      { cause: error },
    );
  }
});

/**
 * Reads the root layout's `[locale]` for the rest of this request. `use()`
 * is not available after an `await`, so an async Server Component and
 * `generateMetadata` await this first, before anything else; a synchronous
 * Server Component needs nothing.
 *
 * ```tsx
 * export default async function Page() {
 *   await accept();
 *   const posts = await loadPosts();
 *   return <h1>{title()}</h1>;
 * }
 * ```
 *
 * A Server Action and a Route Handler are not rendered, and Next.js gives
 * them no root params: run their text inside `locales.run(locale, …)`.
 */
export const accept = async (): Promise<void> => {
  if (!inRender()) {
    throw new Error(
      'accept: not inside a Server Component render — a Server Action or a Route Handler runs its text inside locales.run(locale, …)',
    );
  }
  accepted().locale = await rootLocale('accept');
};

/**
 * Hands the root layout's `[locale]` to the Client Components below it.
 * Placed once, around `<body>`'s children in `app/[locale]/layout.tsx`.
 */
export async function LocaleProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  return (
    <LocaleScope locale={await rootLocale('LocaleProvider')}>
      {children}
    </LocaleScope>
  );
}
