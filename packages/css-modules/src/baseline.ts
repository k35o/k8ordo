import type { AtRule, Declaration, Node, Root, Rule } from 'postcss';

import { isAtRule, paramsStart, valueStart } from './css.ts';
import type { SourcePosition } from './css.ts';
import { tokenize, tokenTypes } from './csstree.ts';
import type { Diagnostic } from './diagnostic.ts';
import { GLOBAL_AT_RULES } from './pure.ts';
import { SetupError } from './setup-error.ts';

const CORE_BROWSERS = {
  chrome: 'Chrome',
  chrome_android: 'Chrome Android',
  edge: 'Edge',
  firefox: 'Firefox',
  firefox_android: 'Firefox for Android',
  safari: 'Safari',
  safari_ios: 'Safari on iOS',
} as const;

type Status = {
  baseline: 'high' | 'low' | false;
  support: Partial<Record<string, string>>;
  by_compat_key?: Record<string, Status>;
};

type Features = Record<
  string,
  { kind?: string; compat_features?: string[]; status?: Status }
>;

type KeyStatus = {
  feature: string;
  limited: boolean;
  missing: string[];
};

/** Every CSS compat key web-features maps to a feature, with its own status. */
export type Baseline = {
  keys: Map<string, KeyStatus>;
  types: Map<string, string[]>;
  units: Map<string, string>;
};

const UNIT_TYPES = new Set([
  'length',
  'angle',
  'time',
  'resolution',
  'frequency',
]);

/**
 * Read the data of web-features, whose version the application owns.
 * Throws SetupError when it is not installed.
 */
export async function loadBaseline(): Promise<Baseline> {
  let features: unknown;
  try {
    ({ features } = await import('web-features'));
  } catch (error) {
    if ((error as { code?: unknown }).code !== 'ERR_MODULE_NOT_FOUND')
      throw error;
    throw new SetupError(
      'the baseline rule reads web-features, which is not installed; add web-features to the devDependencies of the project',
      { cause: error },
    );
  }
  return baselineFrom(features as Features);
}

/**
 * Index the CSS compat keys of web-features. A key is judged by its own status
 * rather than its feature's: a feature counts its every key, so one value
 * missing in a browser would hold back the property and its other values. Pure.
 */
export function baselineFrom(features: Features): Baseline {
  const keys = new Map<string, KeyStatus>();
  for (const [feature, data] of Object.entries(features)) {
    if (data.kind !== 'feature' || !data.status) continue;
    for (const key of data.compat_features ?? []) {
      if (!key.startsWith('css.')) continue;
      const status = data.status.by_compat_key?.[key] ?? data.status;
      keys.set(key, {
        feature,
        limited: status.baseline === false,
        missing: Object.entries(CORE_BROWSERS)
          .filter(([browser]) => status.support[browser] === undefined)
          .map(([, name]) => name),
      });
    }
  }
  const types = new Map<string, string[]>();
  const units = new Map<string, string>();
  for (const key of keys.keys()) {
    // The keys under attr() name the syntaxes of type(), not functions.
    if (!key.startsWith('css.types.') || key.startsWith('css.types.attr.'))
      continue;
    const segments = key.slice('css.types.'.length).split('.');
    const [type = '', unit] = segments;
    const last = segments.at(-1) ?? type;
    types.set(last, [...(types.get(last) ?? []), key]);
    if (segments.length === 2 && unit !== undefined && UNIT_TYPES.has(type)) {
      units.set(unit, key);
    }
  }
  return { keys, types, units };
}

type Report = (node: Node, found: Diagnostic[]) => void;

/**
 * Report every property, value, function, unit, selector and at-rule of the
 * stylesheet that has limited availability, handing the diagnostics of each
 * rule, at-rule and declaration to `report`. What web-features does not map,
 * such as a prefixed property, cannot be judged and passes. Pure.
 */
export function checkBaseline(
  root: Root,
  file: string,
  baseline: Baseline,
  report: Report,
): void {
  root.walk((node) => {
    const finder = new Finder(file, baseline);
    if (node.type === 'atrule') checkAtRule(node, finder);
    else if (node.type === 'rule') checkRule(node, finder);
    else if (node.type === 'decl') checkDeclaration(node, finder);
    report(node, finder.diagnostics);
  });
}

class Finder {
  readonly diagnostics: Diagnostic[] = [];

