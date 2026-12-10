import type { Context, ESTree, Rule } from 'vite-plus/lint/plugins';

import { isImportOf, isUnbound } from './bindings';

const URL_ATTRIBUTES = new Set(['href', 'action', 'formAction']);

const GLOBAL_OBJECTS = new Set(['window', 'globalThis', 'self']);

const isPath = (value: string): boolean =>
  value !== '' &&
  !/^[a-z][a-z\d+.-]*:/i.test(value) &&
  !value.startsWith('//') &&
  !value.startsWith('#') &&
  !value.startsWith('?');

const outcomes = (node: ESTree.Expression): ESTree.Expression[] => {
  switch (node.type) {
    case 'ConditionalExpression':
      return [...outcomes(node.consequent), ...outcomes(node.alternate)];
    case 'LogicalExpression':
      return [...outcomes(node.left), ...outcomes(node.right)];
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      return outcomes(node.expression);
    default:
      return [node];
  }
};

const spellsPath = (node: ESTree.Expression): boolean => {
  if (node.type === 'Literal') {
    return typeof node.value === 'string' && isPath(node.value);
  }
  if (node.type !== 'TemplateLiteral') return false;
  const head = node.quasis[0]?.value.cooked;
  // 値で始まるテンプレート（`${href('/search')}?q=…`）は、何で始まるかが読めない
  if (head === undefined || head === null) return false;
  if (head === '' && node.expressions.length > 0) return false;
  return isPath(head);
};

const isNavigate = (context: Context, callee: ESTree.Expression): boolean => {
  if (
    callee.type !== 'MemberExpression' ||
    callee.computed ||
    callee.property.name !== 'navigate'
  ) {
    return false;
  }
  const { object } = callee;
  if (object.type === 'Identifier') {
    return object.name === 'navigation' && isUnbound(context, object);
  }
  return (
    object.type === 'MemberExpression' &&
    !object.computed &&
    object.property.name === 'navigation' &&
    object.object.type === 'Identifier' &&
    GLOBAL_OBJECTS.has(object.object.name) &&
    isUnbound(context, object.object)
  );
};

const isRedirect = (context: Context, callee: ESTree.Expression): boolean =>
  callee.type === 'Identifier' &&
  isImportOf(context, callee, {
    from: '@k8ordo/framework/server',
    name: 'redirect',
  });

export const noLiteralPath = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow a path on this origin written as a string where a URL goes, which the route table does not check.',
    },
    messages: {
      literalPath:
        'This path is written as a string, so the route table does not check it. Build a URL of the table with `href()`, or wrap a path outside it in `withBase()`.',
    },
    schema: [],
  },
  create(context) {
    const check = (node: ESTree.Expression): void => {
      for (const outcome of outcomes(node)) {
        if (spellsPath(outcome)) {
          context.report({ node: outcome, messageId: 'literalPath' });
        }
      }
    };
    return {
      JSXAttribute(node) {
        if (
          node.name.type !== 'JSXIdentifier' ||
          !URL_ATTRIBUTES.has(node.name.name) ||
          node.value === null
        ) {
          return;
        }
        if (node.value.type === 'Literal') {
          check(node.value);
        } else if (
          node.value.type === 'JSXExpressionContainer' &&
          node.value.expression.type !== 'JSXEmptyExpression'
        ) {
          check(node.value.expression);
        }
      },
      CallExpression(node) {
        const [first] = node.arguments;
        if (first === undefined || first.type === 'SpreadElement') return;
        if (
          isNavigate(context, node.callee) ||
          isRedirect(context, node.callee)
        ) {
          check(first);
        }
      },
    };
  },
} satisfies Rule;
