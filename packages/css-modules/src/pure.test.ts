import postcss from 'postcss';
import type { Node, Rule } from 'postcss';
import { describe, it, expect } from 'vite-plus/test';

import { checkCss, checkGlobalCss } from './check.ts';
import { analyzeCss, isAtRule } from './css.ts';
import type { SourcePosition } from './css.ts';
import { parse } from './csstree.ts';
import { cssCases } from './fixtures/css-cases.ts';
import { globalCssFrom } from './global.ts';
import { NO_BASELINE } from './testing.ts';

const FILE = '/project/src/a.module.css';

const SELECTOR_HINT = 'every selector of a CSS Module needs one';
const SUBJECT_HINT =
  'give the element a class of its own, or style markup the component does not write inside @scope (&)';
const GLOBAL_HINT =
  'a mode overrides tokens in the global CSS, and markup the component does not write is styled inside @scope (&)';
const UNROOTED_HINT =
  "an @scope without a root selector is rooted at the parent of the stylesheet's <style> or <link>; write @scope (&) in the rule of its root class";
const AT_RULE_HINT =
  'is global and takes effect only while this module is loaded; move it to the global CSS';

function diagnose(css: string) {
  return checkCss(analyzeCss(css, FILE), globalCssFrom([]), NO_BASELINE);
}

/** `rule: message` of every diagnostic, in source order. */
function check(css: string): string[] {
  return diagnose(css).map((d) => `${d.rule}: ${d.message}`);
}

/** The rules reported, in source order. */
function rules(css: string): string[] {
  return diagnose(css).map((d) => d.rule);
}

describe('checkCss: selectors without a local class (pure/selector)', () => {
  it.each(['a', '*', '[data-state]', ':root', '::before', '&'])(
    'reports %s',
    (selector) => {
      expect(check(`${selector} {}`)).toStrictEqual([
        `pure/selector: ${selector} has no local class; ${SELECTOR_HINT}`,
      ]);
    },
  );

  it('reports each selector of a list on its own, at its position', () => {
    expect(diagnose('.a,\n  ul > li {}')).toMatchObject([
      {
        file: FILE,
        rule: 'pure/selector',
        line: 2,
        column: 3,
        endLine: 2,
        endColumn: 10,
        message: `ul > li has no local class; ${SELECTOR_HINT}`,
      },
    ]);
  });

  it('accepts a local class anywhere in the selector', () => {
    expect(rules('main .a {}')).toStrictEqual([]);
    expect(rules(':is(.a, .b) {}')).toStrictEqual([]);
    expect(rules('.a::before {}')).toStrictEqual([]);
    expect(rules(':local(.a) {}')).toStrictEqual([]);
    expect(rules('p:has(.a) {}')).toStrictEqual(['pure/subject']);
    expect(rules('li:nth-child(2n of .a) {}')).toStrictEqual([]);
  });

  // Bundlers accept an id in pure mode; pure/id reports it.
  it('counts a local id the way bundlers do', () => {
    expect(rules('#main {}')).toStrictEqual(['pure/id']);
  });

  it('does not count a view-transition class', () => {
    expect(rules('::view-transition-old(.a) {}')).toStrictEqual([
      'pure/selector',
    ]);
  });

  it('leaves a selector whose classes a :global makes global to pure/global', () => {
    expect(rules(':global(.x) {}')).toStrictEqual(['pure/global']);
    expect(rules(':global .x {}')).toStrictEqual(['pure/global']);
    expect(rules(':global(:local(.a)) {}')).toStrictEqual(['pure/global']);
    expect(rules(':global(.x :is(:local(.a))) {}')).toStrictEqual([
      'pure/global',
    ]);
  });

  it('does not count the root of a top-level @scope, as bundlers do not', () => {
    expect(check('@scope (.prose) to (.aside) { p {} }')).toStrictEqual([
      'pure/selector: p has no local class, and bundlers do not count the root of a top-level @scope; write @scope (&) in the rule of its root class',
    ]);
  });

  it('does not let an at-rule stand for a class', () => {
    expect(rules('@media (width > 40rem) { a {} }')).toStrictEqual([
      'pure/selector',
    ]);
    expect(rules('@layer components { a {} }')).toStrictEqual([
      'pure/selector',
    ]);
    expect(rules('@scope (main) { p {} }')).toStrictEqual(['pure/selector']);
  });

  it.each(['@scope { p {} }', '@scope (.prose) { @scope { p {} } }'])(
    'does not count an @scope without a root selector, which is rooted outside the module: %s',
    (css) => {
      expect(check(css)).toStrictEqual([
        `pure/selector: p has no local class, and ${UNROOTED_HINT}`,
      ]);
    },
  );

  it('accepts a nested rule through the rule it is nested in', () => {
    expect(rules('.a { @media (width > 40rem) { &:hover {} } }')).toStrictEqual(
      [],
    );
    expect(rules('.a { :global(.dark) & {} }')).toStrictEqual(['pure/global']);
  });

  it('reports an impure rule, not the rules that refer to it with &', () => {
    expect(diagnose('main {\n  .b & {}\n  &:hover {}\n}')).toMatchObject([
      { rule: 'pure/selector', line: 1 },
    ]);
  });
});

