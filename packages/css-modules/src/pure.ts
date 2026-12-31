import type * as CssTree from 'css-tree';
import type { AtRule, Container, Declaration, Node, Root, Rule } from 'postcss';

import { paramsStart, valueStart } from './css.ts';
import type { SourcePosition } from './css.ts';
import { find, parse } from './csstree.ts';
import type { Diagnostic } from './diagnostic.ts';
import type { RuleId } from './rules.ts';

/**
 * At-rules that define something for the whole document, which takes effect
 * only while the module holding them is loaded. What they hold are
 * descriptors, not properties of an element.
 */
export const GLOBAL_AT_RULES = new Set([
  'font-face',
  'property',
  'import',
  'counter-style',
  'page',
  'font-palette-values',
  'font-feature-values',
  'namespace',
  'view-transition',
  'color-profile',
]);

const ROOT_AT_CLASS = 'write @scope (&) in the rule of its root class';
const UNROOTED = `an @scope without a root selector is rooted at the parent of the stylesheet's <style> or <link>; ${ROOT_AT_CLASS}`;

/** Where a rule sits, as far as purity goes. */
type Context = {
  /** Nested in a style rule, which makes the rule pure and `&` a local subject. */
  nested: boolean;
  /** Inside an @scope rooted at a local class, where any element may be the subject. */
  scoped: boolean;
  /** Inside an @scope without a root selector, which is rooted outside the module. */
  unrooted: boolean;
  /**
   * Directly inside an @scope nested in a style rule, whose rules lightningcss
   * reads as nested ones: it puts `& ` before a selector without `&`.
   */
  nestedScope: boolean;
  /** Not inside a `:global { ... }` block. */
  local: boolean;
};

type Report = (node: Node, found: Diagnostic[]) => void;

type Checker = {
  file: string;
  report: Report;
};

/** A selector node and the text its offsets index into. */
type Located = {
  node: CssTree.CssNode;
  text: string;
};

/** What a selector holds, wherever in it. */
type Scan = {
  /** A local class or id, which is what bundlers in pure mode look for. */
  local: boolean;
  globals: Located[];
  ids: Located[];
};

/** A component of the subject compound and whether it is in local mode. */
type SubjectPart = {
  node: CssTree.CssNode;
  local: boolean;
};

/**
 * Check one CSS Module against the pure rules, handing the diagnostics of each
 * rule, at-rule and declaration to `report` with the node they belong to.
 */
export function checkPure(root: Root, file: string, report: Report): void {
  const checker: Checker = { file, report };
  walkContainer(
    root,
    {
      nested: false,
      scoped: false,
      unrooted: false,
      nestedScope: false,
      local: true,
    },
    checker,
  );
  root.walkDecls((declaration) => {
    if (declaration.important)
      report(declaration, checkImportant(declaration, file));
  });
}

function walkContainer(
  container: Container,
  context: Context,
  checker: Checker,
): void {
  container.each((node) => {
    if (node.type === 'rule') visitRule(node, context, checker);
    else if (node.type === 'atrule') visitAtRule(node, context, checker);
  });
}

function visitRule(rule: Rule, context: Context, checker: Checker): void {
  const start = rule.source?.start;
  // postcss strips comments from `selector`; the raw text keeps positions exact.
  const text = rule.raws.selector?.raw ?? rule.selector;
  const list = start ? parseSelectorList(text, start) : null;
  if (list)
    checker.report(rule, checkSelectorList(list, text, context, checker.file));
  const trimmed = text.trim();
  const local =
    trimmed === ':global' ? false : trimmed === ':local' ? true : context.local;
  walkContainer(
    rule,
    { ...context, nested: true, nestedScope: false, local },
    checker,
  );
}

function visitAtRule(atRule: AtRule, context: Context, checker: Checker): void {
  const name = atRule.name.toLowerCase();
  if (GLOBAL_AT_RULES.has(name)) {
    checker.report(atRule, checkGlobalAtRule(atRule, checker.file));
    return;
  }
  if (name === 'value') {
    checker.report(atRule, checkValue(atRule, checker.file));
    return;
  }
  if (name.endsWith('keyframes')) {
    // Keyframe selectors (`from`, `50%`) are not selectors in the CSS Modules sense.
    checker.report(atRule, checkKeyframesName(atRule, checker.file));
    return;
  }
  const inner =
    name === 'scope' ? visitScope(atRule, context, checker) : context;
  if (atRule.nodes) walkContainer(atRule, inner, checker);
}

