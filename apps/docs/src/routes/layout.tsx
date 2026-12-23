import type { LayoutProps } from '@k8ordo/framework';
import { preload } from 'react-dom';

import { getLocale, locales } from '../i18n';
import headingLatinUrl from '../styles/fonts/generated/m-plus-2-latin.woff2?url';
import bodyLatinUrl from '../styles/fonts/generated/noto-sans-jp-latin.woff2?url';

import '../styles/globals.css';
import styles from '../styles/pages/layout.module.css';

export default function Root({ children }: LayoutProps<'/'>) {
  const locale = getLocale();
  // 英数字は OS の書体と幅が違い、あとから届くと行が動くので、先に頼む。日本語は届いても
  // 幅がほとんど変わらず、大きいので、一緒に頼むと最初の表示が遅れる。
  // <link rel="preload"> を描くと、React が同じ URL の preload をもう 1 本書く
  for (const url of [headingLatinUrl, bodyLatinUrl]) {
    preload(url, { as: 'font' });
  }
  return (
    // <title> はここには無い。React 19 が各ページの <title> を head に持ち上げる
    // ので、ここにも書くと 2 つ並ぶ。配色のスクリプトと Provider は、
    // src/color-scheme.ts を見つけたフレームワークが置く
    <html dir={locales.definitions[locale].dir} lang={locale}>
      <head>
        <meta charSet="UTF-8" />
        <meta content="width=device-width, initial-scale=1.0" name="viewport" />
        <meta
          content="k8ordo - React libraries that use Baseline features without holding back"
          name="description"
        />
      </head>
      <body className={styles.body}>{children}</body>
    </html>
  );
}
