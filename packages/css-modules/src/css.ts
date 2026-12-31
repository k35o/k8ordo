import type * as CssTree from 'css-tree';
import postcss from 'postcss';
import type { AtRule, Container, Declaration, Node, Root, Rule } from 'postcss';

import { ident, lexer, parse, walk } from './csstree.ts';
import type { Diagnostic } from './diagnostic.ts';

export type SourcePosition = {
  /** 1-based line. */
  line: number;
  /** 1-based column. */
  column: number;
};

export type SourceRange = {
  start: SourcePosition;
  /** Just after the last character. */
  end: SourcePosition;
};

/** One occurrence of a locally scoped class selector. */
export type ClassOccurrence = {
  name: string;
  range: SourceRange;
  /** The rule, or the @scope at-rule, whose selector holds it. */
  node: Rule | AtRule;
};

/**
 * A locally scoped identifier other than a class. Bundlers rename these too and
 * export the renamed value under the original name. An `animation` is a
 * reference to a keyframes name from an animation declaration; the others
 * declare the name.
 */
type ScopedIdentifier = {
  name: string;
  kind: 'id' | 'keyframes' | 'animation' | 'view-transition-class';
  range: SourceRange;
};

type ComposesSource =
  | { kind: 'local' }
  | { kind: 'global' }
  | { kind: 'file'; specifier: string };

type ComposesDeclaration = {
  /**
   * The local class whose rule holds the `composes` declaration, or null when
   * the rule is not a top-level rule of a single local class: lightningcss
   * rejects `composes` in a nested rule and inside an at-rule, and both
   * bundlers in a rule of any other selector.
   */
  className: string | null;
  /** Composed class names, each where the declaration writes it. */
  names: Array<{ name: string; range: SourceRange }>;
  from: ComposesSource;
  range: SourceRange;
};

/**
 * Everything the tool needs to know about one CSS Modules file, extracted in a
 * single pass. The content mapper, usage analysis and checks all consume this.
 */
export type CssModuleAnalysis = {
  /** Absolute path of the file. */
  file: string;
  /** postcss tree of the file, for consumers that need declarations or at-rules. */
  root: Root;
  /** Every locally scoped class selector, in source order. */
  classes: ClassOccurrence[];
  /** Locally scoped ids, keyframes and view-transition classes, in source order. */
  identifiers: ScopedIdentifier[];
  /** Keys of the module's default export: class names plus scoped identifiers, sorted. */
  exportNames: string[];
  composes: ComposesDeclaration[];
  /** Specifiers of the files `@value ... from` reads values from. */
  valueImports: string[];
  /** Syntax problems in selectors and at-rule preludes; the analysis is still usable. */
  diagnostics: Diagnostic[];
};

type Collector = {
  file: string;
  /** The rule or at-rule whose selectors are being visited. */
  node: Rule | AtRule | null;
  classes: ClassOccurrence[];
  identifiers: ScopedIdentifier[];
  composes: ComposesDeclaration[];
  valueImports: string[];
  diagnostics: Diagnostic[];
};

const ANIMATION_PROPERTIES = new Set([
  'animation',
  'animation-name',
  '-webkit-animation',
  '-webkit-animation-name',
]);

// What an identifier in an animation value means when the grammar cannot be
// applied (values with var()); the same list postcss-modules falls back to.
const ANIMATION_KEYWORDS = new Set([
  'none',
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'linear',
  'step-start',
  'step-end',
  'normal',
  'reverse',
  'alternate',
  'alternate-reverse',
  'forwards',
  'backwards',
  'both',
  'running',
  'paused',
  'infinite',
  'replace',
  'add',
  'accumulate',
  'auto',
]);

/**
 * Analyze the source of a CSS Modules file. Throws postcss's `CssSyntaxError`
 * when the stylesheet itself cannot be parsed.
 */
