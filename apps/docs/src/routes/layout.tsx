import type { LayoutProps } from '@k8ordo/framework';

import { getLocale, locales } from '../i18n';

import '../styles/globals.css';
import styles from '../styles/pages/layout.module.css';

export default function Root({ children }: LayoutProps<'/'>) {
  const locale = getLocale();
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