describe('checkCss: the subject of a selector (pure/subject)', () => {
  it('reports an element styled through a local class, at the element', () => {
    expect(diagnose('.root a {}')).toMatchObject([
      {
        rule: 'pure/subject',
        line: 1,
        column: 7,
        endColumn: 8,
        message: `a is not a local class; ${SUBJECT_HINT}`,
      },
    ]);
  });

  it.each([
    ['.root > * {}', '*'],
    ['.root a:hover {}', 'a:hover'],
    ['.root ::before {}', '::before'],
    ['.root :where(p) {}', ':where(p)'],
    ['.root :is(.a, p) {}', ':is(.a, p)'],
    ['.root :not(.a) {}', ':not(.a)'],
    ['.root { p {} }', 'p'],
    ['.root { > * + * {} }', '*'],
    ['.root { & li {} }', 'li'],
  ])('reports %s', (css, subject) => {
    expect(check(css)).toStrictEqual([
      `pure/subject: ${subject} is not a local class; ${SUBJECT_HINT}`,
    ]);
  });

  it.each([
    '.a {}',
    '.a:hover {}',
    'button.a[aria-pressed] {}',
    '.a > .b {}',
    '.a + .b {}',
    '[data-state=open] > .a {}',
    '.a :is(.b, .c) {}',
    ':where(.a) {}',
    '.a { &:hover {} }',
    '.a { .b & {} }',
    '.a { & + & {} }',
    '.a { > .b {} }',
  ])('accepts %s', (css) => {
    expect(rules(css)).toStrictEqual([]);
  });

  it('leaves a subject made global or written as an id to its own rule', () => {
    expect(rules('.a :global(.x) {}')).toStrictEqual(['pure/global']);
    expect(rules('.a :global .x {}')).toStrictEqual(['pure/global']);
    expect(rules('.a #b {}')).toStrictEqual(['pure/id']);
  });
});

// Nothing follows the last combinator, or only a bare :global or :local does:
// there is no subject compound to judge.
describe('checkCss: a selector with no subject compound', () => {
  it.each([
    ['.a { :global { .b { color: red; } } }', ['pure/global']],
    ['.a { :local { .b {} } }', []],
    ['.a { :global {} }', ['pure/global']],
    ['.a :global, .b {}', ['pure/global']],
  ])('leaves %s to pure/global', (css, expected) => {
    expect(rules(css)).toStrictEqual(expected);
  });

  it.each([
    '.a > { color: red; }',
    '.a { > { color: red; } }',
    '.a > , .b {}',
    '{}',
    '.a {} {}',
  ])('reports nothing about %s, whose syntax analyzeCss reports', (css) => {
    expect(rules(css)).toStrictEqual([]);
    expect(
      analyzeCss(css, FILE).diagnostics.map(({ rule }) => rule),
    ).toStrictEqual(['syntax']);
  });
});