/**
 * The root of an @scope is local when its selectors have a local subject.
 * Without a root selector, the root is the parent of the stylesheet's owner
 * node, also when the @scope is nested in a style rule or another @scope.
 */
function visitScope(
  atRule: AtRule,
  context: Context,
  checker: Checker,
): Context {
  const text = atRule.raws.params?.raw ?? atRule.params;
  const base = paramsStart(atRule);
  let prelude: CssTree.CssNode;
  try {
    prelude = parse(text, {
      context: 'atrulePrelude',
      atrule: 'scope',
      positions: true,
      line: base.line,
      column: base.column,
    });
  } catch {
    // analyzeCss reports the syntax error.
    return context;
  }
  const scope = find(
    prelude,
    (node) => node.type === 'Scope',
  ) as CssTree.Scope | null;
  const root = scope?.root?.type === 'SelectorList' ? scope.root : null;
  const limit = scope?.limit?.type === 'SelectorList' ? scope.limit : null;
  const unrooted = !scope?.root;
  const rooted =
    root !== null && hasLocalSubjects(root, context.local, context.nested);
  const scan: Scan = { local: false, globals: [], ids: [] };
  if (root) scanList(root, context.local, false, text, scan);
  const limitScan: Scan = { local: false, globals: [], ids: [] };
  if (limit) scanList(limit, context.local, false, text, limitScan);
  // The limit is matched inside the root, like the rules of the @scope.
  const inside =
    rooted && context.nested && limit ? globalsInside(limit) : new Set();
  checker.report(atRule, [
    ...[
      ...scan.globals,
      ...limitScan.globals.filter(({ node }) => !inside.has(node)),
    ].map((found) => globalDiagnostic(found, checker.file)),
    ...[...scan.ids, ...limitScan.ids].map((found) =>
      idDiagnostic(found, checker.file),
    ),
    ...(root && context.nested
      ? repeatedRoots(atRule, root, text, checker.file)
      : []),
  ]);
  return {
    ...context,
    scoped: !unrooted && (context.scoped || rooted),
    unrooted,
    nestedScope: context.nested,
  };
}

function checkSelectorList(
  list: CssTree.SelectorList,
  text: string,
  context: Context,
  file: string,
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const selector of list.children) {
    if (selector.type !== 'Selector') continue;
    // analyzeCss reports the syntax error.
    if (selector.children.last?.type === 'Combinator') continue;
    const scan: Scan = { local: false, globals: [], ids: [] };
    scanSelector(selector, context.local, false, text, scan);
    if (!context.nested && !scan.local) {
      // A :global is what makes the selector reach outside, and pure/global
      // reports it; saying that it has no local class would add nothing.
      if (scan.globals.length === 0) {
        // Scoped but not nested: a top-level @scope rooted at a local class.
        const hint = context.scoped
          ? `, and bundlers do not count the root of a top-level @scope; ${ROOT_AT_CLASS}`
          : context.unrooted
            ? `, and ${UNROOTED}`
            : '; every selector of a CSS Module needs one';
        diagnostics.push(
          diagnosticAt(
            { node: selector, text },
            file,
            'pure/selector',
            (written) => `${written} has no local class${hint}`,
          ),
        );
      }
    } else if (!context.scoped) {
      // Only a bare :global or :local after the last combinator leaves no
      // subject compound; pure/global reports the :global.
      const subject = subjectOf(selector, context.local);
      if (
        subject.length > 0 &&
        !isLocalCompound(subject, context.nested) &&
        !isReportedElsewhere(subject)
      ) {
        diagnostics.push(
          subjectDiagnostic(subject, text, context.unrooted, file),
        );
      }
    }
    if (
      context.nestedScope &&
      find(selector, isScopePseudoClass) &&
      !find(selector, isNesting)
    ) {
      diagnostics.push(scopeDiagnostic({ node: selector, text }, file));
    }
    // Bundlers count the root of an @scope nested in a rule, and what is
    // matched inside it may carry the classes of markup the module does not write.
    const inside =
      context.scoped && context.nested
        ? globalsInside(selector)
        : new Set<CssTree.CssNode>();
    diagnostics.push(
      ...scan.globals
        .filter(({ node }) => !inside.has(node))
        .map((found) => globalDiagnostic(found, file)),
      ...scan.ids.map((found) => idDiagnostic(found, file)),
    );
  }
  return diagnostics;
}

/**
 * Scan for local classes, :global and ids. `inGlobal` is set inside the
 * argument of `:global()`, which stays global whatever `:local` it holds:
 * bundlers emit it as written, and no key is generated for it.
 */
