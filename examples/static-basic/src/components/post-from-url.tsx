'use client';

import { notFound, useMatch } from '@k8ordo/framework';
import { use } from 'react';

import { readPosts } from '../lib/posts';
import { PostArticle } from './post';

// 殻の本文。値は URL にしか無いので、ブラウザで読む。殻の中の useMatch は
// サーバーではブラウザを待ち、ビルドは fallback.tsx の Suspense の fallback を書く
export function PostFromUrl() {
  const match = useMatch('/:locale/posts/:id');
  if (match === null) notFound();
  // ページの params は殻では走らない。記事を id の綴りで引くので、
  // どの記事の id でもない値は見つからない
  const post = use(readPosts()).find((each) => String(each.id) === match.id);
  // 描いている間に言えば、いちばん近い not-found.tsx がその場に出る
  if (post === undefined) notFound();
  return <PostArticle post={post} />;
}
