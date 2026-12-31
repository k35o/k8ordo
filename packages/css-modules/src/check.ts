import { existsSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';

import type * as CssTree from 'css-tree';
import type { AtRule, Declaration, Node, Root } from 'postcss';

import { checkBaseline, loadBaseline } from './baseline.ts';
import type { Baseline } from './baseline.ts';
import {
  breakpointsOf,
  checkBreakpointToken,
  checkMediaQuery,
} from './breakpoint.ts';
import type { Breakpoint } from './breakpoint.ts';
import { isAtRule, paramsStart, valueStart } from './css.ts';
import type { CssModuleAnalysis, SourcePosition } from './css.ts';
import { find, lexer, parse, property, walk } from './csstree.ts';
import { sortDiagnostics } from './diagnostic.ts';
import type { Diagnostic } from './diagnostic.ts';
import { readDisableComments } from './disable.ts';
import type { Keep } from './disable.ts';
import { declaresToken, isForeign, loadGlobalCss } from './global.ts';
import type { GlobalCss, GlobalCssFile, Token } from './global.ts';
import { findCssModules, loadCssModules } from './modules.ts';
import { isInside } from './paths.ts';
import { checkPure, GLOBAL_AT_RULES } from './pure.ts';
import type { RuleId } from './rules.ts';
import { SetupError } from './setup-error.ts';
import { findStylesheets } from './stylesheets.ts';
import { categoryOf, tokenCategories } from './tokens.ts';
import type {
  TokenCategory,
  TokenCategoryDefinition,
  ValuePart,
} from './tokens.ts';
import {
  findProjects,
  loadTypeScript,
  readSources,
  realPath,
} from './typescript.ts';
import type { Project, Source, TypeScript } from './typescript.ts';
import { analyzeUsage } from './usage.ts';
import type { UsageProblem } from './usage.ts';

export const CSS_WIDE_KEYWORDS = new Set([
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer',
]);

const MATH_FUNCTIONS = new Set([
  'calc',
  'min',
  'max',
  'clamp',
  'round',
  'mod',
  'rem',
  'abs',
  'sign',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'atan2',
  'pow',
  'sqrt',
  'hypot',
  'log',
  'exp',
]);

/** Functions that spell a color out of channel values. */
const CHANNEL_FUNCTIONS = new Set([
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
  'device-cmyk',
]);

/** Functions that build a color out of other colors. */
const COMPOSING_FUNCTIONS = new Set([
  'color-mix',
  'light-dark',
  'contrast-color',
]);

const GRADIENT_FUNCTIONS = new Set([
  'linear-gradient',
  'radial-gradient',
  'conic-gradient',
  'repeating-linear-gradient',
  'repeating-radial-gradient',
  'repeating-conic-gradient',
]);

const TIME_UNITS = new Set(['s', 'ms']);

/** Keywords and functions that spell an easing out. */
const EASING_KEYWORDS = new Set([
  'linear',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'step-start',
  'step-end',
]);
const EASING_FUNCTIONS = new Set(['linear', 'cubic-bezier', 'steps']);

const FONT_SIZE_KEYWORDS = new Set([
  'xx-small',
  'x-small',
  'small',
  'medium',
  'large',
  'x-large',
  'xx-large',
  'xxx-large',
  'smaller',
  'larger',
  'math',
]);

const FONT_WEIGHT_KEYWORDS = new Set(['bold', 'bolder', 'lighter']);

/** Parts that take the whole value, leaving nothing to a category that takes a part of it. */
const WHOLE_VALUE_PARTS = new Set<ValuePart>(['value', 'colors', 'items']);

type PropertyPart = {
  category: TokenCategory;
  part: ValuePart;
};

const PARTS_BY_PROPERTY = new Map<string, PropertyPart[]>();
for (const [category, definition] of Object.entries(tokenCategories)) {
  for (const [name, part] of Object.entries<ValuePart>(definition.properties)) {
    const parts = PARTS_BY_PROPERTY.get(name) ?? [];
    parts.push({ category: category as TokenCategory, part });
    PARTS_BY_PROPERTY.set(name, parts);
  }
}

/** One category the global CSS declares tokens for. */
type Restriction = {
  category: TokenCategory;
  keywords: Set<string>;
  percentages: boolean;
  /** What to write instead, for messages. */
  hint: string;
};

/** A stylesheet under check and what the global CSS declares. */
type Context = {
  file: string;
  tokens: Map<string, Token>;
  /** Every value the global CSS gives each custom property. */
  values: Map<string, string[]>;
  restrictions: Map<TokenCategory, Restriction>;
  breakpoints: Breakpoint[];
  /** The stylesheet when it belongs to the global CSS, which declares tokens and may use any. */
  global: GlobalCssFile | null;
  baseline: Baseline;
};

/** A value under check for one category. */
type Scope = {
  context: Context;
  /** The value as written; node offsets index into it. */
  text: string;
  restriction: Restriction;
  diagnostics: Diagnostic[];
};

/**
 * How a var() among color components is read: each one is a color, a layer of
 * a shorthand or a color stop of a gradient has room for one color and a var()
 * may be it, or none is known to be a color.
 */
type VarReading = 'colors' | 'shorthand-color' | 'stop-color' | 'unknown';

/** Numbers are factors inside arithmetic on a token, and raw values anywhere else. */
type Arithmetic = 'none' | 'raw' | 'token';

export type CheckedProject = {
  root: string;
  /** The problems found, sorted. */
  diagnostics: Diagnostic[];
  /** How many CSS Modules were checked. */
  modules: number;
  /** How many of the project's own stylesheets of the global CSS were checked. */
  stylesheets: number;
  /** The token categories the global CSS declares, which are restricted. */
  tokens: TokenCategory[];
};

export async function check(paths: string[]): Promise<CheckedProject[]> {
  const targets = paths.map((given) => {
    if (!existsSync(given)) throw new SetupError(`${given} does not exist`);
    return realpathSync(given);
  });
  const baseline = await loadBaseline();
  const ts = await loadTypeScript();
  const api = new ts.API({ cwd: process.cwd(), runExternalCode: true });
  try {
    const projects = await findProjects(
      api,
      targets.map((target) =>
        statSync(target).isDirectory() ? target : path.dirname(target),
      ),
    );
    if (projects.length === 0) {
      throw new SetupError(
        `no tsconfig.json in or around ${paths.join(', ')} lists @k8ordo/css-modules; add { "package": "@k8ordo/css-modules" } to its contentMappers`,
      );
    }
    const isTarget = (file: string) =>
      targets.some((target) => isInside(target, file));
    const checked: CheckedProject[] = [];
    let readsTarget = false;
    for (const project of projects) {
      const sources = readSources(api, project);
      readsTarget ||= sources.some(({ file }) =>
        isTarget(realPath(file.fileName)),
      );
      checked.push(
        await checkProject({ ts, project, sources, baseline, isTarget }),
      );
    }
    if (
      !readsTarget &&
      checked.every(({ modules, stylesheets }) => modules + stylesheets === 0)
    ) {
      throw new SetupError(
        `nothing to check in ${paths.join(', ')}: no project has a CSS Module, a stylesheet or a source file there`,
      );
    }
    return checked;
  } finally {
    api.close();
  }
}

async function checkProject({
  ts,
  project,
  sources,
  baseline,
  isTarget,
}: {
  ts: TypeScript;
  project: Project;
  sources: Source[];
  baseline: Baseline;
  isTarget: (file: string) => boolean;
}): Promise<CheckedProject> {
  const { root } = project;
  const files = await findCssModules(root);
  const { modules, diagnostics } = await loadCssModules(files);
  const globalCss = await loadGlobalCss(
    findStylesheets(ts, project, sources),
    root,
  );
  const usage = analyzeUsage(ts, sources, modules);
  const found = [
    ...diagnostics,
    ...modules.flatMap((analysis) =>
      checkCss(
        analysis,
        globalCss,
        baseline,
        usage.filter(({ module }) => module === analysis.file),
      ),
    ),
    ...checkGlobalCss(globalCss, baseline),
  ];
  const declared = new Set(
    [...globalCss.tokens.values()].map(({ category }) => category),
  );
  return {
    root,
    diagnostics: sortDiagnostics(found.filter(({ file }) => isTarget(file))),
    modules: files.filter((file) => isTarget(file)).length,
    stylesheets: globalCss.files.filter(
      (stylesheet) => stylesheet.checked && isTarget(stylesheet.file),
    ).length,
    tokens: (Object.keys(tokenCategories) as TokenCategory[]).filter(
      (category) => declared.has(category),
    ),
  };
}

/**
 * Check a CSS Modules file against the pure rules and the tokens the global CSS
 * declares.
 *
 * The pure rules always apply: every selector holds a local class, and so does
 * its subject outside an @scope rooted at one; `:global`, ids, `!important`,
 * global-only at-rules and `@value` are reported. Each category the global CSS declares a
 * token for is restricted: in its properties only its tokens, its keywords and
 * arithmetic on its tokens pass. Anywhere in the file a token name the global
 * CSS does not declare is reported, and so is a name it declares without a
 * category prefix, which is internal to it. A module cannot declare either kind
 * of name. `composes` outside a top-level rule of a single local class is
 * reported, which lightningcss rejects, and so is every feature of limited
 * availability. The usage problems found about the module are passed in, so that
 * its disable comments apply to them as well. Pure: reads nothing but its
 * arguments.
 */
export function checkCss(
  analysis: CssModuleAnalysis,
  globalCss: GlobalCss,
  baseline: Baseline,
  usage: UsageProblem[] = [],
): Diagnostic[] {
  const disabled = readDisableComments(analysis.root, analysis.file);
  const { keep } = disabled;
  const context = contextOf(analysis.file, globalCss, null, baseline);
  const diagnostics = sortDiagnostics([
    ...checkRoot(analysis.root, context, keep),
    ...usage.flatMap(({ node, diagnostic }) => keep(node, [diagnostic])),
    // Only now can a comment be told to silence nothing.
    ...disabled.problems(),
  ]);
  const invalid = analysis.composes.filter(
    ({ className }) => className === null,
  );
  return sortDiagnostics([
    ...diagnostics,
    ...invalid.map(({ range }): Diagnostic => ({
      file: analysis.file,
      line: range.start.line,
      column: range.start.column,
      endLine: range.end.line,
      endColumn: range.end.column,
      rule: 'invalid-composes',
      message:
        'composes is only allowed in a top-level rule whose selector is a single local class',
    })),
  ]);
}

/**
 * Check the project's own stylesheets of the global CSS: their declarations
 * are held to the tokens and to Baseline like a module's; a mode may only
 * override a token. A package's stylesheets are left to the package.
 * Pure.
 */
export function checkGlobalCss(
  globalCss: GlobalCss,
  baseline: Baseline,
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const file of globalCss.files) {
    if (!file.checked) continue;
    const disabled = readDisableComments(file.root, file.file);
    const context = contextOf(file.file, globalCss, file, baseline);
    diagnostics.push(
      ...checkRoot(file.root, context, disabled.keep),
      ...disabled.problems(),
    );
  }
  return sortDiagnostics(diagnostics);
}

