import type { ESTree, Rule } from 'vite-plus/lint/plugins';

import { isImportOf } from './bindings';

const runsWhenCalled = (node: ESTree.Node): boolean => {
  let child: ESTree.Node = node;
  for (
    let parent: ESTree.Node | null = node.parent;
    parent !== null;
    child = parent, parent = parent.parent
  ) {
    if (
      parent.type === 'FunctionDeclaration' ||
      parent.type === 'FunctionExpression' ||
      parent.type === 'ArrowFunctionExpression'
    ) {
      return true;
    }
    if (
      (parent.type === 'PropertyDefinition' ||
        parent.type === 'AccessorProperty') &&
      !parent.static &&
      parent.value === child
    ) {
      return true;
    }
  }
  return false;
};

export const noModuleLevelText = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow calling `@k8ordo/i18n`’s `text()` where it runs once as the module loads, and keeps that locale.',
    },
    messages: {
      moduleLevel:
        '`text()` here runs once, as the module loads, and keeps the locale current then. Call it inside the function that renders the words, and keep `() => text(…)` in data at module scope.',
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        if (
          node.callee.type !== 'Identifier' ||
          !isImportOf(context, node.callee, {
            from: '@k8ordo/i18n',
            name: 'text',
          }) ||
          runsWhenCalled(node)
        ) {
          return;
        }
        context.report({ node, messageId: 'moduleLevel' });
      },
    };
  },
} satisfies Rule;
