import type {
  Context,
  Definition,
  ESTree,
  Scope,
} from 'vite-plus/lint/plugins';

const definitionOf = (
  context: Context,
  identifier: ESTree.IdentifierReference,
): Definition | null => {
  // 名前を外側のスコープへたどるのは、同じ名前のローカルの束縛が import やグローバルを隠すため
  for (
    let scope: Scope | null = context.sourceCode.getScope(identifier);
    scope !== null;
    scope = scope.upper
  ) {
    const [definition] = scope.set.get(identifier.name)?.defs ?? [];
    if (definition !== undefined) return definition;
  }
  return null;
};

// isGlobalReference は env や globals で宣言した名前しかグローバルと認めず、アプリの設定次第で
// 結果が変わるので、同じ名前を宣言した束縛が無いことで見る
export const isUnbound = (
  context: Context,
  identifier: ESTree.IdentifierReference,
): boolean => definitionOf(context, identifier) === null;

export const isImportOf = (
  context: Context,
  identifier: ESTree.IdentifierReference,
  { from, name }: { from: string; name: string },
): boolean => {
  const definition = definitionOf(context, identifier);
  if (
    definition?.type !== 'ImportBinding' ||
    definition.node.type !== 'ImportSpecifier' ||
    definition.parent?.type !== 'ImportDeclaration'
  ) {
    return false;
  }
  const { imported } = definition.node;
  const importedName =
    imported.type === 'Literal' ? imported.value : imported.name;
  return definition.parent.source.value === from && importedName === name;
};
