import type { CSSProperties, ReactNode } from 'react';
import { codeToTokens } from 'shiki';
import type { ThemedToken } from 'shiki';

import { CodeNote } from './code-note';

import styles from './code-card.module.css';

type Props = {
  code: string;
  lang: string;
  title?: string;
  marks?: readonly number[];
  /**
   * Words in the code that show a note when touched, keyed by the word as
   * the highlighter splits it (`definePageState`, `integer`). The first
   * occurrence of each word carries the note.
   */
  notes?: Readonly<Partial<Record<string, string>>>;
};

const NO_MARKS: readonly number[] = [];
const NO_NOTES: Readonly<Partial<Record<string, string>>> = {};

const styleOf = (token: ThemedToken): CSSProperties =>
  token.htmlStyle ?? { color: token.color };

export async function CodeCard({
  code,
  lang,
  title,
  marks = NO_MARKS,
  notes = NO_NOTES,
}: Props) {
  const { tokens } = await codeToTokens(code, {
    lang: lang as 'tsx',
    themes: { light: 'one-light', dark: 'plastic' },
    defaultColor: 'light-dark()',
  });
  const noted = new Set<string>();

  const drawToken = (token: ThemedToken, key: string): ReactNode => {
    const word = token.content.trim();
    const note = notes[word];
    if (note === undefined || noted.has(word)) {
      return (
        <span key={key} style={styleOf(token)}>
          {token.content}
        </span>
      );
    }
    noted.add(word);
    return (
      <CodeNote
        key={key}
        note={note}
        style={styleOf(token)}
        word={token.content}
      />
    );
  };

  return (
    <figure className={styles.root}>
      {title !== undefined && (
        <figcaption className={styles.title}>{title}</figcaption>
      )}
      <pre className={styles.pre}>
        <code className={styles.code}>
          {tokens.map((line, lineIndex) => {
            const number = lineIndex + 1;
            return (
              <span
                className={marks.includes(number) ? styles.marked : styles.line}
                key={String(number)}
              >
                {line.map((token, index) =>
                  drawToken(token, `${String(number)}-${String(index)}`),
                )}
                {'\n'}
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}