function contextOf(
  file: string,
  globalCss: GlobalCss,
  global: GlobalCssFile | null,
  baseline: Baseline,
): Context {
  const restrictions = new Map<TokenCategory, Restriction>();
  for (const { category } of globalCss.tokens.values()) {
    if (!category || restrictions.has(category)) continue;
    const definition: TokenCategoryDefinition = tokenCategories[category];
    restrictions.set(category, {
      category,
      keywords: new Set(definition.keywords),
      percentages: definition.percentages ?? false,
      hint: hintFor(category, globalCss.tokens),
    });
  }
  const breakpoints = breakpointsOf(globalCss.tokens);
  return {
    file,
    tokens: globalCss.tokens,
    values: globalCss.values,
    restrictions,
    breakpoints,
    global,
    baseline,
  };
}

/** What to write instead of a raw value: the kinds of token the global CSS declares for the category. */
function hintFor(category: TokenCategory, tokens: Map<string, Token>): string {
  const names = [...tokens.values()].filter(
    (token) => token.category === category,
  );
  const hints = [];
  if (names.some(({ name }) => name !== `--${category}`))
    hints.push(`a --${category}-* token`);
  if (names.some(({ name }) => name === `--${category}`)) {
    hints.push(`var(--${category}), alone or multiplied in calc()`);
  }
  return `use ${hints.join(', or ')}`;
}