function scanList(
  list: CssTree.SelectorList,
  local: boolean,
  inGlobal: boolean,
  text: string,
  scan: Scan,
): void {
  for (const selector of list.children) {
    if (selector.type === 'Selector')
      scanSelector(selector, local, inGlobal, text, scan);
  }
}

function scanSelector(
  selector: CssTree.Selector,
  local: boolean,
  inGlobal: boolean,
  text: string,
  scan: Scan,
): void {
  // Bare `:global` / `:local` switch the mode for the rest of the selector.
  let mode = local;
  for (const node of selector.children) {
    if (node.type === 'ClassSelector') {
      scan.local ||= mode;
    } else if (node.type === 'IdSelector') {
      scan.local ||= mode;
      scan.ids.push({ node, text });
    } else if (node.type === 'PseudoClassSelector') {
      const name = node.name.toLowerCase();
      if (name !== 'global' && name !== 'local') {
        scanArguments(node.children, mode, inGlobal, text, scan);
        continue;
      }
      if (name === 'global') scan.globals.push({ node, text });
      const switched = name === 'local' && !inGlobal;
      if (node.children === null) {
        mode = switched;
        continue;
      }
      const argument = argumentOf(node);
      if (argument) {
        scanList(
          argument.list,
          switched,
          inGlobal || name === 'global',
          argument.text,
          scan,
        );
      }
    } else if (node.type === 'PseudoElementSelector') {
      // A view-transition class names a pseudo-element, not an element; bundlers
      // do not count it.
      if (node.name.toLowerCase().startsWith('view-transition-')) continue;
      scanArguments(node.children, mode, inGlobal, text, scan);
    }
  }
}

function scanArguments(
  children: CssTree.List<CssTree.CssNode> | null,
  local: boolean,
  inGlobal: boolean,
  text: string,
  scan: Scan,
): void {
  for (const child of children ?? []) {
    if (child.type === 'SelectorList')
      scanList(child, local, inGlobal, text, scan);
    else if (child.type === 'Selector')
      scanSelector(child, local, inGlobal, text, scan);
    else if (child.type === 'Nth' && child.selector) {
      scanList(child.selector, local, inGlobal, text, scan);
    }
  }
}

/** css-tree does not know `:global()` and `:local()`, so their argument is Raw. */
function argumentOf(
  node: CssTree.PseudoClassSelector,
): { list: CssTree.SelectorList; text: string } | null {
  const raw = node.children?.first;
  if (raw?.type !== 'Raw' || !raw.loc) return null;
  const list = parseSelectorList(raw.value, raw.loc.start);
  return list ? { list, text: raw.value } : null;
}

/** The compound after the last combinator: what an element must match to be styled. */
function subjectOf(selector: CssTree.Selector, local: boolean): SubjectPart[] {
  let mode = local;
  let parts: SubjectPart[] = [];
  for (const node of selector.children) {
    if (node.type === 'Combinator') {
      parts = [];
    } else if (
      node.type === 'PseudoClassSelector' &&
      node.children === null &&
      isScoping(node)
    ) {
      mode = node.name.toLowerCase() === 'local';
    } else {
      parts.push({ node, local: mode });
    }
  }
  return parts;
}

function isLocalCompound(parts: SubjectPart[], nested: boolean): boolean {
  return parts.some(({ node, local }) => {
    switch (node.type) {
      case 'ClassSelector':
        return local;
      case 'NestingSelector':
        // The rule it stands for is checked on its own.
        return nested;
      case 'PseudoClassSelector': {
        const name = node.name.toLowerCase();
        if (name === 'local') {
          const argument = argumentOf(node);
          return (
            argument !== null && hasLocalSubjects(argument.list, true, nested)
          );
        }
        // An element matches these only when it matches one of their selectors.
        const [argument] = node.children?.toArray() ?? [];
        if (
          (name === 'is' || name === 'where') &&
          argument?.type === 'SelectorList'
        ) {
          return hasLocalSubjects(argument, local, nested);
        }
        if (
          (name === 'nth-child' || name === 'nth-last-child') &&
          argument?.type === 'Nth'
        ) {
          return (
            argument.selector !== null &&
            hasLocalSubjects(argument.selector, local, nested)
          );
        }
        return false;
      }
      default:
        return false;
    }
  });
}

function hasLocalSubjects(
  list: CssTree.SelectorList,
  local: boolean,
  nested: boolean,
): boolean {
  for (const selector of list.children) {
    if (
      selector.type !== 'Selector' ||
      !isLocalCompound(subjectOf(selector, local), nested)
    ) {
      return false;
    }
  }
  return true;
}