export function analyzeCss(source: string, file: string): CssModuleAnalysis {
  const root = postcss.parse(source, { from: file });
  const collector: Collector = {
    file,
    node: null,
    classes: [],
    identifiers: [],
    composes: [],
    valueImports: [],
    diagnostics: [],
  };
  walkContainer(root, true, collector);
  const exportNames = unique([
    ...collector.classes.map((occurrence) => occurrence.name),
    ...collector.identifiers.map((identifier) => identifier.name),
  ]);
  return {
    file,
    root,
    classes: collector.classes,
    identifiers: collector.identifiers,
    exportNames,
    composes: collector.composes,
    valueImports: collector.valueImports,
    diagnostics: collector.diagnostics,
  };
}

function unique(names: string[]): string[] {
  return [...new Set(names)].toSorted();
}

/** `composing` is the class of the top-level rule the declarations belong to, or null elsewhere. */
function walkContainer(
  container: Container,
  local: boolean,
  collector: Collector,
  composing: string | null = null,
): void {
  container.each((node) => {
    if (node.type === 'rule') visitRule(node, local, collector);
    else if (node.type === 'atrule') visitAtRule(node, local, collector);
    else if (node.type === 'decl' && node.prop.toLowerCase() === 'composes') {
      collectComposes(node, composing, collector);
    } else if (node.type === 'decl' && local) visitDeclaration(node, collector);
  });
}

function visitRule(rule: Rule, local: boolean, collector: Collector): void {
  // Keyframe selectors (`from`, `50%`) are not selectors in the CSS Modules sense.
  if (rule.parent?.type === 'atrule' && isKeyframes(rule.parent)) return;

  // postcss strips comments from `selector`; the raw text keeps positions exact.
  const selector = rule.raws.selector?.raw ?? rule.selector;
  const trimmed = selector.trim();
  let blockLocal = local;
  let singleClass: string | null = null;
  if (trimmed === ':global' || trimmed === ':local')
    blockLocal = trimmed === ':local';
  else {
    collector.node = rule;
    singleClass = collectSelectorList(
      selector,
      startOf(rule),
      local,
      collector,
    );
  }
  walkContainer(
    rule,
    blockLocal,
    collector,
    rule.parent?.type === 'root' ? singleClass : null,
  );
}

function visitAtRule(
  atRule: AtRule,
  local: boolean,
  collector: Collector,
): void {
  const name = atRule.name.toLowerCase();
  if (name === 'value') collectValueImport(atRule, collector);
  else if (name === 'scope') collectScopePrelude(atRule, local, collector);
  else if (isKeyframes(atRule) && local)
    collectKeyframesName(atRule, collector);
  if (atRule.nodes) walkContainer(atRule, local, collector);
}

function isKeyframes(atRule: AtRule): boolean {
  return /keyframes$/i.test(atRule.name);
}

/**
 * Collect local classes of a selector list. Returns the class name when the
 * list is one local class (`.a` or `:local(.a)`), the only shape `composes` accepts.
 */
function collectSelectorList(
  text: string,
  base: SourcePosition,
  local: boolean,
  collector: Collector,
): string | null {
  const list = parseSelectorList(text, base, collector);
  if (!list) return null;
  const before = collector.classes.length;
  visitSelectorList(list, local, collector);
  const [only, ...others] = list.children.toArray();
  if (only?.type !== 'Selector' || others.length > 0) return null;
  const [part, ...rest] = only.children.toArray();
  const isSingle =
    rest.length === 0 &&
    (part?.type === 'ClassSelector' ||
      (part?.type === 'PseudoClassSelector' &&
        part.name.toLowerCase() === 'local'));
  const [composing, ...more] = collector.classes.slice(before);
  return isSingle && more.length === 0 ? (composing?.name ?? null) : null;
}

