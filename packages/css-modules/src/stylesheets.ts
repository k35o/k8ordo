import path from 'node:path';

import type * as Ast from 'typescript/ast';

import { displayPath } from './paths.ts';
import { createResolver } from './resolver.ts';
import { SetupError } from './setup-error.ts';
import { locate } from './typescript.ts';
import type { Project, Source, TypeScript } from './typescript.ts';

const FAMILY_STYLESHEET = '@k8ordo/ui/styles.css';

const isStylesheet = (specifier: string): boolean =>
  specifier.endsWith('.css') &&
  !specifier.endsWith('.module.css') &&
  !specifier.startsWith('virtual:');

export function findStylesheets(
  { SyntaxKind }: TypeScript,
  { root, tsconfigs }: Project,
  sources: Source[],
): string[] {
  const resolvers = tsconfigs.map((configFile) =>
    createResolver({
      conditionNames: ['style', 'import', 'default'],
      extensions: [],
      tsconfig: { configFile },
    }),
  );
  const resolve = (directory: string, specifier: string): string | undefined =>
    resolvers
      .values()
      .map((resolver) => resolver.sync(directory, specifier).path)
      .find((file) => file !== undefined);

  const found = new Set<string>();
  for (const { file } of sources) {
    for (const specifier of file.imports as readonly Ast.StringLiteralLikeNode[]) {
      const statement = specifier.parent;
      if (
        !isStylesheet(specifier.text) ||
        statement.kind !== SyntaxKind.ImportDeclaration ||
        (statement as Ast.ImportDeclaration).importClause !== undefined
      ) {
        continue;
      }
      const stylesheet = resolve(path.dirname(file.fileName), specifier.text);
      if (stylesheet === undefined) {
        const at = locate(file, specifier);
        throw new SetupError(
          `${displayPath(at.file)}:${at.line}:${at.column}: cannot resolve "${specifier.text}"`,
        );
      }
      found.add(stylesheet);
    }
  }
  if (found.size > 0) return [...found];
  const family = resolve(root, FAMILY_STYLESHEET);
  return family === undefined ? [] : [family];
}