  constructor(
    private readonly file: string,
    readonly baseline: Baseline,
  ) {}

  limited(
    key: string,
    what: string,
    start: SourcePosition,
    end: SourcePosition,
  ): boolean {
    const status = this.baseline.keys.get(key);
    if (!status?.limited) return false;
    const missing =
      status.missing.length > 0 ? `, not in ${status.missing.join(', ')}` : '';
    this.diagnostics.push({
      file: this.file,
      line: start.line,
      column: start.column,
      endLine: end.line,
      endColumn: end.column,
      rule: 'baseline',
      message: `${what} has limited availability${missing} (web-features: ${status.feature})`,
    });
    return true;
  }

  has(key: string): boolean {
    return this.baseline.keys.has(key);
  }
}

type Token = {
  type: number;
  text: string;
  start: SourcePosition;
  end: SourcePosition;
};

function tokensOf(text: string, base: SourcePosition): Token[] {
  const tokens: Token[] = [];
  tokenize(text, (type, start, end) => {
    if (type === tokenTypes.WhiteSpace || type === tokenTypes.Comment) return;
    tokens.push({
      type,
      text: text.slice(start, end),
      start: positionAt(text, base, start),
      end: positionAt(text, base, end),
    });
  });
  return tokens;
}

function positionAt(
  text: string,
  base: SourcePosition,
  offset: number,
): SourcePosition {
  const before = text.slice(0, offset);
  const lastBreak = before.lastIndexOf('\n');
  if (lastBreak === -1)
    return { line: base.line, column: base.column + offset };
  return {
    line: base.line + before.split('\n').length - 1,
    column: offset - lastBreak,
  };
}

function functionName(token: Token): string {
  return token.text.slice(0, -1).toLowerCase();
}

type Frame = {
  name: string;
  reported: Set<string>;
};

class Nesting {
  readonly frames: Frame[] = [];

  enter(token: Token): void {
    if (token.type === tokenTypes.Function) {
      this.frames.push({ name: functionName(token), reported: new Set() });
    } else if (token.type === tokenTypes.LeftParenthesis) {
      this.frames.push({ name: '', reported: new Set() });
    } else if (token.type === tokenTypes.RightParenthesis) {
      this.frames.pop();
    }
  }

  get parent(): Frame | undefined {
    return this.frames.at(-1);
  }

  once(what: string): boolean {
    const frame = this.parent;
    if (!frame || frame.reported.has(what)) return false;
    frame.reported.add(what);
    return true;
  }
}

/**
 * Functions whose name is also the name of a value type, so that
 * `css.types.<name>` is the type and the function sits below another type.
 */
const TYPE_NAMES = new Set(['color', 'image', 'shape']);

const FUNCTION_TYPE_BY_PROPERTY = new Map([
  ['clip-path', 'basic-shape'],
  ['shape-outside', 'basic-shape'],
  ['offset-path', 'basic-shape'],
  ['clip', 'shape'],
  ['corner-shape', 'corner-shape-value'],
]);

const COLOR_FUNCTIONS = new Set([
  'rgb',
  'rgba',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'color',
]);

function functionKey(
  name: string,
  property: string,
  baseline: Baseline,
): string | undefined {
  const keys = baseline.types.get(name) ?? [];
  const type = FUNCTION_TYPE_BY_PROPERTY.get(property);
  const exact = `css.types.${name}`;
  return (
    keys.find(
      (key) => type !== undefined && key === `css.types.${type}.${name}`,
    ) ??
    (TYPE_NAMES.has(name) ? undefined : keys.find((key) => key === exact)) ??
    keys
      .filter((key) => key !== exact)
      .toSorted((a, b) => a.split('.').length - b.split('.').length)[0]
  );
}

