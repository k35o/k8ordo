import path from 'node:path';

import type { Node } from 'postcss';
import type * as Ast from 'typescript/ast';
import type * as Sync from 'typescript/sync';

import type {
  ClassOccurrence,
  CssModuleAnalysis,
  SourcePosition,
} from './css.ts';
import type { Diagnostic } from './diagnostic.ts';
import { displayPath } from './paths.ts';
import { createResolver } from './resolver.ts';
import { locate, realPath } from './typescript.ts';
import type { Source, TypeScript } from './typescript.ts';

type Pattern = {
  head: string;
  tail: string;
};

type Opaque = {
  file: string;
  message: string;
} & SourcePosition;

type ModuleUsage = {
  analysis: CssModuleAnalysis;
  used: Set<string>;
  patterns: Pattern[];
  opaque: Opaque[];
  importers: Set<string>;
};

/** A usage problem and the CSS Modules file it is about, whose disable comments apply to it. */
export type UsageProblem = {
  module: string;
  /** The node a next-line disable comment must precede, or null when only a file-wide one applies. */
  node: Node | null;
  diagnostic: Diagnostic;
};

export function analyzeUsage(
  ts: TypeScript,
  sources: Source[],
  modules: CssModuleAnalysis[],
): UsageProblem[] {
  const usage = new Map<string, ModuleUsage>(
    modules.map((analysis) => [
      analysis.file,
      {
        analysis,
        used: new Set(),
        patterns: [],
        opaque: [],
        importers: new Set(),
      },
    ]),
  );
  const readers = new Map<Sync.Project, UsageReader>();
  for (const { program, file } of sources) {
    const reader = readers.getOrInsertComputed(
      program,
      () => new UsageReader(ts, program, usage),
    );
    reader.read(file);
  }
  linkCssReferences(usage);
  return problemsOf(usage);
}

class UsageReader {
  private readonly kind: TypeScript['SyntaxKind'];
  private readonly followed = new Set<string>();

  constructor(
    private readonly ts: TypeScript,
    private readonly project: Sync.Project,
    private readonly usage: Map<string, ModuleUsage>,
  ) {
    this.kind = ts.SyntaxKind;
  }

  read(file: Ast.SourceFile): void {
    for (const specifier of file.imports as readonly Ast.StringLiteralLikeNode[]) {
      if (!specifier.text.includes('.css')) continue;
      const resolved =
        this.project.program.getResolvedModuleFromModuleSpecifier(
          specifier,
          file.fileName,
        );
      const target =
        resolved && this.usage.get(realPath(resolved.resolvedFileName));
      if (target) this.readImport(file, specifier, target);
    }
  }

  private readImport(
    file: Ast.SourceFile,
    specifier: Ast.Node,
    target: ModuleUsage,
  ): void {
    const { kind } = this;
    const { parent } = specifier;
    if (parent.kind === kind.ImportDeclaration) {
      const clause = (parent as Ast.ImportDeclaration).importClause;
      if (!clause) {
        target.importers.add(file.fileName);
        return;
      }
      // `import type styles from` never loads the stylesheet.
      if (clause.phaseModifier === kind.TypeKeyword) return;
      const bindings = clause.namedBindings;
      const named =
        bindings?.kind === kind.NamedImports
          ? bindings.elements.filter((element) => !element.isTypeOnly)
          : [];
      const namespace =
        bindings?.kind === kind.NamespaceImport ? bindings.name : undefined;
      if (!clause.name && !namespace && named.length === 0) return;
      target.importers.add(file.fileName);
      if (clause.name) this.followLocal(file, clause.name, target, false);
      if (namespace) this.followLocal(file, namespace, target, true);
      for (const element of named) {
        const imported = (element.propertyName ?? element.name).text;
        if (imported === 'default')
          this.followLocal(file, element.name, target, false);
        else target.used.add(imported);
      }
      return;
    }
    if (parent.kind === kind.ExportDeclaration) {
      const declaration = parent as Ast.ExportDeclaration;
      if (declaration.isTypeOnly) return;
      target.importers.add(file.fileName);
      const clause = declaration.exportClause;
      if (!clause) {
        this.markOpaque(
          target,
          file,
          declaration,
          `the module is re-exported wholesale here, so usage of ${displayPath(target.analysis.file)} cannot be determined`,
        );
      } else if (clause.kind === kind.NamespaceExport) {
        this.followExported(file, clause.name, target, true);
      } else {
        for (const element of clause.elements) {
          if (element.isTypeOnly) continue;
          const imported = (element.propertyName ?? element.name).text;
          if (imported === 'default')
            this.followExported(file, element.name, target, false);
          else target.used.add(imported);
        }
      }
      return;
    }
    if (parent.kind === kind.CallExpression) {
      target.importers.add(file.fileName);
      this.classify(file, parent, target, true);
      return;
    }
    if (parent.kind === kind.ExternalModuleReference) {
      target.importers.add(file.fileName);
      const declaration = parent.parent as Ast.ImportEqualsDeclaration;
      this.followLocal(file, declaration.name, target, true);
    }
  }