/** A subject made global or written as an id is reported as pure/global or pure/id. */
function isReportedElsewhere(parts: SubjectPart[]): boolean {
  return parts.some(
    ({ node, local }) =>
      !local ||
      find(
        node,
        (child) =>
          child.type === 'IdSelector' ||
          (child.type === 'PseudoClassSelector' &&
            child.name.toLowerCase() === 'global'),
      ) !== null,
  );
}

/**
 * The `:global` of a selector matched inside an @scope that stay inside its
 * root: those after the last compound holding `&` or `:scope`, reached from it
 * by a descendant or child combinator, or anywhere when no compound holds
 * either, since the selector is then relative to the root. A `:global` in the
 * argument of another pseudo-class may hold a selector that reaches the
 * ancestors of the root, so it is not counted.
 */
function globalsInside(
  node: CssTree.Selector | CssTree.SelectorList,
): Set<CssTree.CssNode> {
  const inside = new Set<CssTree.CssNode>();
  if (node.type === 'SelectorList') {
    for (const selector of node.children) {
      if (selector.type !== 'Selector') continue;
      for (const found of globalsInside(selector)) inside.add(found);
    }
    return inside;
  }
  // css-tree lists the simple selectors of every compound one after another.
  const parts = node.children.toArray();
  const anchor = parts.findLastIndex(
    (part) => part.type !== 'Combinator' && find(part, isAnchor) !== null,
  );
  // A :global in the compound of `&` or `:scope` is on the root itself.
  const start =
    anchor === -1
      ? 0
      : parts.findIndex(
          (part, index) => index > anchor && part.type === 'Combinator',
        );
  if (start === -1) return inside;
  const step = parts[start];
  if (step?.type === 'Combinator' && (step.name === '+' || step.name === '~'))
    return inside;
  for (const part of parts.slice(start)) {
    if (
      part.type === 'PseudoClassSelector' &&
      part.name.toLowerCase() === 'global'
    ) {
      const argument = argumentOf(part);
      if (!argument || find(argument.list, isAnchor) === null) inside.add(part);
    }
  }
  return inside;
}

/**
 * A root selector of an @scope nested in a rule is relative to that rule, so
 * one that repeats the rule's selector roots the @scope at a copy of it
 * nested inside it, not at the element the rule styles.
 */
function repeatedRoots(
  atRule: AtRule,
  root: CssTree.SelectorList,
  text: string,
  file: string,
): Diagnostic[] {
  let parent: Node | Container | undefined = atRule.parent ?? undefined;
  while (parent && parent.type !== 'rule') parent = parent.parent ?? undefined;
  if (parent?.type !== 'rule') return [];
  const own = new Set((parent as Rule).selectors.map(normalize));
  const diagnostics: Diagnostic[] = [];
  for (const selector of root.children) {
    if (selector.type !== 'Selector' || !selector.loc) continue;
    if (
      !own.has(
        normalize(
          text.slice(selector.loc.start.offset, selector.loc.end.offset),
        ),
      )
    )
      continue;
    diagnostics.push(
      diagnosticAt(
        { node: selector, text },
        file,
        'pure/scope',
        (written) =>
          `the root of an @scope nested in ${written} is relative to it, so this one is a ${written} inside ${written}; write @scope (&)`,
      ),
    );
  }
  return diagnostics;
}

function normalize(selector: string): string {
  return selector.trim().replaceAll(/\s+/g, ' ');
}

function isAnchor(node: CssTree.CssNode): boolean {
  return isNesting(node) || isScopePseudoClass(node);
}

function isScopePseudoClass(node: CssTree.CssNode): boolean {
  return (
    node.type === 'PseudoClassSelector' && node.name.toLowerCase() === 'scope'
  );
}

function isNesting(node: CssTree.CssNode): boolean {
  return node.type === 'NestingSelector';
}

function isScoping(node: CssTree.PseudoClassSelector): boolean {
  const name = node.name.toLowerCase();
  return name === 'global' || name === 'local';
}

function subjectDiagnostic(
  parts: SubjectPart[],
  text: string,
  unrooted: boolean,
  file: string,
): Diagnostic {
  const first = parts.at(0)?.node.loc;
  const last = parts.at(-1)?.node.loc;
  const written =
    first && last ? text.slice(first.start.offset, last.end.offset) : '';
  return {
    file,
    line: first?.start.line ?? 1,
    column: first?.start.column ?? 1,
    endLine: last?.end.line,
    endColumn: last?.end.column,
    rule: 'pure/subject',
    message: unrooted
      ? `${written} is not a local class, and ${UNROOTED}`
      : `${written} is not a local class; give the element a class of its own, or style markup the component does not write inside @scope (&)`,
  };
}

