'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { locales } from '../i18n';

// 切り替え先の言語は、その言語自身の名前で書く
const NAMES = { ja: '日本語', en: 'English' } as const;

export function LocaleSwitch() {
  const pathname = usePathname();
  const current = locales.getLocale();
  return (
    <nav className="flex gap-2">
      {locales.all
        .filter((locale) => locale !== current)
        .map((locale) => (
          <Link
            href={locales.localize(pathname, locale) as Route}
            hrefLang={locale}
            key={locale}
            lang={locale}
          >
            {NAMES[locale]}
          </Link>
        ))}
    </nav>
  );
}
