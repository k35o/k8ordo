import type { RegisteredNavigablePattern } from '@k8ordo/framework';

/**
 * ナビゲーションのデータが並べる行き先: ロケール以外に param を持たない
 * パターン。`href(path)` がそのまま通る形で、無いページは型で落ちる。
 */
export type SitePath = Exclude<
  Extract<RegisteredNavigablePattern, `/:locale${string}`>,
  `/:locale${string}:${string}`
>;

export type ReferenceTopicPath = Extract<
  RegisteredNavigablePattern,
  `/:locale/${string}/reference/:topic`
>;
