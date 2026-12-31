import fs from 'node:fs/promises';
import path from 'node:path';

import type * as CssTree from 'css-tree';
import postcss, { CssSyntaxError } from 'postcss';
import type { AtRule, Declaration, Node, Root, Rule } from 'postcss';

import { isAtRule } from './css.ts';
import { lexer, parse, walk } from './csstree.ts';
import { displayPath, isInside } from './paths.ts';
import { createResolver } from './resolver.ts';
import { SetupError } from './setup-error.ts';
import { categoryOf } from './tokens.ts';
import type { TokenCategory } from './tokens.ts';

/** One stylesheet of the global CSS. */
export type GlobalCssFile = {
  /** Absolute path of the file. */
  file: string;
  root: Root;
  /** Whether the file is the project's own and checked; a package's files are only read. */
  checked: boolean;
  /** Whether it was imported under a media or supports condition, which makes all of it a mode. */
  conditional: boolean;
};

/** A custom property the global CSS declares at `:root` or with `@property`. */
export type Token = {
  name: string;
  category: TokenCategory | null;
  /** The value as text, with every var() of another token replaced by that token's value. */
  value: string;
  /** The file of the declaration the value comes from. */
  file: string;
  /**
   * That declaration: the last one at `:root` in source order, or the
   * `@property` rule when there is none. `@layer` precedence is not weighed.
   */
  node: Declaration | AtRule;
};

export type GlobalCss = {
  /** The stylesheets with their imports followed, in cascade order. */
  files: GlobalCssFile[];
  tokens: Map<string, Token>;
  /** Every value the global CSS gives each custom property, at `:root` and in its modes, as written. */
  values: Map<string, string[]>;
};

/**
 * Whether a custom property declaration or `@property` rule may declare a new
 * name: at a `:root` rule or as `@property`, under nothing but `@layer`, in a
 * file imported without conditions. A rule for `:root, :host`, which design
 * systems built with Tailwind compile to, counts as one for `:root`. Anywhere
 * else it is a mode, which only overrides names declared there.
 */
export function declaresToken(
  node: Declaration | AtRule,
  conditional: boolean,
): boolean {
  if (conditional) return false;
  let { parent } = node;
  if (node.type === 'decl') {
    if (parent?.type !== 'rule' || !isRoot(parent)) return false;
    parent = parent.parent;
  }
  for (; parent && parent.type !== 'root'; parent = parent.parent) {
    if (
      parent.type !== 'atrule' ||
      (parent as AtRule).name.toLowerCase() !== 'layer'
    )
      return false;
  }
  return true;
}

/** Whether every selector of the rule is `:root` or `:host`, and one is `:root`. */
function isRoot(rule: Rule): boolean {
  const selectors = rule.selectors.map((selector) =>
    selector.trim().toLowerCase(),
  );
  return (
    selectors.includes(':root') &&
    selectors.every((s) => s === ':root' || s === ':host')
  );
}

/**
 * Whether a node is or sits in an at-rule css-tree does not know, such as
 * Tailwind's `@theme` or `@utility`. That is another tool's syntax, which
 * the global CSS skips: it neither declares tokens nor is checked.
 */
export function isForeign(node: Node): boolean {
  for (
    let current: Node | undefined = node;
    current;
    current = current.parent
  ) {
    if (isAtRule(current) && !lexer.getAtrule(current.name)) return true;
  }
  return false;
}

/** Collect the tokens of stylesheets already read, in cascade order. Pure. */
export function globalCssFrom(files: GlobalCssFile[]): GlobalCss {
  type Source = { node: Declaration | AtRule; file: string; text: string };
  const declarations = new Map<string, Source>();
  const registrations = new Map<string, Source>();
  const given = new Map<string, string[]>();
  const give = (name: string, value: string) => {
    if (value.trim() !== '')
      given.set(name, [...(given.get(name) ?? []), value.trim()]);
  };
  for (const { file, root, conditional } of files) {
    root.walk((node) => {
      if (node.type === 'decl' && node.prop.startsWith('--')) {
        if (!isForeign(node)) give(node.prop, node.value);
        if (declaresToken(node, conditional)) {
          declarations.set(node.prop, { node, file, text: node.value });
        }
      } else if (
        node.type === 'atrule' &&
        node.name.toLowerCase() === 'property'
      ) {
        const name = node.params.trim();
        give(name, initialValueOf(node));
        if (name.startsWith('--') && declaresToken(node, conditional)) {
          registrations.set(name, { node, file, text: initialValueOf(node) });
        }
      }
    });
  }
  // A declaration at :root sets the value; @property only gives a starting one.
  const sources = new Map(declarations);
  for (const [name, source] of registrations)
    if (!sources.has(name)) sources.set(name, source);

  const values = resolveValues(
    new Map([...sources].map(([name, { text }]) => [name, text])),
  );
  const tokens = new Map<string, Token>();
  for (const [name, { node, file }] of sources) {
    tokens.set(name, {
      name,
      category: categoryOf(name),
      value: values.get(name) ?? '',
      file,
      node,
    });
  }
  return { files, tokens, values: given };
}