function checkRoot(root: Root, context: Context, disabled: Keep): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const keep = (node: Node, found: Diagnostic[]) => {
    // The global CSS skips another tool's at-rules, such as Tailwind's @theme.
    if (context.global && isForeign(node)) return;
    diagnostics.push(...disabled(node, found));
  };
  // The global CSS styles the page; only a module is held to the pure rules.
  if (!context.global) checkPure(root, context.file, keep);
  checkBaseline(root, context.file, context.baseline, keep);
  if (context.tokens.size > 0 || context.global) {
    root.walkDecls((declaration) =>
      keep(declaration, checkDeclaration(declaration, context)),
    );
  }
  // In a module pure/at-rule reports every @property, whatever its name.
  if (context.global) {
    root.walkAtRules(/^property$/i, (atRule) => {
      keep(
        atRule,
        checkDeclaredName(atRule.params, paramsStart(atRule), atRule, context),
      );
    });
  }
  if (context.restrictions.has('breakpoint')) {
    root.walkAtRules(/^media$/i, (atRule) => {
      keep(atRule, checkMediaQuery(atRule, context.breakpoints, context.file));
    });
  }
  const own = new Set<string>();
  root.walkDecls((declaration) => {
    if (declaration.prop.startsWith('--')) own.add(declaration.prop);
  });
  root.walkAtRules(/^container$/i, (atRule) => {
    keep(atRule, checkContainerQuery(atRule, context, own));
  });
  if (context.global) {
    for (const token of context.tokens.values()) {
      if (token.file === context.file)
        keep(token.node, checkBreakpointToken(token));
    }
  }
  return sortDiagnostics(diagnostics);
}

