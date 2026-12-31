import postcss from 'postcss';
import { describe, it, expect } from 'vite-plus/test';

import { baselineFrom, loadBaseline } from './baseline.ts';
import type { Baseline } from './baseline.ts';
import { checkCss, checkGlobalCss } from './check.ts';
import { analyzeCss } from './css.ts';
import { globalCssFrom } from './global.ts';

const FILE = '/project/src/a.module.css';
const GLOBAL = '/project/src/global.css';

const EVERYWHERE = {
  chrome: '120',
  chrome_android: '120',
  edge: '120',
  firefox: '120',
  firefox_android: '120',
  safari: '17',
  safari_ios: '17',
};
const {
  safari: _safari,
  safari_ios: _safariIos,
  ...withoutSafari
} = EVERYWHERE;
const {
  firefox: _firefox,
  firefox_android: _firefoxAndroid,
  ...withoutFirefox
} = EVERYWHERE;

type Status = {
  baseline: 'high' | 'low' | false;
  support: Record<string, string>;
};
const LIMITED: Status = { baseline: false, support: withoutSafari };
const NEWLY: Status = { baseline: 'low', support: EVERYWHERE };

function feature(
  keys: string[],
  status = LIMITED,
  byKey: Record<string, Status> = {},
) {
  return {
    kind: 'feature',
    compat_features: keys,
    status: { ...status, by_compat_key: byKey },
  };
}

const baseline = baselineFrom({
  'forced-colors': feature([
    'css.properties.forced-color-adjust',
    'css.at-rules.media.forced-colors',
  ]),
  resize: feature(['css.properties.resize', 'css.properties.resize.block']),
  'text-wrap': feature(
    [
      'css.properties.text-wrap',
      'css.properties.text-wrap.balance',
      'css.properties.text-wrap.pretty',
    ],
    LIMITED,
    {
      'css.properties.text-wrap': NEWLY,
      'css.properties.text-wrap.balance': NEWLY,
      'css.properties.text-wrap.pretty': {
        baseline: false,
        support: withoutFirefox,
      },
    },
  ),
  'font-family-ui': feature(['css.properties.font-family.ui-monospace']),
  attr: feature(
    [
      'css.types.attr',
      'css.types.attr.fallback',
      'css.types.attr.type_function',
      'css.types.attr.declaration-value',
    ],
    LIMITED,
    { 'css.types.attr': NEWLY },
  ),
  'calc-size': feature(['css.types.calc-size']),
  if: feature(['css.types.if']),
  'relative-color': feature(['css.types.color.oklch.relative_syntax']),
  oklab: feature(['css.types.color.oklch'], NEWLY),
  shape: feature(['css.types.basic-shape.shape']),
  'clip-rect': feature(['css.types.shape', 'css.types.shape.rect'], NEWLY),
  'rcap-unit': feature(['css.types.length.rcap']),
  marker: feature(['css.selectors.marker']),
  has: feature(['css.selectors.has']),
  nesting: feature(['css.selectors.nesting']),
  'nth-child-of': feature(['css.selectors.nth-child.of_syntax']),
  'not-list': feature(['css.selectors.not.selector_list']),
  'view-transitions': feature([
    'css.at-rules.view-transition',
    'css.at-rules.view-transition.navigation',
  ]),
  'scroll-state': feature(['css.at-rules.container.scroll-state_queries']),
  'media-range': feature(['css.at-rules.media.range_syntax']),
  resolution: feature(['css.at-rules.media.resolution']),
  'import-layer': feature(['css.at-rules.import.layer']),
  'font-size-adjust': feature(['css.at-rules.font-face.size-adjust']),
  cursor: feature(['css.properties.cursor', 'css.properties.cursor.pointer']),
  fetch: feature(['api.fetch']),
  'moved-away': { kind: 'moved' },
});

function diagnose(css: string, data = baseline) {
  return checkCss(analyzeCss(css, FILE), globalCssFrom([]), data).filter(
    ({ rule }) => rule === 'baseline' || rule === 'invalid-disable',
  );
}

function check(css: string, data?: Baseline): string[] {
  return diagnose(css, data).map(({ message }) => message);
}

const NOT_IN_SAFARI = 'has limited availability, not in Safari, Safari on iOS';

