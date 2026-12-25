import { describe, expect, it } from 'vite-plus/test';

import {
  catalog,
  catalogRules,
  catalogValueIssues,
  parseCatalogProps,
} from './index';

// LLM が読む文言はアプリのロケールと関係なく英語で書く
const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;

const japaneseLines = (text: string): string[] =>
  text.split('\n').filter((line) => JAPANESE.test(line));

const issuesOf = (type: string, props: unknown): readonly string[] => {
  const parsed = parseCatalogProps(type, props);
  return parsed.success ? [] : parsed.issues;
};

describe('LLM に渡す文言', () => {
  it('部品の説明と prop の説明に日本語が無い', () => {
    const texts = Object.entries(catalog).map(
      ([name, entry]) =>
        `${name}: ${entry.description}\n${JSON.stringify(entry.props)}`,
    );

    expect(japaneseLines(texts.join('\n'))).toStrictEqual([]);
  });

  it('横断のルールに日本語が無い', () => {
    expect(japaneseLines(catalogRules.join('\n'))).toStrictEqual([]);
  });

  it('props の検査が返す文言に日本語が無い', () => {
    const issues = [
      ...issuesOf('Anchor', {
        label: 'Docs',
        href: 'ftp://example.com/docs',
        rel: 'x',
      }),
      ...issuesOf('Button', {
        label: 'Docs',
        href: '//evil.example/docs',
      }),
      ...issuesOf('Marquee', {}),
      ...issuesOf('Table', {
        columns: [{ label: 'Name', width: 80 }],
        rows: [],
      }),
    ];

    expect(issues).toStrictEqual(
      expect.arrayContaining([
        expect.stringContaining('Anchor.href'),
        expect.stringContaining('Button.href'),
        expect.stringContaining('Unknown prop "rel"'),
        expect.stringContaining('Unknown component type "Marquee"'),
        expect.stringContaining('Table.columns.0: Unknown prop "width"'),
      ]),
    );
    expect(japaneseLines(issues.join('\n'))).toStrictEqual([]);
  });

  it('値の検査が返す文言に日本語が無い', () => {
    const issues = [
      ...catalogValueIssues('NumberField', '2'),
      ...catalogValueIssues('Button', 'OK'),
      ...catalogValueIssues('Marquee', 'OK'),
    ];

    expect(issues).toHaveLength(3);
    expect(japaneseLines(issues.join('\n'))).toStrictEqual([]);
  });
});