function globalDiagnostic(found: Located, file: string): Diagnostic {
  return diagnosticAt(
    found,
    file,
    'pure/global',
    (written) =>
      `${written} reaches outside this module; a mode overrides tokens in the global CSS, and markup the component does not write is styled inside @scope (&)`,
  );
}

function scopeDiagnostic(found: Located, file: string): Diagnostic {
  return diagnosticAt(
    found,
    file,
    'pure/scope',
    (written) =>
      `lightningcss (Turbopack) rewrites ${written} to & ${written} in an @scope nested in a rule, which matches nothing; write ${written.replaceAll(/:scope\b/gi, '&')}`,
  );
}

function idDiagnostic(found: Located, file: string): Diagnostic {
  return diagnosticAt(
    found,
    file,
    'pure/id',
    (written) =>
      `${written} is an id; its specificity defeats overrides from outside the component, so use a class`,
  );
}

function diagnosticAt(
  { node, text }: Located,
  file: string,
  rule: RuleId,
  message: (written: string) => string,
): Diagnostic {
  const { loc } = node;
  const written = loc
    ? text.slice(loc.start.offset, loc.end.offset).replaceAll(/\s+/g, ' ')
    : '';
  return {
    file,
    line: loc?.start.line ?? 1,
    column: loc?.start.column ?? 1,
    endLine: loc?.end.line,
    endColumn: loc?.end.column,
    rule,
    message: message(written),
  };
}

function checkGlobalAtRule(atRule: AtRule, file: string): Diagnostic[] {
  const start = atRule.source?.start;
  if (!start) return [];
  return [
    {
      file,
      line: start.line,
      column: start.column,
      endLine: start.line,
      endColumn: start.column + 1 + atRule.name.length,
      rule: 'pure/at-rule',
      message: `@${atRule.name} is global and takes effect only while this module is loaded; move it to the global CSS`,
    },
  ];
}

function checkValue(atRule: AtRule, file: string): Diagnostic[] {
  const start = atRule.source?.start;
  if (!start) return [];
  return [
    {
      file,
      line: start.line,
      column: start.column,
      endLine: start.line,
      endColumn: start.column + 1 + atRule.name.length,
      rule: 'pure/value',
      message:
        '@value is not CSS: lightningcss (Turbopack) ignores it, and its names bypass the token checks; use a custom property',
    },
  ];
}

function checkKeyframesName(atRule: AtRule, file: string): Diagnostic[] {
  const name = atRule.params;
  if (!name.toLowerCase().startsWith(':global')) return [];
  const start = paramsStart(atRule);
  return [
    {
      file,
      line: start.line,
      column: start.column,
      endLine: start.line,
      endColumn: start.column + name.length,
      rule: 'pure/global',
      message: `${name} reaches outside this module; shared keyframes belong in the global CSS`,
    },
  ];
}

function checkImportant(declaration: Declaration, file: string): Diagnostic[] {
  const start = valueStart(declaration);
  // postcss strips comments from `value`; the raw text keeps positions exact.
  const value = declaration.raws.value?.raw ?? declaration.value;
  // postcss keeps the flag, with the whitespace and comments around it, apart
  // from the value; it stores the text only when it is not ` !important`.
  const flag = /!\s*important/i.exec(
    declaration.raws.important ?? ' !important',
  );
  const input = declaration.source?.input;
  if (!start || !flag || !input) return [];
  const offset = start.offset + value.length + flag.index;
  const first = input.fromOffset(offset);
  const end = input.fromOffset(offset + flag[0].length);
  if (!first || !end) return [];
  return [
    {
      file,
      line: first.line,
      column: first.col,
      endLine: end.line,
      endColumn: end.col,
      rule: 'pure/important',
      message:
        '!important defeats overrides from outside the component and the order of @layer',
    },
  ];
}

function parseSelectorList(
  text: string,
  base: SourcePosition,
): CssTree.SelectorList | null {
  try {
    const node = parse(text, {
      context: 'selectorList',
      positions: true,
      line: base.line,
      column: base.column,
    });
    return node.type === 'SelectorList' ? node : null;
  } catch {
    // analyzeCss reports the syntax error.
    return null;
  }
}