function initialValueOf(atRule: AtRule): string {
  const initial = atRule.nodes?.find(
    (node): node is Declaration =>
      node.type === 'decl' && node.prop.toLowerCase() === 'initial-value',
  );
  return initial?.value ?? '';
}

/**
 * The value of each token as text, with every var() of another token replaced
 * by that token's value. A token in a cycle is invalid at computed-value time
 * and stands for nothing, so a var() of it is left as written.
 */
function resolveValues(texts: Map<string, string>): Map<string, string> {
  const values = new Map<string, string>();
  const cyclic = new Set<string>();
  const stack: string[] = [];
  const substitute = (name: string): string | null => {
    const text = texts.get(name);
    if (text === undefined) return null;
    const index = stack.indexOf(name);
    if (index !== -1) {
      for (const member of stack.slice(index)) cyclic.add(member);
      return null;
    }
    if (!values.has(name)) {
      stack.push(name);
      values.set(name, replaceVars(text, substitute));
      stack.pop();
    }
    return cyclic.has(name) ? null : (values.get(name) ?? null);
  };
  for (const name of texts.keys()) substitute(name);
  return values;
}

/** Replace each var() whose custom property `substitute` gives a value for. */
function replaceVars(
  text: string,
  substitute: (name: string) => string | null,
): string {
  let value: CssTree.CssNode;
  try {
    value = parse(text, { context: 'value', positions: true });
  } catch {
    return text;
  }
  const replacements: Array<{ start: number; end: number; text: string }> = [];
  walk(value, (node: CssTree.CssNode) => {
    if (node.type !== 'Function' || node.name.toLowerCase() !== 'var') return;
    const [reference, , fallback] = node.children.toArray();
    const replacement =
      reference?.type === 'Identifier' ? substitute(reference.name) : null;
    if (replacement !== null && node.loc) {
      replacements.push({
        start: node.loc.start.offset,
        end: node.loc.end.offset,
        text: replacement,
      });
    } else if (fallback?.type === 'Raw' && fallback.loc) {
      // css-tree keeps the fallback as raw text, so the walk cannot reach the
      // var() inside it.
      replacements.push({
        start: fallback.loc.start.offset,
        end: fallback.loc.end.offset,
        text: replaceVars(fallback.value, substitute),
      });
    }
    return walk.skip;
  });
  let result = text;
  for (const { start, end, text: replacement } of replacements.toReversed()) {
    result = result.slice(0, start) + replacement + result.slice(end);
  }
  return result;
}

/**
 * Read stylesheets, following `@import`, and collect their tokens. Throws when
 * one cannot be resolved or parsed, imports itself, or imports a CSS Module.
 */
export async function loadGlobalCss(
  entries: string[],
  root: string,
): Promise<GlobalCss> {
  const loader = new Loader(root);
  for (const entry of entries) await loader.load(entry, false, []);
  return globalCssFrom(loader.files);
}

class Loader {
  readonly files: GlobalCssFile[] = [];
  /** Each stylesheet read, with the stylesheets it imports without a condition of its own. */
  private readonly read = new Map<
    string,
    { entry: GlobalCssFile; imports: string[] }
  >();
  // CSS resolves no extensions, and a package's stylesheet sits under the
  // `style` condition of its exports. The URL of an @import is relative to the
  // stylesheet even without `./`; bundlers read a bare one that names no file
  // there as a package.
  private readonly imports = createResolver({
    conditionNames: ['style', 'default'],
    extensions: [],
    preferRelative: true,
  });

  constructor(private readonly root: string) {}

