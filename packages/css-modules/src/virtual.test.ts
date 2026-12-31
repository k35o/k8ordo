import { describe, it, expect } from 'vite-plus/test';

import { analyzeCss } from './css.ts';
import { virtualModule } from './virtual.ts';

function moduleOf(css: string) {
  return virtualModule(analyzeCss(css, '/project/src/a.module.css'), css);
}

/** The spans of the keys, and those of the references after the type. */
function spansOf(css: string): { keys: string[]; references: string[] } {
  const { text, mappings } = moduleOf(css);
  const kinds = ['verbatim', 'atom', 'alias'];
  const typeEnd = text.indexOf('export default');
  const spans = (within: (start: number) => boolean) =>
    mappings
      .filter(([virtualStart]) => within(virtualStart))
      .map(
        ([virtualStart, virtualLength, originalStart, originalLength, kind]) =>
          `${text.slice(virtualStart, virtualStart + virtualLength)} -> ${css.slice(originalStart, originalStart + originalLength)}@${originalStart} (${kinds[kind] ?? kind})`,
      );
  return {
    keys: spans((start) => start < typeEnd),
    references: spans((start) => start > typeEnd),
  };
}

describe('virtualModule', () => {
  it('declares one readonly string key per class, quoting what is not an identifier', () => {
    const { text } = moduleOf(
      '.container {} .primary-btn {} .say\\"hi {} .sm\\:hidden {} .日本語 {}',
    );
    expect(text.slice(0, text.indexOf('styles['))).toBe(
      [
        'declare const styles: {',
        '  readonly container: string;',
        '  readonly "primary-btn": string;',
        '  readonly "say\\"hi": string;',
        '  readonly "sm:hidden": string;',
        '  readonly "日本語": string;',
        '};',
        'export default styles;',
        '',
      ].join('\n'),
    );
  });

  it('declares an empty object type when there are no classes', () => {
    expect(moduleOf(':global(.x) {}')).toStrictEqual({
      text: [
        'declare const styles: {',
        '};',
        'export default styles;',
        '',
      ].join('\n'),
      mappings: [],
    });
  });

  it('maps each key, quotes included, to where the stylesheet first declares it', () => {
    const css = [
      '@keyframes spin {}',
      '.b-c {}',
      '.a {}',
      '.b-c:hover {}',
      '#main {}',
    ].join('\n');
    expect(spansOf(css).keys).toStrictEqual([
      'a -> a@28 (alias)',
      '"b-c" -> b-c@20 (alias)',
      'main -> main@48 (alias)',
      'spin -> spin@11 (alias)',
    ]);
  });

  it('maps a keyframes name to its @keyframes even when an animation refers to it first', () => {
    const css = [
      '.a { animation: spin 1s; }',
      '@keyframes spin {}',
      '.b { animation: fade 1s; }',
    ];
    expect(spansOf(css.join('\n')).keys).toStrictEqual([
      'a -> a@1 (alias)',
      'b -> b@47 (alias)',
      'fade -> fade@62 (alias)',
      'spin -> spin@38 (alias)',
    ]);
  });

  it('refers to a key once for every place the stylesheet writes the name', () => {
    const css = '.a {}\n.a:hover {}\n@media (width > 1px) { .b .a {} }';
    expect(moduleOf(css).text).toBe(
      [
        'declare const styles: {',
        '  readonly a: string;',
        '  readonly b: string;',
        '};',
        'export default styles;',
        'styles["a"];',
        'styles["a"];',
        'styles["a"];',
        'styles["b"];',
        '',
      ].join('\n'),
    );
    expect(spansOf(css).references).toStrictEqual([
      'a -> a@1 (verbatim)',
      'a -> a@7 (verbatim)',
      'a -> a@45 (verbatim)',
      'b -> b@42 (verbatim)',
    ]);
  });

  it('refers to the names in animations, @keyframes and composes', () => {
    const css = [
      '@keyframes "in" {}',
      '.a { animation: 1s /* in */ in, out 1s; }',
      ".b { composes: /* a */ a; composes: a from './c.module.css'; }",
    ].join('\n');
    expect(spansOf(css).references).toStrictEqual([
      'a -> a@20 (verbatim)',
      'a -> a@84 (verbatim)',
      'b -> b@62 (verbatim)',
      'in -> in@12 (verbatim)',
      'in -> in@47 (verbatim)',
      'out -> out@51 (verbatim)',
    ]);
  });

  it('refers to a name verbatim only when the stylesheet spells it the same', () => {
    expect(
      spansOf('.primary-btn {} .sm\\:hidden {} .say\\"hi {}').references,
    ).toStrictEqual([
      'primary-btn -> primary-btn@1 (verbatim)',
      'say\\"hi -> say\\"hi@32 (verbatim)',
      '"sm:hidden" -> sm\\:hidden@17 (alias)',
    ]);
  });
});