function parseSelectorList(
  text: string,
  base: SourcePosition,
  collector: Collector,
): CssTree.SelectorList | null {
  try {
    const node = parse(text, {
      context: 'selectorList',
      positions: true,
      line: base.line,
      column: base.column,
    });
    if (node.type !== 'SelectorList') return null;
    collector.diagnostics.push(
      ...checkSelectorEnds(node, base, collector.file),
    );
    return node;
  } catch (error) {
    collector.diagnostics.push(syntaxDiagnostic(collector.file, error, base));
    return null;
  }
}

/**
 * css-tree reads an empty selector list and a selector that ends with a
 * combinator without complaint; browsers and lightningcss refuse both.
 */
function checkSelectorEnds(
  list: CssTree.SelectorList,
  base: SourcePosition,
  file: string,
): Diagnostic[] {
  if (list.children.isEmpty) {
    return [
      {
        file,
        line: base.line,
        column: base.column,
        rule: 'syntax',
        message: 'Selector is expected',
      },
    ];
  }
  const diagnostics: Diagnostic[] = [];
  for (const selector of list.children) {
    const last = selector.type === 'Selector' ? selector.children.last : null;
    if (last?.type !== 'Combinator' || !last.loc) continue;
    diagnostics.push({
      file,
      line: last.loc.start.line,
      column: last.loc.start.column,
      endLine: last.loc.end.line,
      endColumn: last.loc.end.column,
      rule: 'syntax',
      message: `Selector is expected after ${last.name}`,
    });
  }
  return diagnostics;
}

function visitSelectorList(
  list: CssTree.SelectorList,
  local: boolean,
  collector: Collector,
): void {
  for (const selector of list.children) {
    if (selector.type === 'Selector') visitSelector(selector, local, collector);
  }
}

function visitSelector(
  selector: CssTree.Selector,
  initialLocal: boolean,
  collector: Collector,
): void {
  // Bare `:global` / `:local` switch the mode for the rest of the selector.
  let local = initialLocal;
  for (const node of selector.children) {
    if (node.type === 'ClassSelector') {
      if (local && node.loc && collector.node) {
        collector.classes.push({
          name: ident.decode(node.name),
          range: rangeOf(node.loc),
          node: collector.node,
        });
      }
      continue;
    }
    if (node.type === 'IdSelector') {
      if (local && node.loc) {
        collector.identifiers.push({
          name: ident.decode(node.name),
          kind: 'id',
          range: rangeOf(node.loc),
        });
      }
      continue;
    }
    if (node.type === 'PseudoClassSelector') {
      const name = node.name.toLowerCase();
      if (name === 'global' || name === 'local') {
        if (node.children === null) {
          local = name === 'local';
          continue;
        }
        // css-tree does not know these pseudo-classes, so their argument is Raw.
        const raw = node.children.first;
        if (name === 'local' && raw?.type === 'Raw' && raw.loc) {
          collectSelectorList(raw.value, raw.loc.start, true, collector);
        }
        continue;
      }
      visitNestedSelectors(node.children, local, collector);
      continue;
    }
    if (node.type === 'PseudoElementSelector') {
      if (node.name.toLowerCase().startsWith('view-transition-')) {
        collectViewTransitionClasses(node, local, collector);
        continue;
      }
      visitNestedSelectors(node.children, local, collector);
    }
  }
}

function visitNestedSelectors(
  children: CssTree.List<CssTree.CssNode> | null,
  local: boolean,
  collector: Collector,
): void {
  for (const child of children ?? []) {
    if (child.type === 'SelectorList')
      visitSelectorList(child, local, collector);
    else if (child.type === 'Selector') visitSelector(child, local, collector);
    else if (child.type === 'Nth' && child.selector) {
      visitSelectorList(child.selector, local, collector);
    }
  }
}

/**
 * `::view-transition-group(.card)` names a view-transition class, which both
 * bundlers scope and export like a class selector.
 */
