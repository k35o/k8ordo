import { text } from '@k8ordo/i18n';
import { Suspense } from 'react';

import { PostFromUrl } from '../../../../components/post-from-url';
import { PostLinks } from '../../../../components/post-links';

// paths に無い id（ビルドの後に増えた記事）には、ホストがこの殻で答える。
// レイアウトは HTML のまま書かれ、本文はブラウザが URL を読んで描く。
// 値を持たないので、props は何も受け取らない。殻が着くまで出す文はビルドが
// 書くので、殻ごとのロケールになる
export default function PostShell() {
  return (
    <>
      <Suspense
        fallback={
          <p data-testid="shell">
            {text({ en: 'loading the post…', ja: '記事を読み込んでいます…' })}
          </p>
        }
      >
        <PostFromUrl />
      </Suspense>
      <PostLinks />
    </>
  );
}