  private followLocal(
    file: Ast.SourceFile,
    name: Ast.Identifier,
    target: ModuleUsage,
    namespace: boolean,
  ): void {
    const { checker } = this.project;
    const symbol = checker.getSymbolAtLocation(name);
    if (!symbol) return;
    for (const handle of checker.getReferencesToSymbolInFile(
      file.fileName,
      symbol,
    )) {
      const node = handle.resolve(this.project) as Ast.Node;
      if (node.pos === name.pos && node.end === name.end) continue;
      const { parent } = node;
      if (
        parent.kind === this.kind.ExportSpecifier ||
        parent.kind === this.kind.ExportAssignment
      ) {
        this.followExported(file, node, target, namespace);
      } else {
        this.classify(file, node, target, namespace);
      }
    }
  }

  private followExported(
    file: Ast.SourceFile,
    name: Ast.Node,
    target: ModuleUsage,
    namespace: boolean,
  ): void {
    const key = `${file.fileName}:${name.pos}`;
    if (this.followed.has(key)) return;
    this.followed.add(key);
    const entries = this.project.languageService.getReferencedSymbolsForNode(
      name,
      name.getStart(file),
    );
    for (const entry of entries) {
      for (const handle of entry.references) {
        if (handle.path.endsWith('.module.css')) continue;
        const node = handle.resolve(this.project) as Ast.Node;
        const source = node.getSourceFile();
        const { parent } = node;
        // An alias names what is exported; its uses are among the references.
        if (
          parent.kind === this.kind.ImportClause ||
          parent.kind === this.kind.ImportSpecifier ||
          parent.kind === this.kind.NamespaceImport ||
          parent.kind === this.kind.NamespaceExport ||
          parent.kind === this.kind.ExportSpecifier ||
          parent.kind === this.kind.ExportAssignment
        ) {
          continue;
        }
        this.classify(source, node, target, namespace);
      }
    }
  }

  private classify(
    file: Ast.SourceFile,
    reference: Ast.Node,
    target: ModuleUsage,
    namespace: boolean,
  ): void {
    const { kind } = this;
    let { parent } = reference;
    if (parent.kind === kind.TypeQuery || parent.kind === kind.QualifiedName)
      return;
    // `ui.styles` reaches the re-export `styles` through a namespace import of the barrel.
    const isMember =
      parent.kind === kind.PropertyAccessExpression &&
      (parent as Ast.PropertyAccessExpression).name === reference;
    let node = this.outermost(isMember ? parent : reference);
    ({ parent } = node);

    if (namespace) {
      const key = this.staticKey(parent, node);
      if (key === 'default') {
        node = this.outermost(parent);
        ({ parent } = node);
      } else {
        if (key !== null) {
          target.used.add(key);
        } else if (
          parent.kind === kind.VariableDeclaration &&
          (parent as Ast.VariableDeclaration).initializer === node &&
          (parent as Ast.VariableDeclaration).name.kind === kind.Identifier
        ) {
          const name = (parent as Ast.VariableDeclaration)
            .name as Ast.Identifier;
          this.followLocal(file, name, target, true);
        } else if (!this.destructured(file, parent, node, target, true)) {
          this.markOpaque(
            target,
            file,
            node,
            node.kind === kind.CallExpression
              ? `the module is imported dynamically here, so usage of ${displayPath(target.analysis.file)} cannot be determined`
              : `${node.getText(file)} escapes as a value here, so usage of ${displayPath(target.analysis.file)} cannot be determined`,
          );
        }
        return;
      }
    }

    const key = this.staticKey(parent, node);
    if (key !== null) {
      target.used.add(key);
    } else if (
      parent.kind === kind.ElementAccessExpression &&
      (parent as Ast.ElementAccessExpression).expression === node
    ) {
      this.indexed(file, parent as Ast.ElementAccessExpression, target);
    } else if (!this.destructured(file, parent, node, target, false)) {
      this.markOpaque(
        target,
        file,
        node,
        `${node.getText(file)} escapes as a value here, so usage of ${displayPath(target.analysis.file)} cannot be determined`,
      );
    }
  }