function collectViewTransitionClasses(
  node: CssTree.PseudoElementSelector,
  local: boolean,
  collector: Collector,
): void {
  const raw = node.children?.first;
  if (!local || raw?.type !== 'Raw' || !raw.loc) return;
  const list = parseSelectorList(raw.value, raw.loc.start, collector);
  if (!list) return;
  walk(list, {
    visit: 'ClassSelector',
    enter(classSelector) {
      if (classSelector.loc) {
        collector.identifiers.push({
          name: ident.decode(classSelector.name),
          kind: 'view-transition-class',
          range: rangeOf(classSelector.loc),
        });
      }
    },
  });
}

function collectScopePrelude(
  atRule: AtRule,
  local: boolean,
  collector: Collector,
): void {
  const params = atRule.raws.params?.raw ?? atRule.params;
  const base = paramsStart(atRule);
  let prelude: CssTree.CssNode;
  try {
    prelude = parse(params, {
      context: 'atrulePrelude',
      atrule: 'scope',
      positions: true,
      line: base.line,
      column: base.column,
    });
  } catch (error) {
    collector.diagnostics.push(syntaxDiagnostic(collector.file, error, base));
    return;
  }
  collector.node = atRule;
  walk(prelude, {
    visit: 'SelectorList',
    enter(node) {
      visitSelectorList(node, local, collector);
      return walk.skip;
    },
  });
}

