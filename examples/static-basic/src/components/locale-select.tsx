'use client';

import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';

import { locales } from '../i18n';

const NAMES = { en: 'English', ja: '日本語' } as const;

// ブラウザでも文言は URL が名指すロケールで読むので、ビルドが書いた文と
// hydrate の描画が一致する。選ぶと同じページの別ロケールへその場で移る
export function LocaleSelect() {
  return (
    <label>
      {text({ en: 'language', ja: '言語' })}{' '}
      <select
        onChange={(event) => {
          const locale = event.currentTarget.value;
          if (locales.is(locale)) {
            navigation.navigate(href('/:locale/about', { locale }));
          }
        }}
        value={locales.getLocale()}
      >
        {locales.all.map((locale) => (
          <option key={locale} value={locale}>
            {NAMES[locale]}
          </option>
        ))}
      </select>
    </label>
  );
}