  private staticKey(parent: Ast.Node, node: Ast.Node): string | null {
    const { kind } = this;
    if (
      parent.kind === kind.PropertyAccessExpression &&
      (parent as Ast.PropertyAccessExpression).expression === node
    ) {
      return (parent as Ast.PropertyAccessExpression).name.text;
    }
    if (
      parent.kind === kind.ElementAccessExpression &&
      (parent as Ast.ElementAccessExpression).expression === node
    ) {
      const argument = (parent as Ast.ElementAccessExpression)
        .argumentExpression;
      if (
        argument.kind === kind.StringLiteral ||
        argument.kind === kind.NoSubstitutionTemplateLiteral
      ) {
        return (argument as Ast.StringLiteral).text;
      }
    }
    return null;
  }

  private indexed(
    file: Ast.SourceFile,
    access: Ast.ElementAccessExpression,
    target: ModuleUsage,
  ): void {
    const { TypeFlags } = this.ts;
    const argument = access.argumentExpression;
    const type = this.project.checker.getTypeAtLocation(argument);
    const literals =
      type.flags & TypeFlags.Union
        ? (type as Sync.UnionType).getTypes()
        : [type];
    if (literals.every((literal) => literal.flags & TypeFlags.StringLiteral)) {
      for (const literal of literals)
        target.used.add((literal as Sync.StringLiteralType).value);
      return;
    }
    if (argument.kind === this.kind.TemplateExpression) {
      const template = argument as Ast.TemplateExpression;
      const head = template.head.text;
      const tail = template.templateSpans.at(-1)?.literal.text ?? '';
      if (head !== '' || tail !== '') {
        target.patterns.push({ head, tail });
        return;
      }
    }
    this.markOpaque(
      target,
      file,
      access,
      `a class is accessed dynamically here, so usage of ${displayPath(target.analysis.file)} cannot be determined`,
    );
  }

  private destructured(
    file: Ast.SourceFile,
    parent: Ast.Node,
    node: Ast.Node,
    target: ModuleUsage,
    namespace: boolean,
  ): boolean {
    const { kind } = this;
    if (parent.kind !== kind.VariableDeclaration) return false;
    const declaration = parent as Ast.VariableDeclaration;
    if (
      declaration.initializer !== node ||
      declaration.name.kind !== kind.ObjectBindingPattern
    ) {
      return false;
    }
    for (const element of declaration.name.elements) {
      const property = element.propertyName ?? element.name;
      const key =
        !element.dotDotDotToken &&
        (property?.kind === kind.Identifier ||
          property?.kind === kind.StringLiteral)
          ? (property as Ast.Identifier).text
          : null;
      if (key === null) {
        this.markOpaque(
          target,
          file,
          element,
          `the module is destructured here without naming each class, so usage of ${displayPath(target.analysis.file)} cannot be determined`,
        );
        return true;
      }
      if (
        namespace &&
        key === 'default' &&
        element.name?.kind === kind.Identifier
      ) {
        this.followLocal(file, element.name, target, false);
      } else {
        target.used.add(key);
      }
    }
    return true;
  }

