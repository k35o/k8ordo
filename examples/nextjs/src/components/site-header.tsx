import { text } from '@k8ordo/i18n';
import Link from 'next/link';

import { locales } from '../i18n';
import { LocaleSwitch } from './locale-switch';
import { SchemeToggle } from './scheme-toggle';

export function SiteHeader() {
  const locale = locales.getLocale();
  return (
    <header className="mx-auto flex max-w-xl flex-wrap items-center gap-4 px-8 pt-8">
      <nav className="flex flex-wrap gap-4">
        <Link href={`/${locale}`}>{text({ ja: 'ホーム', en: 'Home' })}</Link>
        <Link href={`/${locale}/news`}>
          {text({ ja: 'お知らせ', en: 'News' })}
        </Link>
        <Link href={`/${locale}/preferences`}>
          {text({ ja: '好み', en: 'Preferences' })}
        </Link>
        <Link href={`/${locale}/products`}>
          {text({ ja: '商品', en: 'Products' })}
        </Link>
        <Link href={`/${locale}/contact`}>
          {text({ ja: 'お問い合わせ', en: 'Contact' })}
        </Link>
        <Link href={`/${locale}/effects`}>
          {text({ ja: '外部システム', en: 'External' })}
        </Link>
      </nav>
      <LocaleSwitch />
      <SchemeToggle />
    </header>
  );
}