describe('checkCss: features of limited availability (baseline)', () => {
  it('reports a property, with the core browsers it is missing in and its feature', () => {
    expect(check('.a { forced-color-adjust: none; }')).toStrictEqual([
      `the property forced-color-adjust ${NOT_IN_SAFARI} (web-features: forced-colors)`,
    ]);
  });

  it("judges a value by its own status, not by its feature's", () => {
    expect(check('.a { text-wrap: balance; }')).toStrictEqual([]);
    expect(check('.a { text-wrap: pretty; }')).toStrictEqual([
      'the value pretty of text-wrap has limited availability, not in Firefox, Firefox for Android (web-features: text-wrap)',
    ]);
  });

  it('reports a property once, not its values again', () => {
    expect(check('.a { resize: block; }')).toStrictEqual([
      `the property resize ${NOT_IN_SAFARI} (web-features: resize)`,
    ]);
  });

  it.each([
    [
      '.a { font-family: ui-monospace, monospace; }',
      'the value ui-monospace of font-family',
    ],
    ['.a { height: calc-size(auto, size); }', 'the function calc-size()'],
    [
      '.a { width: if(media(width >= 40rem): 10px; else: 20px); }',
      'the function if()',
    ],
    [
      '.a { color: oklch(from red l c h); }',
      'relative color syntax in oklch()',
    ],
    [
      '.a { clip-path: shape(from 0 0, line to 10px 10px); }',
      'the function shape()',
    ],
    ['.a { margin-top: 2rcap; }', 'the unit rcap'],
  ])('reports in %s %s', (css, what) => {
    expect(check(css)).toStrictEqual([
      expect.stringMatching(new RegExp(`^${escape(what)} ${NOT_IN_SAFARI}`)),
    ]);
  });

  it('reads a function by the type its property takes', () => {
    expect(check('.a { clip: rect(0 10px 10px 0); }')).toStrictEqual([]);
    expect(check('.a { color: oklch(50% 0.1 200); }')).toStrictEqual([]);
  });

  it('reports each limited form of attr(), but not attr() in content', () => {
    expect(check('.a::before { content: attr(data-label); }')).toStrictEqual(
      [],
    );
    expect(
      check('.a { width: attr(data-w type(<length>), 10px); }'),
    ).toStrictEqual([
      `attr() in width ${NOT_IN_SAFARI} (web-features: attr)`,
      `attr() with type() ${NOT_IN_SAFARI} (web-features: attr)`,
      `attr() with a fallback ${NOT_IN_SAFARI} (web-features: attr)`,
    ]);
    expect(check('.a { --w: attr(data-w); }')).toStrictEqual([
      `attr() in a custom property ${NOT_IN_SAFARI} (web-features: attr)`,
    ]);
  });

  it('reads functions and units in a custom property, but not words, which name no property', () => {
    expect(
      check('.a { --wrap: pretty; --h: calc-size(auto, size); }'),
    ).toStrictEqual([
      `the function calc-size() ${NOT_IN_SAFARI} (web-features: calc-size)`,
    ]);
  });

  it('leaves cursor alone, which a device without a pointer has no use for', () => {
    expect(check('.a { cursor: pointer; }')).toStrictEqual([]);
  });

  it('passes what web-features does not map', () => {
    expect(
      check('.a { -webkit-line-clamp: 2; zoom: 1; text-wrap: stable; }'),
    ).toStrictEqual([]);
  });

  it.each([
    ['.a::marker {}', 'the selector ::marker'],
    ['.a:has(img) {}', 'the selector :has'],
    ['.a { & .b {} }', 'nesting with &'],
    ['.a:not(.b, .c, .d) {}', ':not() with a selector list'],
    ['.a:nth-child(2 of .b) {}', ':nth-child() with of'],
    ['@scope (.a:has(img)) {}', 'the selector :has'],
  ])('reports in %s %s', (css, what) => {
    expect(check(css)).toStrictEqual([
      expect.stringMatching(new RegExp(`^${escape(what)} ${NOT_IN_SAFARI}`)),
    ]);
  });

  it('leaves out :global, :local and keyframe selectors', () => {
    expect(check(':global(.dark) .a {}\n:local(.b) {}')).toStrictEqual([]);
    expect(check('@keyframes fade { from {} 50% {} to {} }')).toStrictEqual([]);
  });

  it.each([
    ['@view-transition { navigation: auto; }', 'the at-rule @view-transition'],
    [
      '@container scroll-state(stuck: top) { .a {} }',
      'scroll-state() in @container',
    ],
    [
      '@media (forced-colors: active) { .a {} }',
      'the media feature forced-colors',
    ],
    [
      '@media (min-resolution: 2dppx) { .a {} }',
      'the media feature resolution',
    ],
    ['@media (40rem <= width < 60rem) { .a {} }', 'range syntax in @media'],
    ['@import "./x.css" layer(base);', 'layer() in @import'],
    ['@import "./x.css" layer;', 'layer in @import'],
    [
      '@font-face { font-family: X; size-adjust: 90%; }',
      'the descriptor size-adjust of @font-face',
    ],
  ])('reports once in %s %s', (css, what) => {
    expect(check(css)).toStrictEqual([
      expect.stringMatching(new RegExp(`^${escape(what)} ${NOT_IN_SAFARI}`)),
    ]);
  });

  it('reports inside @supports, which runs in every browser that has the at-rule', () => {
    expect(
      check(
        '@supports (forced-color-adjust: none) { .a { forced-color-adjust: none; } }',
      ),
    ).toStrictEqual([
      `the property forced-color-adjust ${NOT_IN_SAFARI} (web-features: forced-colors)`,
    ]);
  });

  it('points at what it reports', () => {
    expect(
      diagnose(
        '.a {\n  forced-color-adjust: none;\n  text-wrap: pretty;\n}\n.b::marker {}',
      ).map(({ line, column, endLine, endColumn }) => [
        line,
        column,
        endLine,
        endColumn,
      ]),
    ).toStrictEqual([
      [2, 3, 2, 22],
      [3, 14, 3, 20],
      [5, 3, 5, 11],
    ]);
  });
});