  private outermost(inner: Ast.Node): Ast.Node {
    const { kind } = this;
    const wrappers = new Set([
      kind.ParenthesizedExpression,
      kind.AsExpression,
      kind.NonNullExpression,
      kind.SatisfiesExpression,
      kind.TypeAssertionExpression,
      kind.AwaitExpression,
    ]);
    let node = inner;
    while (wrappers.has(node.parent.kind)) node = node.parent;
    return node;
  }

  private markOpaque(
    target: ModuleUsage,
    file: Ast.SourceFile,
    node: Ast.Node,
    message: string,
  ): void {
    const opaque = { ...locate(file, node), message };
    if (
      !target.opaque.some(
        (o) =>
          o.file === opaque.file &&
          o.line === opaque.line &&
          o.column === opaque.column,
      )
    ) {
      target.opaque.push(opaque);
    }
  }
}

function problemsOf(usage: Map<string, ModuleUsage>): UsageProblem[] {
  const found: UsageProblem[] = [];
  for (const moduleUsage of usage.values()) {
    const { analysis } = moduleUsage;
    if (moduleUsage.importers.size === 0) {
      found.push({
        module: analysis.file,
        node: null,
        diagnostic: {
          file: analysis.file,
          line: 1,
          column: 1,
          rule: 'usage/unused-module',
          message: `${displayPath(analysis.file)} is never imported`,
        },
      });
      continue;
    }
    if (moduleUsage.opaque.length > 0) {
      for (const { file, line, column, message } of moduleUsage.opaque) {
        found.push({
          module: analysis.file,
          node: null,
          diagnostic: {
            file,
            line,
            column,
            rule: 'usage/unanalyzable',
            message,
          },
        });
      }
      continue;
    }
    const firstOccurrences = new Map<string, ClassOccurrence>();
    for (const occurrence of analysis.classes) {
      if (!firstOccurrences.has(occurrence.name))
        firstOccurrences.set(occurrence.name, occurrence);
    }
    for (const [name, first] of firstOccurrences) {
      if (isUsed(moduleUsage, name)) continue;
      found.push({
        module: analysis.file,
        node: first.node,
        diagnostic: {
          file: analysis.file,
          line: first.range.start.line,
          column: first.range.start.column,
          endLine: first.range.end.line,
          endColumn: first.range.end.column,
          rule: 'usage/unused-class',
          message: `.${name} is never used`,
        },
      });
    }
  }
  return found;
}

function linkCssReferences(usage: Map<string, ModuleUsage>): void {
  const resolver = createResolver({
    extensions: ['.css'],
    conditionNames: ['style', 'import', 'default'],
  });
  const resolve = (
    from: ModuleUsage,
    specifier: string,
  ): ModuleUsage | undefined => {
    const directory = path.dirname(from.analysis.file);
    const file = resolver.sync(directory, specifier).path;
    return file === undefined ? undefined : usage.get(file);
  };
  const edges: Array<{
    from: ModuleUsage;
    className: string;
    to: ModuleUsage;
    names: string[];
  }> = [];
  for (const from of usage.values()) {
    const { analysis } = from;
    for (const specifier of analysis.valueImports) {
      const to = resolve(from, specifier);
      if (to !== from) to?.importers.add(analysis.file);
    }
    for (const { className, from: source, names } of analysis.composes) {
      if (className === null || source.kind === 'global') continue;
      const to =
        source.kind === 'local' ? from : resolve(from, source.specifier);
      if (to === undefined) continue;
      if (to !== from) to.importers.add(analysis.file);
      edges.push({ from, className, to, names: names.map(({ name }) => name) });
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const { from, className, to, names } of edges) {
      if (!isUsed(from, className)) continue;
      for (const name of names) {
        if (to.used.has(name)) continue;
        to.used.add(name);
        changed = true;
      }
    }
  }
}

function isUsed(moduleUsage: ModuleUsage, name: string): boolean {
  if (moduleUsage.opaque.length > 0 || moduleUsage.used.has(name)) return true;
  return moduleUsage.patterns.some(
    ({ head, tail }) =>
      name.length >= head.length + tail.length &&
      name.startsWith(head) &&
      name.endsWith(tail),
  );
}
