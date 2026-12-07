import type { FC } from 'react';

import { labelOf } from '../data/packages';
import type { SitePath } from '../links';
import { LocaleAnchor } from './locale-anchor';

/**
 * ガイドのページへのリンク。文字は `PACKAGES` がそのページに付けた名前で、
 * サイドバーやページの見出しと同じものになる。
 */
export const PageLink: FC<{ path: SitePath }> = ({ path }) => (
  <LocaleAnchor path={path}>{labelOf(path)}</LocaleAnchor>
);
