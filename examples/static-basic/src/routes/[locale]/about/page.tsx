import { text } from '@k8ordo/i18n';

import { LocaleSelect } from '../../../components/locale-select';
import { TimeZone } from '../../../components/time-zone';
import { locales } from '../../../i18n';

// /en/about と /ja/about だけのページ。/:locale の値は [locale]/paths.ts が
// ロケールの数だけ返し、ビルドはロケールごとに 1 枚書く。[locale] は
// フレームワークが src/i18n.ts の locales で読み、text() はページごとに受理した
// ロケールの文になる

// 開いた時刻。ロケールの timeZone で書くので、en（UTC）では 9 月 1 日、
// ja（Asia/Tokyo）では 9 月 2 日になる
const OPENED = new Date('2026-09-01T18:00:00Z');

export default function AboutPage() {
  const title = text({ en: 'about the shop', ja: 'このお店について' });
  const opened = locales.dateTimeFormat({ dateStyle: 'long' }).format(OPENED);
  return (
    <>
      <title>{title}</title>
      <meta content={OPENED.toISOString()} property="article:modified_time" />
      <h1 data-testid="title">{title}</h1>
      <p data-testid="opened">
        {text({
          en: `Open since ${opened}.`,
          ja: `${opened}から営業しています。`,
        })}
      </p>
      {/* 訪問者自身のタイムゾーンはファイルに書けない。ブラウザで描く */}
      <TimeZone />
      <LocaleSelect />
    </>
  );
}