function checkDeclaration(
  declaration: Declaration,
  context: Context,
): Diagnostic[] {
  if (isDescriptor(declaration)) return [];
  const diagnostics: Diagnostic[] = [];
  const { name, basename, custom } = property(declaration.prop);
  const start = declaration.source?.start;
  if (custom && start) {
    diagnostics.push(
      ...checkDeclaredName(declaration.prop, start, declaration, context),
    );
  }

  const position = valueStart(declaration);
  if (!position) return diagnostics;
  // postcss strips comments from `value`; the raw text keeps positions exact.
  const text = declaration.raws.value?.raw ?? declaration.value;
  // A value css-tree cannot parse (if(), attr() with a type) cannot be judged.
  const nodes = parseComponents(text, {
    offset: 0,
    line: position.line,
    column: position.column,
  });
  if (!nodes) return diagnostics;
  checkReferences(nodes, context, diagnostics);
  if (custom) return diagnostics;

  const parts = (
    PARTS_BY_PROPERTY.get(name) ??
    PARTS_BY_PROPERTY.get(basename) ??
    []
  ).filter(({ category }) => context.restrictions.has(category));
  const whole = parts.filter(({ part }) => WHOLE_VALUE_PARTS.has(part));
  for (const { category, part } of whole.length > 0 ? whole : parts) {
    const restriction = context.restrictions.get(category);
    if (restriction)
      checkPart(part, nodes, { context, text, restriction, diagnostics });
  }
  return diagnostics;
}

/** In an at-rule such as @font-face or a margin box of @page, at any depth. */
function isDescriptor(declaration: Declaration): boolean {
  for (
    let node: Node | undefined = declaration.parent;
    node;
    node = node.parent
  ) {
    if (isAtRule(node) && GLOBAL_AT_RULES.has(node.name.toLowerCase())) {
      return true;
    }
  }
  return false;
}

/**
 * The value of a custom property is free, but its name is not. A module that
 * declared a token name could feed any raw value through it, and one that
 * declared an internal name would change the design system from inside. In
 * the global CSS, a mode may only override a name declared at `:root`.
 */
function checkDeclaredName(
  name: string,
  start: SourcePosition,
  node: Declaration | AtRule,
  context: Context,
): Diagnostic[] {
  const refuse = (message: string): Diagnostic[] => [
    {
      file: context.file,
      line: start.line,
      column: start.column,
      endLine: start.line,
      endColumn: start.column + name.length,
      rule: 'tokens/declaration',
      message,
    },
  ];
  if (context.global) {
    if (
      context.tokens.has(name) ||
      declaresToken(node, context.global.conditional)
    )
      return [];
    return refuse(
      `${name} is not declared at :root; a mode can only override a token, so declare the token in a :root rule`,
    );
  }
  const category = categoryOf(name);
  if (category && context.restrictions.has(category)) {
    return refuse(
      `${name} is ${aToken(category)} name and cannot be declared here; rename the custom property`,
    );
  }
  if (!category && context.tokens.has(name)) {
    return refuse(
      `${name} is internal to the global CSS and cannot be declared here; rename the custom property`,
    );
  }
  return [];
}

/**
 * Report each var() of a token name the global CSS does not declare, which is
 * most likely a typo, and, outside the global CSS, of an internal name.
 */
function checkReferences(
  nodes: CssTree.CssNode[],
  context: Context,
  diagnostics: Diagnostic[],
): void {
  for (const node of nodes) {
    walk(node, (child: CssTree.CssNode) => {
      if (child.type !== 'Function' || child.name.toLowerCase() !== 'var')
        return;
      const reference = child.children.first;
      if (reference?.type === 'Identifier') {
        const { name } = reference;
        const category = categoryOf(name);
        if (
          category &&
          context.restrictions.has(category) &&
          !context.tokens.has(name)
        ) {
          const suggestion = closestToken(name, category, context.tokens);
          const message = `${name} is not defined in the global CSS${suggestion ? `; did you mean ${suggestion}?` : ''}`;
          diagnostics.push(
            ...diagnosticAt(
              context.file,
              child,
              child,
              'tokens/unknown',
              message,
            ),
          );
        } else if (!category && !context.global && context.tokens.has(name)) {
          const message = `${name} is internal to the global CSS; use a token with a category prefix`;
          diagnostics.push(
            ...diagnosticAt(
              context.file,
              child,
              child,
              'tokens/internal',
              message,
            ),
          );
        }
      }
      checkReferences(fallbackOf(child), context, diagnostics);
    });
  }
}

/** The declared token of the category nearest to a misspelt name, within two edits. */
function closestToken(
  name: string,
  category: TokenCategory,
  tokens: Map<string, Token>,
): string | null {
  const names = [...tokens.values()].filter(
    (token) => token.category === category,
  );
  return closestName(
    name,
    names.map((token) => token.name),
  );
}

/** The name nearest to a misspelt one, within two edits. */
function closestName(name: string, names: Iterable<string>): string | null {
  let closest: string | null = null;
  let best = 3;
  for (const candidate of names) {
    const distance = editDistance(name, candidate);
    if (distance < best) {
      best = distance;
      closest = candidate;
    }
  }
  return closest;
}

/** A custom property a style query reads, and the value it compares with, if any. */
type StyleQuery = {
  name: string;
  /** Offset of the name in the prelude. */
  offset: number;
  value: { text: string; offset: number } | null;
};

/**
 * Report what a style query of `@container` reads that the CSS does not set.
 * A style query may read an internal name: a module follows a mode the global
 * CSS sets that way. Reported are a token name the global CSS does not
 * declare, as in a var(); a name without a category that neither the global
 * CSS nor the stylesheet declares, when it is within two edits of one that
 * is, since the markup may set any other in a style attribute; and a keyword
 * that the global CSS never gives the name it compares, when it gives it only
 * keywords.
 */