// A Prose component styles the HTML of rendered Markdown, which carries no
// classes; inside an @scope rooted at a local class any element may be styled.
describe('checkCss: @scope rooted at a local class', () => {
  it.each([
    '.prose { @scope (&) { p {} } }',
    '.prose { @scope (&) to (.aside) { h2 + p {} } }',
    '.prose { @scope (&) { * + * {} } }',
    '.prose { @scope (&) { & > p {} } }',
    '.prose { @scope (.inner) { li > p {} } }',
    '.prose { @scope (&) { ul { li {} } } }',
    '@media (width > 40rem) { .prose { @scope (&) { p {} } } }',
    '@scope (.prose) { .lead p {} }',
  ])('accepts any subject in %s', (css) => {
    expect(rules(css)).toStrictEqual([]);
  });

  it('holds the subject of an @scope rooted elsewhere to a local class', () => {
    expect(check('.prose { @scope (div) { p {} } }')).toStrictEqual([
      `pure/subject: p is not a local class; ${SUBJECT_HINT}`,
    ]);
    expect(rules('@scope (main) { .lead p {} }')).toStrictEqual([
      'pure/subject',
    ]);
  });

  // Browsers root an @scope without a root selector at the parent of the
  // stylesheet's owner node, even when it is nested in a rule.
  it.each([
    '.prose { @scope { p {} } }',
    '.prose { @scope to (.aside) { p {} } }',
    '.prose { @scope { .lead { p {} } } }',
    '.prose { @scope (&) { @scope { p {} } } }',
    '@scope { .lead p {} }',
  ])(
    'holds the subject of an @scope without a root selector to a local class in %s',
    (css) => {
      expect(check(css)).toStrictEqual([
        `pure/subject: p is not a local class, and ${UNROOTED_HINT}`,
      ]);
    },
  );

  it('checks the prelude for :global in the root and ids', () => {
    expect(
      diagnose('.prose { @scope (:global(.dark) &) to (#toc) { p {} } }'),
    ).toMatchObject([
      { rule: 'pure/global', column: 18, endColumn: 32 },
      { rule: 'pure/id', column: 40, endColumn: 44 },
    ]);
  });
});

// What an @scope nested in a rule matches is inside its root, so a :global
// there styles markup the module does not write, such as the lines of a
// highlighter or the footnotes of a Markdown renderer, and reaches no further.
describe('checkCss: :global inside an @scope rooted at a local class', () => {
  it.each([
    '.prose { @scope (&) { :global(.line) {} } }',
    '.prose { @scope (&) { pre :global(.line) {} } }',
    '.prose { @scope (&) { & > :global(.line) {} } }',
    '.prose { @scope (&) { & :global(.a) + :global(.b) {} } }',
    '.prose { @scope (&) { :global .line {} } }',
    '.prose { @scope (&) { :global { .line {} } } }',
    '.prose { @scope (&) { p { :global(.x) {} } } }',
    '.prose { @scope (.body) { :global(.line) {} } }',
    '.prose { @scope (&) to (:global(.footnotes)) { p {} } }',
    '.prose { @scope (&) to (:global(.footnotes), :global(.task-list)) { p {} } }',
    '@scope (.prose) { .lead { @scope (&) { :global(.line) {} } } }',
  ])('accepts %s', (css) => {
    expect(rules(css)).toStrictEqual([]);
  });

  it.each([
    // Before `&` or `:scope`: an ancestor of the root.
    '.prose { @scope (&) { :global(.dark) & p {} } }',
    '.prose { @scope (&) { p { :global(.dark) & {} } } }',
    '.prose { @scope (&) to (:global(.dark) :scope .x) { p {} } }',
    // On the root itself, or beside it.
    '.prose { @scope (&) { &:global(.dark) p {} } }',
    '.prose { @scope (&) { & + :global(.x) {} } }',
    '.prose { @scope (&) { ~ :global(.x) {} } }',
    // In the argument of another pseudo-class, which may reach the ancestors.
    '.prose { @scope (&) { p:is(:global(.dark) *) {} } }',
    // An @scope whose root bundlers do not count, or that is rooted elsewhere.
    '.prose { @scope { :global(.line) {} } }',
    '.prose { @scope to (:global(.footnotes)) { .a {} } }',
  ])('reports the :global in %s', (css) => {
    expect(rules(css)).toStrictEqual(['pure/global']);
  });

  it('reports a :global directly in a top-level @scope, whose root bundlers do not count', () => {
    expect(rules('@scope (.prose) { :global(.line) {} }')).toStrictEqual([
      'pure/global',
    ]);
  });
});