describe('checkCss: disable comments of baseline', () => {
  const disable = '/* css-modules-disable-next-line';

  it('silences the next line, with a reason', () => {
    const css = `.a {\n  ${disable} baseline -- Safari has no forced colors mode */\n  forced-color-adjust: none;\n}`;
    expect(check(css)).toStrictEqual([]);
  });

  it('refuses the file-wide form, so that each use keeps its own reason', () => {
    const css =
      '/* css-modules-disable baseline -- the whole file */\n.a { forced-color-adjust: none; }';
    expect(check(css)).toStrictEqual([
      'baseline can only be disabled on the next line: write css-modules-disable-next-line above each one, with its own reason',
      `the property forced-color-adjust ${NOT_IN_SAFARI} (web-features: forced-colors)`,
    ]);
  });

  it('reports a disable comment once the feature it silenced is available', () => {
    const css = `.a {\n  ${disable} baseline -- Safari has no forced colors mode */\n  forced-color-adjust: none;\n}`;
    const available = baselineFrom({
      'forced-colors': feature(['css.properties.forced-color-adjust'], NEWLY),
    });
    expect(check(css, available)).toStrictEqual([
      'baseline is disabled, but nothing on the next line reports it',
    ]);
  });
});

describe('checkGlobalCss: baseline', () => {
  function globalCss(css: string, checked = true) {
    const root = postcss.parse(css, { from: GLOBAL });
    return globalCssFrom([{ file: GLOBAL, root, checked, conditional: false }]);
  }

  it("checks the project's own global CSS, but not another tool's at-rules", () => {
    const css =
      ':root {\n  text-wrap: pretty;\n}\n@utility card {\n  forced-color-adjust: none;\n}';
    expect(
      checkGlobalCss(globalCss(css), baseline).map(({ line, rule }) => [
        line,
        rule,
      ]),
    ).toStrictEqual([[2, 'baseline']]);
  });

  it("leaves a package's stylesheets to the package", () => {
    expect(
      checkGlobalCss(
        globalCss(':root { text-wrap: pretty; }', false),
        baseline,
      ),
    ).toStrictEqual([]);
  });
});

describe('loadBaseline', () => {
  it('reads the web-features the project installs', async () => {
    const installed = await loadBaseline();
    expect(check('.a { forced-color-adjust: none; }', installed)).toStrictEqual(
      [
        `the property forced-color-adjust ${NOT_IN_SAFARI} (web-features: forced-colors)`,
      ],
    );
  });
});

function escape(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