function checkContainerQuery(
  atRule: AtRule,
  context: Context,
  own: Set<string>,
): Diagnostic[] {
  // postcss strips comments from `params`; the raw text keeps positions exact.
  const text = atRule.raws.params?.raw ?? atRule.params;
  const start = paramsStart(atRule);
  let prelude: CssTree.CssNode;
  try {
    prelude = parse(text, {
      context: 'atrulePrelude',
      atrule: 'container',
      positions: true,
    });
  } catch {
    return [];
  }
  const diagnostics: Diagnostic[] = [];
  const reportAt = (offset: number, length: number, message: string) => {
    const first = positionIn(text, start, offset);
    const last = positionIn(text, start, offset + length);
    diagnostics.push({
      file: context.file,
      line: first.line,
      column: first.column,
      endLine: last.line,
      endColumn: last.column,
      rule: 'tokens/unknown',
      message,
    });
  };
  walk(prelude, (node: CssTree.CssNode) => {
    if (
      node.type !== 'FeatureFunction' ||
      node.feature.toLowerCase() !== 'style'
    )
      return;
    for (const { name, offset, value } of styleQueriesOf(node)) {
      const problem = unknownName(name, context, own);
      if (problem) {
        reportAt(offset, name.length, problem);
        continue;
      }
      const given = context.values.get(name) ?? [];
      if (
        value &&
        context.tokens.has(name) &&
        isKeywordText(value.text) &&
        given.length > 0 &&
        given.every(isKeywordText) &&
        !given.includes(value.text)
      ) {
        const values = [...new Set(given)].join(', ');
        reportAt(
          value.offset,
          value.text.length,
          `${value.text} is not a value the global CSS gives ${name}; it gives ${values}`,
        );
      }
    }
  });
  return diagnostics;
}

/**
 * The custom properties a style query reads. css-tree reads `style(--a: b)`
 * as a declaration and leaves the rest as raw text: a name alone, conditions
 * joined with `and` / `or`, and ranges. Only the first form is compared.
 */
function styleQueriesOf(node: CssTree.FeatureFunction): StyleQuery[] {
  // css-tree's types leave out the Raw it gives for everything but a declaration.
  const value = node.value as CssTree.FeatureFunction['value'] | CssTree.Raw;
  if (value.type === 'Declaration') {
    if (!value.loc || !value.property.startsWith('--')) return [];
    const { offset } = value.loc.start;
    const raw = value.value.type === 'Raw' ? value.value : null;
    const text = raw?.value.trim() ?? '';
    const compared =
      raw?.loc && text !== ''
        ? { text, offset: raw.loc.start.offset + raw.value.indexOf(text) }
        : null;
    return [{ name: value.property, offset, value: compared }];
  }
  if (value.type !== 'Raw' || !value.loc) return [];
  const queries: StyleQuery[] = [];
  // A name opens the condition or follows its `(`, unlike one in a var().
  for (const match of value.value.matchAll(
    /(?:^|(?<![\w-])\()\s*(--[\w-]+)/g,
  )) {
    const [opening, name = ''] = match;
    const offset =
      value.loc.start.offset + match.index + opening.length - name.length;
    queries.push({ name, offset, value: null });
  }
  return queries;
}

/** Why a name a style query reads is unknown, or null. */
function unknownName(
  name: string,
  context: Context,
  own: Set<string>,
): string | null {
  const category = categoryOf(name);
  if (category) {
    if (!context.restrictions.has(category) || context.tokens.has(name))
      return null;
    const suggestion = closestToken(name, category, context.tokens);
    return `${name} is not defined in the global CSS${suggestion ? `; did you mean ${suggestion}?` : ''}`;
  }
  if (context.tokens.has(name) || own.has(name)) return null;
  const internal = [...context.tokens.values()].filter(
    (token) => token.category === null,
  );
  const suggestion = closestName(name, [
    ...internal.map((token) => token.name),
    ...own,
  ]);
  return suggestion
    ? `${name} is declared neither in the global CSS nor in this stylesheet; did you mean ${suggestion}?`
    : null;
}

/** A value that is one identifier, such as a mode a custom property names. */
function isKeywordText(text: string): boolean {
  return /^-?[a-z_][\w-]*$/i.test(text);
}

/** The position of an offset in a prelude that starts at `start`. */
function positionIn(
  text: string,
  start: SourcePosition,
  offset: number,
): SourcePosition {
  const before = text.slice(0, offset);
  const lastBreak = before.lastIndexOf('\n');
  if (lastBreak === -1)
    return { line: start.line, column: start.column + offset };
  return {
    line: start.line + before.split('\n').length - 1,
    column: offset - lastBreak,
  };
}

/** Optimal string alignment distance: a swap of two neighbours counts as one edit. */
function editDistance(a: string, b: string): number {
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  const at = (row: number[], j: number): number => row[j] ?? Infinity;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const swapped = a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      row.push(
        Math.min(
          at(previous, j) + 1,
          at(row, j - 1) + 1,
          at(previous, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1),
          swapped ? at(beforePrevious, j - 2) + 1 : Infinity,
        ),
      );
    }
    beforePrevious = previous;
    previous = row;
  }
  return at(previous, b.length);
}

