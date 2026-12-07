'use client';

import { text } from '@k8ordo/i18n';

// 404.html はビルドが既定の en で 1 度だけ書き、どの URL でも配られる。
// Server Component の文言はビルドが書いたまま。ブラウザが hydrate を終えたあと
// 訪問者の URL のロケールで描き直すのは、Client Component の文言だけ
export function NothingHere() {
  return (
    <p data-testid="nothing-here">
      {text({
        en: 'nothing lives at this address',
        ja: 'このアドレスには何もありません',
      })}
    </p>
  );
}