describe('checkCss: an @scope nested in a rule whose root repeats the rule (pure/scope)', () => {
  it('reports the root, which is a copy of the rule nested inside it', () => {
    expect(
      diagnose('.prose {\n  @scope (.prose) to (.aside) { p {} }\n}'),
    ).toMatchObject([
      {
        rule: 'pure/scope',
        line: 2,
        column: 11,
        endLine: 2,
        endColumn: 17,
        message:
          'the root of an @scope nested in .prose is relative to it, so this one is a .prose inside .prose; write @scope (&)',
      },
    ]);
  });

  it.each([
    '.prose { @media (width > 40rem) { @scope (.prose) { p {} } } }',
    '.a, .b { @scope (.b) { p {} } }',
    '.prose { @scope (&, .prose) { p {} } }',
  ])('reports %s', (css) => {
    expect(rules(css)).toStrictEqual(['pure/scope']);
  });

  it.each([
    '.prose { @scope (&) { p {} } }',
    '.prose { @scope (.body) { p {} } }',
    '.prose { .body { @scope (.prose) { p {} } } }',
    '@scope (.prose) { p {} }',
  ])('leaves %s alone', (css) => {
    expect(rules(css).filter((rule) => rule === 'pure/scope')).toStrictEqual(
      [],
    );
  });
});

// lightningcss reads the rules of an @scope nested in a rule as nested rules
// and puts `& ` before each selector without `&`, `:scope` or not.
describe('checkCss: :scope in an @scope nested in a rule (pure/scope)', () => {
  it('reports the selector, with & in place of :scope', () => {
    expect(
      diagnose('.prose {\n  @scope (&) {\n    :scope > p {}\n  }\n}'),
    ).toMatchObject([
      {
        rule: 'pure/scope',
        line: 3,
        column: 5,
        endLine: 3,
        endColumn: 15,
        message:
          'lightningcss (Turbopack) rewrites :scope > p to & :scope > p in an @scope nested in a rule, which matches nothing; write & > p',
      },
    ]);
  });

  it.each([
    ['.prose { @scope (&) { :scope {} } }', ':scope', '&'],
    ['.prose { @scope (.body) { :scope > p {} } }', ':scope > p', '& > p'],
    [
      '.prose { @scope (&) { :not(:scope) > p {} } }',
      ':not(:scope) > p',
      ':not(&) > p',
    ],
    [
      '.prose { @scope (&) { @media (width > 40rem) { :scope > p {} } } }',
      ':scope > p',
      '& > p',
    ],
    [
      '.prose { @scope (&) { @scope (.body) { :scope > p {} } } }',
      ':scope > p',
      '& > p',
    ],
    [
      '@scope (.prose) { .lead { @scope (&) { :scope > p {} } } }',
      ':scope > p',
      '& > p',
    ],
  ])('reports %s', (css, written, suggested) => {
    expect(check(css)).toStrictEqual([
      `pure/scope: lightningcss (Turbopack) rewrites ${written} to & ${written} in an @scope nested in a rule, which matches nothing; write ${suggested}`,
    ]);
  });

  it('reports each selector of a list on its own', () => {
    expect(
      diagnose('.prose { @scope (&) { & > li, :scope > p {} } }'),
    ).toMatchObject([{ rule: 'pure/scope', column: 31, endColumn: 41 }]);
  });

  it.each([
    '.prose { @scope (&) { & > p {} } }',
    '.prose { @scope (&) { > p {} } }',
    '.prose { @scope (&) { :scope > p:is(&) {} } }',
    '.prose { @scope (&) { .lead { :scope > p {} } } }',
    '@scope (.prose) { :scope > .lead {} }',
    '@scope (.prose) { @scope (.body) { :scope > .lead {} } }',
  ])('leaves %s alone, which lightningcss keeps as written', (css) => {
    expect(rules(css)).toStrictEqual([]);
  });
});