function checkDeclaration(declaration: Declaration, finder: Finder): void {
  const start = declaration.source?.start;
  if (!start) return;
  const property = declaration.prop.toLowerCase();
  const propertyEnd = {
    line: start.line,
    column: start.column + declaration.prop.length,
  };
  const atRule = descriptorAtRule(declaration);
  if (atRule) {
    if (finder.baseline.keys.get(`css.at-rules.${atRule}`)?.limited) return;
    finder.limited(
      `css.at-rules.${atRule}.${property}`,
      `the descriptor ${property} of @${atRule}`,
      start,
      propertyEnd,
    );
    return;
  }
  // A device without a pointer shows no cursor, so cursor is limited to the
  // browsers with one; nothing breaks where it is missing.
  if (property === 'cursor') return;
  const custom = property.startsWith('--');
  // A limited property makes its values limited too; one report is enough.
  if (
    !custom &&
    finder.limited(
      `css.properties.${property}`,
      `the property ${property}`,
      start,
      propertyEnd,
    )
  ) {
    return;
  }
  const position = valueStart(declaration);
  if (!position) return;
  // postcss strips comments from `value`; the raw text keeps positions exact.
  const text = declaration.raws.value?.raw ?? declaration.value;
  checkValue(tokensOf(text, position), property, custom, finder);
}

function descriptorAtRule(declaration: Declaration): string | null {
  for (
    let node: Node | undefined = declaration.parent;
    node;
    node = node.parent
  ) {
    if (!isAtRule(node)) continue;
    const name = node.name.toLowerCase();
    if (GLOBAL_AT_RULES.has(name)) return name;
  }
  return null;
}

