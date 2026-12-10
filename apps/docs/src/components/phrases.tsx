import { loadDefaultJapaneseParser } from 'budoux';
import type { FC, ReactNode } from 'react';

import { InlineCode, splitCode } from './rich';

import styles from './phrases.module.css';

const parser = loadDefaultJapaneseParser();

/**
 * 見出しや導入文のような短い文言を、文節の途中では折り返さないように描く。
 * `code` は `Rich` と同じくインラインコードになる。文節を分ける BudouX の
 * モデルが付いてくるので、Server Component からだけ使う。
 */
export const Phrases: FC<{ children: string }> = ({ children: text }) => {
  const nodes: ReactNode[] = [];
  let offset = 0;
  for (const [index, part] of splitCode(text).entries()) {
    if (index % 2 === 1) {
      nodes.push(<InlineCode key={offset}>{part}</InlineCode>);
      offset += part.length + 2;
      continue;
    }
    // 英語や空白を挟む語は、空白で折り返せるように文節をさらに分ける
    for (const piece of parser
      .parse(part)
      .flatMap((phrase) => phrase.split(/( +)/u))) {
      nodes.push(
        piece.trim() === '' ? (
          piece
        ) : (
          <span className={styles.phrase} key={offset}>
            {piece}
          </span>
        ),
      );
      offset += piece.length;
    }
  }
  return nodes;
};