function checkPart(
  part: ValuePart,
  nodes: CssTree.CssNode[],
  scope: Scope,
): void {
  switch (part) {
    case 'value':
      for (const node of nodes) checkQuantity(node, scope, 'none');
      break;
    case 'colors':
      checkColors(nodes, scope, 'colors');
      break;
    case 'layer-color':
      for (const layer of layersOf(nodes))
        checkColors(layer, scope, 'shorthand-color');
      break;
    case 'shadow-color':
      for (const layer of layersOf(nodes)) {
        if (!loneVar(layer)) checkColors(layer, scope, 'shorthand-color');
      }
      break;
    case 'gradient-colors':
      checkColors(nodes, scope, 'unknown');
      break;
    case 'items':
      checkItems(nodes, scope);
      break;
    case 'font':
      checkFont(nodes, scope);
      break;
    case 'transition':
      checkTransition(nodes, scope);
      break;
  }
}

function checkQuantity(
  node: CssTree.CssNode,
  scope: Scope,
  arithmetic: Arithmetic,
): void {
  const { restriction } = scope;
  switch (node.type) {
    case 'Identifier':
      // Inside arithmetic an identifier is a constant or a rounding strategy.
      if (arithmetic === 'none' && !isKeyword(node, restriction))
        reportRaw(scope, node);
      break;
    case 'Number':
      if (arithmetic !== 'token' && !isZero(node)) reportRaw(scope, node);
      break;
    case 'Dimension':
      if (!isZero(node)) reportRaw(scope, node);
      break;
    case 'Percentage':
      if (!restriction.percentages && !isZero(node)) reportRaw(scope, node);
      break;
    case 'Parentheses':
      for (const child of node.children) {
        checkQuantity(child, scope, arithmetic);
      }
      break;
    case 'Function': {
      const name = node.name.toLowerCase();
      if (name === 'var') {
        checkToken(node, scope);
        for (const child of fallbackOf(node))
          checkQuantity(child, scope, 'none');
      } else if (name === 'env') {
        // env(name, fallback): only the fallback can hold a raw value.
        const [, ...fallback] = layersOf(node.children.toArray());
        for (const child of fallback.flat())
          checkQuantity(child, scope, 'none');
      } else if (MATH_FUNCTIONS.has(name)) {
        const inner =
          arithmetic === 'token' || find(node, isReference) ? 'token' : 'raw';
        for (const child of node.children) checkQuantity(child, scope, inner);
      }
      break;
    }
    default:
      break;
  }
}

function checkColors(
  nodes: CssTree.CssNode[],
  scope: Scope,
  vars: VarReading,
): void {
  const oneColor = vars === 'shorthand-color' || vars === 'stop-color';
  let hasColor = false;
  const undecided: CssTree.FunctionNode[] = [];
  for (const node of nodes) {
    if (
      node.type === 'Hash' ||
      (node.type === 'Identifier' && isRawColorName(node, scope))
    ) {
      reportRaw(scope, node);
      hasColor = true;
    } else if (node.type === 'Identifier') {
      hasColor ||= scope.restriction.keywords.has(node.name.toLowerCase());
    } else if (node.type === 'Function') {
      const name = node.name.toLowerCase();
      if (name === 'var') {
        if (vars === 'colors' || (oneColor && allowsReference(node, scope))) {
          checkToken(node, scope);
          checkColors(fallbackOf(node), scope, 'colors');
          hasColor = true;
        } else {
          undecided.push(node);
        }
      } else if (CHANNEL_FUNCTIONS.has(name)) {
        checkChannelFunction(node, scope);
        hasColor = true;
      } else if (COMPOSING_FUNCTIONS.has(name)) {
        checkColors(node.children.toArray(), scope, 'colors');
        hasColor = true;
      } else if (GRADIENT_FUNCTIONS.has(name)) {
        checkGradient(node, scope);
      } else {
        // image-set(), cross-fade() and the like may hold colors further in.
        checkColors(node.children.toArray(), scope, 'unknown');
      }
    }
  }
  // Nothing else in the layer is its color, so a var() is taken for it. Which
  // of several it is cannot be told, so each one is.
  const isColor = oneColor && !hasColor;
  for (const node of undecided) {
    if (isColor) checkToken(node, scope, vars === 'shorthand-color');
    checkColors(fallbackOf(node), scope, isColor ? 'colors' : 'unknown');
  }
}

function checkChannelFunction(node: CssTree.FunctionNode, scope: Scope): void {
  const [first, origin] = node.children.toArray();
  // A relative color (`oklch(from <color> l c h)`) derives from its origin.
  if (
    first?.type === 'Identifier' &&
    first.name.toLowerCase() === 'from' &&
    origin
  ) {
    checkColors([origin], scope, 'colors');
  } else {
    reportRaw(scope, node);
  }
}