function checkValue(
  tokens: Token[],
  property: string,
  custom: boolean,
  finder: Finder,
): void {
  const nesting = new Nesting();
  for (const [index, token] of tokens.entries()) {
    const { parent } = nesting;
    if (token.type === tokenTypes.Function) {
      checkFunction(token, tokens[index + 1], parent, property, custom, finder);
    } else if (token.type === tokenTypes.Ident && !parent && !custom) {
      const value = token.text.toLowerCase();
      finder.limited(
        `css.properties.${property}.${value}`,
        `the value ${value} of ${property}`,
        token.start,
        token.end,
      );
    } else if (token.type === tokenTypes.Dimension) {
      const unit = /^[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?(.+)$/i
        .exec(token.text)?.[1]
        ?.toLowerCase();
      const key =
        unit === undefined ? undefined : finder.baseline.units.get(unit);
      if (key)
        finder.limited(key, `the unit ${unit ?? ''}`, token.start, token.end);
    } else if (
      token.type === tokenTypes.Comma &&
      parent?.name === 'attr' &&
      nesting.once('fallback')
    ) {
      finder.limited(
        'css.types.attr.fallback',
        'attr() with a fallback',
        token.start,
        token.end,
      );
    }
    nesting.enter(token);
  }
}

function checkFunction(
  token: Token,
  next: Token | undefined,
  parent: Frame | undefined,
  property: string,
  custom: boolean,
  finder: Finder,
): void {
  const name = functionName(token);
  if (name === 'var') return;
  if (name === 'type' && parent?.name === 'attr') {
    finder.limited(
      'css.types.attr.type_function',
      'attr() with type()',
      token.start,
      token.end,
    );
    return;
  }
  if (name === 'attr' && property !== 'content') {
    finder.limited(
      'css.types.attr.declaration-value',
      `attr() in ${custom ? 'a custom property' : property}`,
      token.start,
      token.end,
    );
  }
  if (
    COLOR_FUNCTIONS.has(name) &&
    next?.type === tokenTypes.Ident &&
    next.text.toLowerCase() === 'from'
  ) {
    finder.limited(
      `css.types.color.${name}.relative_syntax`,
      `relative color syntax in ${name}()`,
      token.start,
      next.end,
    );
  }
  const own = `css.properties.${property}.${name}`;
  const key =
    !custom && finder.has(own)
      ? own
      : functionKey(name, property, finder.baseline);
  if (key)
    finder.limited(key, `the function ${name}()`, token.start, token.end);
}

function checkRule(rule: Rule, finder: Finder): void {
  // Keyframe selectors (`from`, `50%`) are not selectors.
  const { parent } = rule;
  if (
    parent?.type === 'atrule' &&
    (parent as AtRule).name.toLowerCase().endsWith('keyframes')
  ) {
    return;
  }
  const start = rule.source?.start;
  if (!start) return;
  // postcss strips comments from `selector`; the raw text keeps positions exact.
  checkSelectors(
    tokensOf(rule.raws.selector?.raw ?? rule.selector, start),
    finder,
  );
}

function checkSelectors(tokens: Token[], finder: Finder): void {
  const nesting = new Nesting();
  let colon: Token | null = null;
  let colons = 0;
  for (const token of tokens) {
    const { parent } = nesting;
    if (
      colon &&
      (token.type === tokenTypes.Ident || token.type === tokenTypes.Function)
    ) {
      const name =
        token.type === tokenTypes.Function
          ? functionName(token)
          : token.text.toLowerCase();
      // :global and :local are CSS Modules syntax, which the bundlers remove.
      if (name !== 'global' && name !== 'local') {
        const selector = `${':'.repeat(colons)}${name}`;
        finder.limited(
          `css.selectors.${name}`,
          `the selector ${selector}`,
          colon.start,
          token.end,
        );
      }
    } else if (token.type === tokenTypes.Delim && token.text === '&') {
      finder.limited(
        'css.selectors.nesting',
        'nesting with &',
        token.start,
        token.end,
      );
    } else if (
      token.type === tokenTypes.Comma &&
      parent?.name === 'not' &&
      nesting.once('list')
    ) {
      finder.limited(
        'css.selectors.not.selector_list',
        ':not() with a selector list',
        token.start,
        token.end,
      );
    } else if (
      token.type === tokenTypes.Ident &&
      token.text.toLowerCase() === 'of' &&
      (parent?.name === 'nth-child' || parent?.name === 'nth-last-child')
    ) {
      finder.limited(
        `css.selectors.${parent.name}.of_syntax`,
        `:${parent.name}() with of`,
        token.start,
        token.end,
      );
    }
    if (token.type === tokenTypes.Colon) {
      colon ??= token;
      colons += 1;
    } else {
      colon = null;
      colons = 0;
    }
    nesting.enter(token);
  }
}

const PRELUDE_FUNCTIONS: Record<string, Record<string, string>> = {
  container: {
    style: 'style_queries_for_custom_properties',
    'scroll-state': 'scroll-state_queries',
    anchored: 'anchor_position_queries',
  },
  supports: {
    selector: 'selector',
    'font-tech': 'font-tech',
    'font-format': 'font-format',
    'at-rule': 'at-rule',
  },
  import: { supports: 'supports', layer: 'layer' },
};

const RANGE_DELIMS = new Set(['<', '>', '=']);

function checkAtRule(atRule: AtRule, finder: Finder): void {
  const start = atRule.source?.start;
  if (!start) return;
  const name = atRule.name.toLowerCase();
  const nameEnd = {
    line: start.line,
    column: start.column + 1 + atRule.name.length,
  };
  if (
    finder.limited(
      `css.at-rules.${name}`,
      `the at-rule @${name}`,
      start,
      nameEnd,
    )
  )
    return;
  const tokens = tokensOf(
    atRule.raws.params?.raw ?? atRule.params,
    paramsStart(atRule),
  );
  if (name === 'scope') {
    checkSelectors(tokens, finder);
    return;
  }
  const functions = PRELUDE_FUNCTIONS[name] ?? {};
  let feature = false;
  let range = false;
  for (const token of tokens) {
    const prelude =
      token.type === tokenTypes.Function
        ? functions[functionName(token)]
        : undefined;
    if (prelude) {
      finder.limited(
        `css.at-rules.${name}.${prelude}`,
        `${functionName(token)}() in @${name}`,
        token.start,
        token.end,
      );
    } else if (
      name === 'import' &&
      token.type === tokenTypes.Ident &&
      token.text.toLowerCase() === 'layer'
    ) {
      finder.limited(
        'css.at-rules.import.layer',
        'layer in @import',
        token.start,
        token.end,
      );
    } else if (name === 'media' && feature && token.type === tokenTypes.Ident) {
      const media = token.text.toLowerCase().replace(/^(?:min|max)-/, '');
      finder.limited(
        `css.at-rules.media.${media}`,
        `the media feature ${media}`,
        token.start,
        token.end,
      );
    } else if (
      name === 'media' &&
      !range &&
      token.type === tokenTypes.Delim &&
      RANGE_DELIMS.has(token.text)
    ) {
      range = true;
      finder.limited(
        'css.at-rules.media.range_syntax',
        'range syntax in @media',
        token.start,
        token.end,
      );
    }
    // A media feature is the first word in its parentheses, or the one after
    // a comparison: `(width >= 40rem)`, `(40rem <= width < 60rem)`.
    feature =
      token.type === tokenTypes.LeftParenthesis ||
      (token.type === tokenTypes.Delim && RANGE_DELIMS.has(token.text));
  }
}