  async load(
    file: string,
    conditional: boolean,
    importers: string[],
  ): Promise<void> {
    if (importers.includes(file)) {
      fail(
        `${[...importers, file].map((f) => displayPath(f)).join(' → ')} import each other`,
      );
    }
    if (this.read.has(file)) {
      // Read once: a stylesheet is a mode only when every import of it is conditional.
      if (!conditional) this.unconditional(file);
      return;
    }
    let root: Root;
    try {
      root = postcss.parse(await fs.readFile(file, 'utf-8'), { from: file });
    } catch (error) {
      if (!(error instanceof CssSyntaxError)) throw error;
      fail(
        `${displayPath(file)}:${error.line ?? 1}:${error.column ?? 1}: ${error.reason}`,
      );
    }
    const entry: GlobalCssFile = {
      file,
      root,
      checked: this.isOwn(file),
      conditional,
    };
    const imports: string[] = [];
    this.read.set(file, { entry, imports });
    for (const node of root.nodes) {
      if (node.type !== 'atrule' || node.name.toLowerCase() !== 'import')
        continue;
      const prelude = readImport(node.params);
      if (!prelude)
        fail(`${this.at(file, node)}: cannot read @import ${node.params}`);
      const { url, conditional: guarded } = prelude;
      // Only the browser fetches a URL, so what it declares is not known here.
      if (/^([a-z][a-z\d+.-]*:|\/\/)/i.test(url)) continue;
      const imported = this.imports.sync(path.dirname(file), url).path;
      if (!imported) fail(`${this.at(file, node)}: cannot resolve "${url}"`);
      if (imported.endsWith('.module.css')) {
        fail(`${this.at(file, node)}: global CSS cannot import a CSS Module`);
      }
      if (!guarded) imports.push(imported);
      await this.load(imported, conditional || guarded, [...importers, file]);
    }
    this.files.push(entry);
  }

  /** Count a stylesheet read as a mode as unconditional after all, with what it imports. */
  private unconditional(file: string): void {
    const reading = this.read.get(file);
    if (!reading?.entry.conditional) return;
    reading.entry.conditional = false;
    for (const imported of reading.imports) this.unconditional(imported);
  }

  /** Inside the project and outside node_modules: the files the project can fix. */
  private isOwn(file: string): boolean {
    return (
      isInside(this.root, file) &&
      !file.split(path.sep).includes('node_modules')
    );
  }

  private at(file: string, atRule: AtRule): string {
    const start = atRule.source?.start;
    return `${displayPath(file)}:${start?.line ?? 1}:${start?.column ?? 1}`;
  }
}

/** What the prelude of an `@import` says. */
type ImportPrelude = {
  url: string;
  /** Whether a media or supports condition guards it. */
  conditional: boolean;
};

/** Read the prelude of an `@import`, or null when it is not one css-tree can read. */
function readImport(params: string): ImportPrelude | null {
  let prelude: CssTree.CssNode;
  try {
    prelude = parse(withoutForeignFunctions(params), {
      context: 'atrulePrelude',
      atrule: 'import',
      positions: true,
    });
  } catch {
    return null;
  }
  const [target, ...rest] =
    prelude.type === 'AtrulePrelude' ? prelude.children.toArray() : [];
  if (target?.type !== 'String' && target?.type !== 'Url') return null;
  const conditional = rest.some(
    (node) =>
      (node.type === 'Function' && node.name.toLowerCase() === 'supports') ||
      (node.type === 'MediaQueryList' && !isUnknownMediaType(node)),
  );
  return { url: target.value, conditional };
}

/**
 * Whether a media query list is only a media type CSS does not have, such as
 * Tailwind's `important`: a word that is not a condition, skipped like the
 * functions css-tree does not know.
 */
function isUnknownMediaType(list: CssTree.MediaQueryList): boolean {
  const [query, ...others] = list.children.toArray();
  return (
    others.length === 0 &&
    query?.type === 'MediaQuery' &&
    query.modifier === null &&
    query.condition === null &&
    query.mediaType !== null &&
    !MEDIA_TYPES.has(query.mediaType.toLowerCase())
  );
}

// Media Queries 4 keeps the deprecated types as types that match nothing.
const MEDIA_TYPES = new Set([
  'all',
  'print',
  'screen',
  'tty',
  'tv',
  'projection',
  'handheld',
  'braille',
  'embossed',
  'aural',
  'speech',
]);

/**
 * The prelude with each top-level function css-tree's grammar of `@import`
 * does not know, such as Tailwind's `source()`, blanked out: css-tree refuses
 * the whole prelude over one. Blanking keeps the offsets of the rest.
 */
function withoutForeignFunctions(params: string): string {
  let value: CssTree.CssNode;
  try {
    value = parse(params, { context: 'value', positions: true });
  } catch {
    return params;
  }
  let text = params;
  if (value.type !== 'Value') return text;
  for (const node of value.children) {
    if (
      node.type !== 'Function' ||
      IMPORT_FUNCTIONS.has(node.name.toLowerCase()) ||
      !node.loc
    ) {
      continue;
    }
    const { start, end } = node.loc;
    text =
      text.slice(0, start.offset) +
      ' '.repeat(end.offset - start.offset) +
      text.slice(end.offset);
  }
  return text;
}

const IMPORT_FUNCTIONS = new Set(['layer', 'supports']);

function fail(message: string): never {
  throw new SetupError(message);
}