function checkGradient(node: CssTree.FunctionNode, scope: Scope): void {
  const argumentsOf = layersOf(node.children.toArray());
  for (const [index, argument] of argumentsOf.entries()) {
    // The first argument can be the direction, shape or position rather than a
    // color stop; its keywords (`to`, `from`, `at`, `in`) tell. A var() alone
    // that is not a color token may be either when two color stops follow,
    // which a gradient needs.
    const token = loneVar(argument);
    const isSetup =
      index === 0 &&
      (argument.some(
        (child) =>
          child.type === 'Identifier' &&
          !scope.restriction.keywords.has(child.name.toLowerCase()) &&
          !isRawColorName(child, scope),
      ) ||
        (token !== null &&
          !allowsReference(token, scope) &&
          argumentsOf.length > 2));
    checkColors(argument, scope, isSetup ? 'unknown' : 'stop-color');
  }
}

function checkItems(nodes: CssTree.CssNode[], scope: Scope): void {
  for (const layer of layersOf(nodes)) {
    const token = loneVar(layer);
    if (token) {
      checkToken(token, scope);
      checkItems(fallbackOf(token), scope);
      continue;
    }
    const [first, ...others] = layer;
    if (first === undefined) continue;
    if (others.length > 0 || !isKeyword(first, scope.restriction)) {
      reportRaw(scope, first, others.at(-1));
    }
  }
}

/**
 * `font: <style, variant, weight, width> <size> / <line-height> <families>`.
 * The slash pins the size before it, the line height after it and the families
 * after that; without one only raw values can be told apart.
 */
function checkFont(nodes: CssTree.CssNode[], scope: Scope): void {
  const slash = nodes.findIndex(
    (node) => node.type === 'Operator' && node.value === '/',
  );
  const size = slash > 0 ? nodes[slash - 1] : undefined;
  const lineHeight = slash === -1 ? undefined : nodes[slash + 1];
  switch (scope.restriction.category) {
    case 'line-height':
      if (lineHeight) checkQuantity(lineHeight, scope, 'none');
      break;
    case 'font-size':
      if (size) {
        checkQuantity(size, scope, 'none');
        break;
      }
      for (const node of nodes) {
        if (node.type === 'Dimension' || node.type === 'Percentage') {
          checkQuantity(node, scope, 'none');
        } else if (isIdentifierIn(node, FONT_SIZE_KEYWORDS)) {
          reportRaw(scope, node);
        }
      }
      break;
    case 'font-weight':
      for (const node of size ? nodes.slice(0, slash - 1) : nodes) {
        if (node.type === 'Number') checkQuantity(node, scope, 'none');
        else if (isIdentifierIn(node, FONT_WEIGHT_KEYWORDS))
          reportRaw(scope, node);
      }
      break;
    case 'font-family':
      checkItems(nodes.slice(familiesStart(nodes, slash)), scope);
      break;
    default:
      break;
  }
}

/**
 * Where the families of `font` start. Without a slash a var() before the
 * first comma may be the size as well as a family, so only the names that end
 * it are taken: a string, or identifiers back to the size.
 */
function familiesStart(nodes: CssTree.CssNode[], slash: number): number {
  if (slash !== -1) return slash + 2;
  const comma = nodes.findIndex(
    (node) => node.type === 'Operator' && node.value === ',',
  );
  const end = comma === -1 ? nodes.length : comma;
  if (nodes[end - 1]?.type === 'String') return end - 1;
  const last = nodes
    .slice(0, end)
    .findLastIndex(
      (node, index) =>
        node.type !== 'Identifier' ||
        (index !== end - 1 && isIdentifierIn(node, FONT_SIZE_KEYWORDS)),
    );
  return last + 1;
}

/** A var() in `transition` or `animation` may be a time, an easing or a name; only raw values are told apart. */
function checkTransition(nodes: CssTree.CssNode[], scope: Scope): void {
  for (const node of nodes) {
    walk(node, (child: CssTree.CssNode) => {
      if (child.type === 'Function' && child.name.toLowerCase() === 'var') {
        checkTransition(fallbackOf(child), scope);
        return;
      }
      switch (scope.restriction.category) {
        case 'duration':
          if (
            child.type === 'Dimension' &&
            TIME_UNITS.has(child.unit.toLowerCase())
          ) {
            checkQuantity(child, scope, 'none');
          }
          break;
        case 'easing':
          if (isEasing(child) && !isKeyword(child, scope.restriction))
            reportRaw(scope, child);
          break;
        default:
          break;
      }
    });
  }
}

/**
 * Report a `var()` of a custom property that is not a token of the category.
 * A name of the category the global CSS does not declare is left to
 * `checkReferences`, and so is an internal name outside the global CSS, which
 * uses its internal names freely.
 */