describe('checkCss: :global (pure/global)', () => {
  it('reports :global at its position', () => {
    expect(diagnose('.a,\n:global(.dark) .b {}')).toMatchObject([
      {
        rule: 'pure/global',
        line: 2,
        column: 1,
        endColumn: 15,
        message: `:global(.dark) reaches outside this module; ${GLOBAL_HINT}`,
      },
    ]);
  });

  it('reports every form of :global', () => {
    expect(check('.a:global(.open) {}')).toStrictEqual([
      `pure/global: :global(.open) reaches outside this module; ${GLOBAL_HINT}`,
    ]);
    expect(check('.a { &:is(:global(.open)) {} }')).toHaveLength(1);
    expect(check(':global { .a {} }')).toStrictEqual([
      `pure/global: :global reaches outside this module; ${GLOBAL_HINT}`,
    ]);
  });

  // One root cause, the :global; pure/selector would only say so again.
  it('reports a selector without a local class as pure/global alone when a :global is in it', () => {
    expect(diagnose(':global(body:has([data-x]) > *) {}')).toMatchObject([
      { rule: 'pure/global', column: 1, endColumn: 32 },
    ]);
    expect(rules(':global(.x) a {}')).toStrictEqual(['pure/global']);
    expect(rules('a:not(:global(.x)) {}')).toStrictEqual(['pure/global']);
  });

  it('reports a global keyframes name', () => {
    expect(
      diagnose('@keyframes :global(spin) { to { rotate: 1turn; } }'),
    ).toMatchObject([
      {
        rule: 'pure/global',
        column: 12,
        endColumn: 25,
        message:
          ':global(spin) reaches outside this module; shared keyframes belong in the global CSS',
      },
    ]);
  });

  it('can be silenced with a reason', () => {
    const css =
      '/* css-modules-disable-next-line pure/global -- the date picker renders its own markup */\n:global(.rdp) .a,\n.b :global(.rdp-day) {}';
    expect(check(css)).toStrictEqual([]);
  });
});

describe('checkCss: ids (pure/id)', () => {
  it('reports an id at its position', () => {
    expect(diagnose('.a > #main {}')).toMatchObject([
      {
        rule: 'pure/id',
        column: 6,
        endColumn: 11,
        message:
          '#main is an id; its specificity defeats overrides from outside the component, so use a class',
      },
    ]);
  });

  it('reports ids inside pseudo-classes and :global', () => {
    expect(rules('.a:not(#b) {}')).toStrictEqual(['pure/id']);
    expect(rules(':global(#app) .a {}')).toStrictEqual([
      'pure/global',
      'pure/id',
    ]);
  });

  it('does not take an id attribute for an id', () => {
    expect(rules('.a[id="main"] {}')).toStrictEqual([]);
  });
});