function collectKeyframesName(atRule: AtRule, collector: Collector): void {
  const params = atRule.params.trim();
  const quoted = /^(["'])(.*)\1$/s.exec(params);
  const name = quoted?.[2] ?? params;
  // `@keyframes :global(x)` is a bundler-specific escape hatch; leave it alone.
  if (name === '' || name.startsWith(':')) return;
  const { line, column } = paramsStart(atRule);
  const start = { line, column: quoted ? column + 1 : column };
  collector.identifiers.push({
    name: ident.decode(name),
    kind: 'keyframes',
    range: { start, end: { line, column: start.column + name.length } },
  });
}

/**
 * Animation names are scoped wherever they appear, so `animation: spin 1s`
 * exports `spin` even when this file declares no such keyframes.
 */
function visitDeclaration(
  declaration: Declaration,
  collector: Collector,
): void {
  const property = declaration.prop.toLowerCase();
  if (!ANIMATION_PROPERTIES.has(property)) return;
  const start = valueStart(declaration);
  if (!start) return;
  let value: CssTree.CssNode;
  try {
    value = parse(rawValue(declaration), {
      context: 'value',
      positions: true,
      line: start.line,
      column: start.column,
    });
  } catch {
    return;
  }
  const match = lexer.matchProperty(property, value);
  // The grammar tells keyframes names apart from keywords such as `ease`. It
  // cannot be applied to values with var(); bundlers then take every identifier
  // that is not a known keyword, and so does this.
  const isName = match.matched
    ? (node: CssTree.Identifier) => match.isType(node, 'keyframes-name')
    : (node: CssTree.Identifier) =>
        !ANIMATION_KEYWORDS.has(node.name.toLowerCase());
  walk(value, {
    enter(node: CssTree.CssNode) {
      // Arguments of var() and other functions are never animation names.
      if (node.type === 'Function') return walk.skip;
      if (node.type === 'Identifier' && node.loc && isName(node)) {
        collector.identifiers.push({
          name: ident.decode(node.name),
          kind: 'animation',
          range: rangeOf(node.loc),
        });
      }
    },
  });
}

function collectValueImport(atRule: AtRule, collector: Collector): void {
  const params = (atRule.raws.params?.raw ?? atRule.params).trim();
  const imported = /^.+?\s+from\s+(?:"([^"]*)"|'([^']*)')$/s.exec(params);
  if (imported) collector.valueImports.push(imported[1] ?? imported[2] ?? '');
}

function collectComposes(
  declaration: Declaration,
  className: string | null,
  collector: Collector,
): void {
  const range = rangeOfNode(declaration);
  const value = rawValue(declaration).replaceAll(/\/\*.*?\*\//gs, (comment) =>
    ' '.repeat(comment.length),
  );
  const [, composed = value, source] =
    /^(.+?)\s+from\s+(.+)$/s.exec(value) ?? [];
  const names = namesIn(composed, declaration);
  if (source === undefined) {
    collector.composes.push({
      className,
      names,
      from: { kind: 'local' },
      range,
    });
    return;
  }
  const specifier = source.trim();
  const from: ComposesSource =
    specifier === 'global'
      ? { kind: 'global' }
      : { kind: 'file', specifier: specifier.replace(/^(["'])(.*)\1$/s, '$2') };
  collector.composes.push({ className, names, from, range });
}

/** The class names in `text`, with which the value of the declaration starts. */
function namesIn(
  text: string,
  declaration: Declaration,
): ComposesDeclaration['names'] {
  const start = valueStart(declaration);
  const input = declaration.source?.input;
  if (!start || !input) return [];
  return [...text.matchAll(/[^\s,]+/g)].flatMap(({ 0: name, index }) => {
    const from = input.fromOffset(start.offset + index);
    const to = input.fromOffset(start.offset + index + name.length);
    if (!from || !to) return [];
    return {
      name: ident.decode(name),
      range: {
        start: { line: from.line, column: from.col },
        end: { line: to.line, column: to.col },
      },
    };
  });
}

/** postcss strips comments from `value`; the raw text keeps positions exact. */
function rawValue(declaration: Declaration): string {
  return declaration.raws.value?.raw ?? declaration.value;
}

export function isAtRule(node: Node): node is AtRule {
  return node.type === 'atrule';
}

function startOf(node: Node): SourcePosition {
  const start = node.source?.start;
  return start
    ? { line: start.line, column: start.column }
    : { line: 1, column: 1 };
}

/** Where an at-rule's params begin: after `@name` and the whitespace that follows it. */
export function paramsStart(atRule: AtRule): SourcePosition {
  const start = startOf(atRule);
  const afterName = atRule.raws.afterName ?? '';
  const lastBreak = afterName.lastIndexOf('\n');
  if (lastBreak === -1) {
    return {
      line: start.line,
      column: start.column + 1 + atRule.name.length + afterName.length,
    };
  }
  const breaks = afterName.split('\n').length - 1;
  return { line: start.line + breaks, column: afterName.length - lastBreak };
}

/**
 * Where a declaration's value begins: after the property, the colon and
 * anything between them. The offset indexes into the source.
 */
export function valueStart(
  declaration: Declaration,
): (SourcePosition & { offset: number }) | null {
  const start = declaration.source?.start;
  if (!start) return null;
  // postcss moves the `*` or `_` of a property hack out of `prop` and into
  // `raws.before`, while the declaration still starts on it.
  const hack = /[*_]$/.test(declaration.raws.before ?? '') ? 1 : 0;
  const offset =
    start.offset +
    hack +
    declaration.prop.length +
    (declaration.raws.between ?? '').length;
  const position = declaration.source?.input.fromOffset(offset);
  return position
    ? { line: position.line, column: position.col, offset }
    : null;
}

function rangeOfNode(node: Node): SourceRange {
  const start = startOf(node);
  const end = node.source?.end;
  // postcss ends a node on its last character; a range ends after it.
  return {
    start,
    end: end ? { line: end.line, column: end.column + 1 } : start,
  };
}

function rangeOf(loc: CssTree.CssLocation): SourceRange {
  return {
    start: { line: loc.start.line, column: loc.start.column },
    end: { line: loc.end.line, column: loc.end.column },
  };
}

function syntaxDiagnostic(
  file: string,
  error: unknown,
  fallback: SourcePosition,
): Diagnostic {
  const parseError = error as Partial<CssTree.SyntaxParseError>;
  return {
    file,
    line: parseError.line ?? fallback.line,
    column: parseError.column ?? fallback.column,
    rule: 'syntax',
    message: parseError.message ?? String(error),
  };
}