function checkToken(
  node: CssTree.FunctionNode,
  scope: Scope,
  inShorthand = false,
): void {
  const name = node.children.first;
  if (name?.type !== 'Identifier') return;
  const { category, hint } = scope.restriction;
  const own = categoryOf(name.name);
  if (own === category) return;
  if (own === null && scope.context.tokens.has(name.name)) return;
  report(
    scope,
    node,
    node,
    inShorthand
      ? `${name.name} is taken for the ${category} of this shorthand and is not ${aToken(category)}; ${hint}, or write the longhand`
      : `${name.name} is not ${aToken(category)}; ${hint}`,
  );
}

/** `a color token`, `an easing token`. */
function aToken(category: TokenCategory): string {
  return `${/^[aeiou]/.test(category) ? 'an' : 'a'} ${category} token`;
}

/** The components of the fallback of a `var()`, which css-tree keeps as raw text. */
function fallbackOf(node: CssTree.FunctionNode): CssTree.CssNode[] {
  const [, , fallback] = node.children.toArray();
  if (fallback?.type !== 'Raw' || !fallback.loc) return [];
  return parseComponents(fallback.value, fallback.loc.start) ?? [];
}

/** Whether the name of a var() says it is a token of the category, declared or misspelt. */
function allowsReference(node: CssTree.FunctionNode, scope: Scope): boolean {
  const name = node.children.first;
  return (
    name?.type === 'Identifier' &&
    categoryOf(name.name) === scope.restriction.category
  );
}

function reportRaw(
  scope: Scope,
  first: CssTree.CssNode,
  last: CssTree.CssNode = first,
): void {
  if (!first.loc || !last.loc) return;
  const raw = scope.text
    .slice(first.loc.start.offset, last.loc.end.offset)
    .replaceAll(/\s+/g, ' ');
  const { category, hint } = scope.restriction;
  report(scope, first, last, `${raw} is a raw value for ${category}; ${hint}`);
}

function report(
  scope: Scope,
  first: CssTree.CssNode,
  last: CssTree.CssNode,
  message: string,
): void {
  const rule = `tokens/${scope.restriction.category}` as const;
  scope.diagnostics.push(
    ...diagnosticAt(scope.context.file, first, last, rule, message),
  );
}

function diagnosticAt(
  file: string,
  first: CssTree.CssNode,
  last: CssTree.CssNode,
  rule: RuleId,
  message: string,
): Diagnostic[] {
  if (!first.loc || !last.loc) return [];
  return [
    {
      file,
      line: first.loc.start.line,
      column: first.loc.start.column,
      endLine: last.loc.end.line,
      endColumn: last.loc.end.column,
      rule,
      message,
    },
  ];
}

function parseComponents(
  text: string,
  start: { offset: number; line: number; column: number },
): CssTree.CssNode[] | null {
  try {
    const value = parse(text, { context: 'value', positions: true, ...start });
    return value.type === 'Value' ? value.children.toArray() : null;
  } catch {
    return null;
  }
}

/** Split components at top-level commas: background layers, shadows, function arguments. */
function layersOf(nodes: CssTree.CssNode[]): CssTree.CssNode[][] {
  let layer: CssTree.CssNode[] = [];
  const layers = [layer];
  for (const node of nodes) {
    if (node.type === 'Operator' && node.value === ',') {
      layer = [];
      layers.push(layer);
    } else {
      layer.push(node);
    }
  }
  return layers.filter(({ length }) => length > 0);
}

/** The var() a layer consists of, when it is nothing else: a whole shadow. */
function loneVar(layer: CssTree.CssNode[]): CssTree.FunctionNode | null {
  const [only, ...others] = layer;
  return only?.type === 'Function' &&
    only.name.toLowerCase() === 'var' &&
    others.length === 0
    ? only
    : null;
}

function isReference(node: CssTree.CssNode): boolean {
  return (
    node.type === 'Function' && ['var', 'env'].includes(node.name.toLowerCase())
  );
}

function isKeyword(node: CssTree.CssNode, restriction: Restriction): boolean {
  if (node.type !== 'Identifier') return false;
  const name = node.name.toLowerCase();
  return CSS_WIDE_KEYWORDS.has(name) || restriction.keywords.has(name);
}

function isIdentifierIn(node: CssTree.CssNode, names: Set<string>): boolean {
  return node.type === 'Identifier' && names.has(node.name.toLowerCase());
}

function isEasing(node: CssTree.CssNode): boolean {
  if (node.type === 'Function')
    return EASING_FUNCTIONS.has(node.name.toLowerCase());
  return isIdentifierIn(node, EASING_KEYWORDS);
}

/** Named and system colors, which the grammar knows; the category's own keywords are not raw. */
function isRawColorName(node: CssTree.Identifier, scope: Scope): boolean {
  if (scope.restriction.keywords.has(node.name.toLowerCase())) return false;
  return lexer.matchType('color', node).matched !== null;
}

function isZero(
  node: CssTree.NumberNode | CssTree.Dimension | CssTree.Percentage,
): boolean {
  return Number(node.value) === 0;
}