describe('checkCss: !important (pure/important)', () => {
  const message =
    'pure/important: !important defeats overrides from outside the component and the order of @layer';

  it('reports !important at its position', () => {
    expect(diagnose('.a {\n  color: red !important;\n}')).toMatchObject([
      {
        rule: 'pure/important',
        line: 2,
        column: 14,
        endLine: 2,
        endColumn: 24,
      },
    ]);
    expect(check('.a { color: red !important; }')).toStrictEqual([message]);
  });

  it('finds it after a comment, without a space and in any case', () => {
    expect(diagnose('.a { color: red /* x */ !important; }')).toMatchObject([
      { column: 25, endColumn: 35 },
    ]);
    expect(diagnose('.a { color: red!IMPORTANT; }')).toMatchObject([
      { column: 16, endColumn: 26 },
    ]);
  });

  it('reports it on custom properties too', () => {
    expect(check('.a { --gap: 1rem !important; }')).toStrictEqual([message]);
  });
});

describe('checkCss: global-only at-rules (pure/at-rule)', () => {
  it.each([
    '@font-face { font-family: "Inter"; src: url(inter.woff2); }',
    '@property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }',
    '@import url("./reset.css");',
    '@counter-style thumbs { system: cyclic; symbols: x; }',
    '@page { margin: 1cm; }',
    '@font-palette-values --brand { font-family: Bixa; }',
    '@font-feature-values Inter { @styleset { alt: 1; } }',
    '@namespace svg url(http://www.w3.org/2000/svg);',
    '@view-transition { navigation: auto; }',
    '@color-profile --swop5c { src: url(swop.icc); }',
  ])('reports %s', (css) => {
    const name = css.slice(0, css.search(/\s/));
    expect(check(css)).toStrictEqual([`pure/at-rule: ${name} ${AT_RULE_HINT}`]);
  });

  it("reports it at the at-rule's name, also when nested", () => {
    expect(
      diagnose(
        '@supports (font-tech: color-COLRv1) {\n  @font-face { font-family: "x"; }\n}',
      ),
    ).toMatchObject([
      { rule: 'pure/at-rule', line: 2, column: 3, endColumn: 13 },
    ]);
  });

  it.each([
    '@media (width > 40rem) { .a {} }',
    '@supports (display: grid) { .a {} }',
    '@container (width > 40rem) { .a {} }',
    '@layer base, components;',
    '@layer components { .a {} }',
    '@starting-style { .a { opacity: 0; } }',
    '@keyframes spin { to { rotate: 1turn; } }',
    '@position-try --below { top: anchor(bottom); }',
    '@charset "utf-8";',
  ])('accepts %s', (css) => {
    expect(rules(css)).toStrictEqual([]);
  });
});

describe('checkCss: @value (pure/value)', () => {
  const message =
    '@value is not CSS: lightningcss (Turbopack) ignores it, and its names bypass the token checks; use a custom property';

  it('reports every @value, defined or imported, at its name', () => {
    const css =
      "@value brand: #f00;\n.a {\n  @value gap from './sizes.module.css';\n}";
    expect(diagnose(css)).toMatchObject([
      { rule: 'pure/value', line: 1, column: 1, endColumn: 7, message },
      { rule: 'pure/value', line: 3, column: 3, endColumn: 9, message },
    ]);
  });

  it('can be disabled', () => {
    const css =
      '/* css-modules-disable-next-line pure/value -- shared with the Vite-only widget */\n@value brand: #f00;';
    expect(check(css)).toStrictEqual([]);
  });
});

describe('checkCss: disable comments for pure rules', () => {
  const disable = '/* css-modules-disable-next-line';

  it('silences the named rules for the rule, at-rule or declaration on the next line', () => {
    const css = [
      `${disable} pure/id -- the anchor target of the skip link */`,
      '#content {}',
      `${disable} pure/at-rule -- the icon font ships with this component only */`,
      '@font-face { font-family: "icons"; }',
      '.a {',
      `  ${disable} pure/important -- the print stylesheet must win */`,
      '  display: none !important;',
      '}',
    ].join('\n');
    expect(check(css)).toStrictEqual([]);
  });

  it('does not reach the declarations of the rule it silences', () => {
    const css = `${disable} pure/global -- third-party markup */\n:global(.rdp) .a {\n  color: red !important;\n}`;
    expect(rules(css)).toStrictEqual(['pure/important']);
  });

  it('silences pure/selector', () => {
    expect(
      check(
        `${disable} pure/selector -- the print layout hides the page chrome */\nbody {}`,
      ),
    ).toStrictEqual([]);
  });

  it('reports an unknown pure rule', () => {
    expect(check(`${disable} pure/ids -- legacy */\n#a {}`)).toStrictEqual([
      'invalid-disable: unknown rule "pure/ids"',
      'pure/id: #a is an id; its specificity defeats overrides from outside the component, so use a class',
    ]);
  });
});

describe('checkGlobalCss: the global CSS', () => {
  // It styles the page and defines what modules may not: fonts, registered
  // properties, modes switched by an ancestor.
  it('is not held to the pure rules', () => {
    const file = '/project/src/global.css';
    const css = [
      '@font-face { font-family: "Inter"; src: url(inter.woff2); }',
      '@property --color-accent { syntax: "<color>"; inherits: true; initial-value: red; }',
      ':root { --color-accent: red; }',
      '.dark { --color-accent: blue; }',
      'body > * { margin: 0 !important; }',
      '#app :global(.x) {}',
    ].join('\n');
    const root = postcss.parse(css, { from: file });
    const globalCss = globalCssFrom([
      { file, root, checked: true, conditional: false },
    ]);
    expect(
      checkGlobalCss(globalCss, NO_BASELINE).filter((d) =>
        d.rule.startsWith('pure/'),
      ),
    ).toStrictEqual([]);
  });
});

// The keys of the type and pure/selector decide what is local in two separate
// walks; they must agree on every selector of a top-level rule: one without a
// local key is pure/selector, unless a :global in it is reported as pure/global.
describe('pure/selector agrees with the local classes and ids of the keys of the type', () => {
  it.each([
    ...cssCases.map(({ name, css }) => ({ name, css })),
    {
      name: 'local inside global',
      css: ':global(:local(.a)) {} .b, :global(.c) a {}',
    },
  ])('$name', ({ css }) => {
    expect(disagreements(css)).toStrictEqual([]);
  });
});

/** Where a selector of a top-level rule is judged differently by the two walks. */
function disagreements(css: string): SourcePosition[] {
  const analysis = analyzeCss(css, FILE);
  const locals = [
    ...analysis.classes,
    ...analysis.identifiers.filter(({ kind }) => kind === 'id'),
  ].map(({ range }) => range.start);
  const diagnostics = diagnose(css);
  const found: SourcePosition[] = [];
  analysis.root.walkRules((rule) => {
    if (isNested(rule)) return;
    const list = parse(rule.raws.selector?.raw ?? rule.selector, {
      context: 'selectorList',
      positions: true,
      ...rule.source?.start,
    });
    if (list.type !== 'SelectorList') return;
    for (const { loc } of list.children) {
      if (!loc) continue;
      const within = (at: SourcePosition) =>
        !isBefore(at, loc.start) && isBefore(at, loc.end);
      const reported = (id: string) =>
        diagnostics.some((d) => d.rule === id && within(d));
      const impure = !locals.some(within) && !reported('pure/global');
      if (reported('pure/selector') !== impure) found.push(loc.start);
    }
  });
  return found;
}

/** Inside a style rule, which stands for the local class, or a keyframes block. */
function isNested(rule: Rule): boolean {
  for (
    let parent: Node['parent'] = rule.parent;
    parent;
    parent = parent.parent
  ) {
    if (parent.type === 'rule') return true;
    if (isAtRule(parent) && /keyframes$/i.test(parent.name)) return true;
  }
  return false;
}

function isBefore(a: SourcePosition, b: SourcePosition): boolean {
  return a.line < b.line || (a.line === b.line && a.column < b.column);
}
