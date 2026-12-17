import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import type { ESTree, Rule, RuleMeta } from 'vite-plus/lint/plugins';

type Availability = { feature: string; limited: boolean };
type Found = Availability & { key: string };
type Index = ReadonlyMap<string, Availability>;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const indexWebFeatures = (data: unknown): Index => {
  const index = new Map<string, Availability>();
  const features =
    isObject(data) && isObject(data.features) ? data.features : {};
  for (const [feature, entry] of Object.entries(features)) {
    if (!isObject(entry) || !isObject(entry.status)) continue;
    const { by_compat_key: byCompatKey } = entry.status;
    if (!isObject(byCompatKey)) continue;
    for (const [key, status] of Object.entries(byCompatKey)) {
      if (!isObject(status)) continue;
      index.set(key, { feature, limited: status.baseline === false });
    }
  }
  if (index.size === 0) {
    throw new TypeError(
      'k8ordo/no-limited-availability: `web-features` holds no Baseline status by compat key. Install `web-features` 3.50.0 or a later 3.x.',
    );
  }
  return index;
};

export const readWebFeatures = (): unknown => {
  const require = createRequire(import.meta.url);
  const resolve = (): string => {
    try {
      return require.resolve('web-features/data.json');
    } catch (error) {
      throw new Error(
        'k8ordo/no-limited-availability: install `web-features` beside `@k8ordo/lint`. The rule reads Baseline from it.',
        { cause: error },
      );
    }
  };
  return JSON.parse(readFileSync(resolve(), 'utf8'));
};

const singletons = new Map([
  ['caches', 'CacheStorage'],
  ['clientInformation', 'Navigator'],
  ['cookieStore', 'CookieStore'],
  ['crypto', 'Crypto'],
  ['customElements', 'CustomElementRegistry'],
  ['document', 'Document'],
  ['external', 'External'],
  ['history', 'History'],
  ['indexedDB', 'IDBFactory'],
  ['localStorage', 'Storage'],
  ['location', 'Location'],
  ['navigation', 'Navigation'],
  ['navigator', 'Navigator'],
  ['performance', 'Performance'],
  ['scheduler', 'Scheduler'],
  ['screen', 'Screen'],
  ['sessionStorage', 'Storage'],
  ['speechSynthesis', 'SpeechSynthesis'],
  ['visualViewport', 'VisualViewport'],
]);

const windows = new Set(['globalThis', 'self', 'window']);

const typeNodes = new Set([
  'TSClassImplements',
  'TSInterfaceDeclaration',
  'TSInterfaceHeritage',
  'TSQualifiedName',
  'TSTypeAliasDeclaration',
  'TSTypeAnnotation',
  'TSTypeParameterInstantiation',
  'TSTypeQuery',
  'TSTypeReference',
]);

const inTypePosition = (node: ESTree.Node): boolean => {
  for (
    let parent: ESTree.Node | null = node.parent;
    parent !== null;
    parent = parent.parent
  ) {
    if (typeNodes.has(parent.type)) return true;
  }
  return false;
};

const reactNames = new Map([
  ['acceptCharset', 'accept-charset'],
  ['className', 'class'],
  ['htmlFor', 'for'],
  ['httpEquiv', 'http-equiv'],
]);

type Namespace = 'html' | 'svg';

const namespaceOf = (node: ESTree.JSXOpeningElement): Namespace => {
  for (
    let element: ESTree.Node | null = node.parent;
    element !== null;
    element = element.parent
  ) {
    if (
      element.type !== 'JSXElement' ||
      element.openingElement.name.type !== 'JSXIdentifier'
    ) {
      continue;
    }
    const { name } = element.openingElement.name;
    if (name === 'svg') return 'svg';
    if (name === 'foreignObject') {
      return element.openingElement === node ? 'svg' : 'html';
    }
  }
  return 'html';
};

const attributeNames = (namespace: Namespace, written: string): string[] => {
  const renamed = reactNames.get(written);
  if (renamed !== undefined) return [renamed];
  if (namespace === 'html') return [written.toLowerCase()];
  return [
    written,
    written.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
  ];
};

const declarationKeys = new Map([
  ['using', 'javascript.statements.using'],
  ['await using', 'javascript.statements.await_using'],
]);

const isServerOnly = (program: ESTree.Program): boolean =>
  program.body.some(
    (statement) =>
      statement.type === 'ImportDeclaration' &&
      statement.source.value === 'server-only' &&
      statement.specifiers.length === 0,
  );

const meta = {
  type: 'problem',
  docs: {
    description:
      'Disallow the JavaScript, HTML and SVG that web-features does not count as Baseline newly available.',
  },
  messages: {
    limited:
      '`{{name}}` is not Baseline newly available: web-features counts it as `{{key}}` of `{{feature}}`, which not every core browser ships. Write what they all ship, or, if they all ship this already, update `web-features`.',
  },
  schema: [],
} satisfies RuleMeta;

export const noLimitedAvailability = (load: () => unknown) => {
  // vite.config.ts が presets を import するたびに 5MB のデータを読まないよう、規則が動いてから読む
  let index: Index | undefined;
  return {
    meta,
    create(context) {
      if (isServerOnly(context.sourceCode.ast)) return {};
      index ??= indexWebFeatures(load());
      const known = index;

      const firstKnown = (keys: string[]): Found | null => {
        for (const key of keys) {
          const availability = known.get(key);
          if (availability !== undefined) return { key, ...availability };
        }
        return null;
      };

      const report = (node: ESTree.Node, name: string, found: Found) => {
        context.report({
          node,
          messageId: 'limited',
          data: { name, key: found.key, feature: found.feature },
        });
      };

      return {
        'Program:exit'() {
          const { globalScope } = context.sourceCode.scopeManager;
          if (globalScope === null) return;
          // oxlint は Error や Symbol などの組み込みを定義の無い変数に解決し、through に入れない
          const references = [
            ...globalScope.through,
            ...globalScope.variables
              .filter((variable) => variable.defs.length === 0)
              .flatMap((variable) => variable.references),
          ];
          for (const { identifier } of references) {
            if (inTypePosition(identifier)) continue;
            let { name } = identifier;
            let node: ESTree.Node = identifier;
            const { parent } = identifier;
            if (
              windows.has(name) &&
              parent.type === 'MemberExpression' &&
              parent.object === identifier &&
              !parent.computed &&
              parent.property.type === 'Identifier'
            ) {
              name = parent.property.name;
              node = parent;
            }

            const global = firstKnown([
              `javascript.builtins.${name}`,
              `api.${name}`,
              `api.Window.${name}`,
            ]);
            if (global?.limited === true) {
              report(node, name, global);
              continue;
            }

            const member = node.parent;
            if (
              member.type !== 'MemberExpression' ||
              member.object !== node ||
              member.computed ||
              member.property.type !== 'Identifier'
            ) {
              continue;
            }
            const property = member.property.name;
            const singleton = singletons.get(name);
            const found = firstKnown([
              `javascript.builtins.${name}.${property}`,
              `api.${name}.${property}_static`,
              `api.${name}.${property}`,
              ...(singleton === undefined
                ? []
                : [`api.${singleton}.${property}`]),
            ]);
            if (found?.limited === true) {
              report(member, `${name}.${property}`, found);
            }
          }
        },
        JSXOpeningElement(node) {
          if (
            node.name.type !== 'JSXIdentifier' ||
            !/^[a-z]/.test(node.name.name)
          ) {
            return;
          }
          const tag = node.name.name;
          const namespace = namespaceOf(node);
          const element = firstKnown([`${namespace}.elements.${tag}`]);
          if (element?.limited === true) report(node.name, `<${tag}>`, element);

          for (const attribute of node.attributes) {
            if (
              attribute.type !== 'JSXAttribute' ||
              attribute.name.type !== 'JSXIdentifier'
            ) {
              continue;
            }
            const written = attribute.name.name;
            const bases = attributeNames(namespace, written).flatMap((name) => [
              `${namespace}.elements.${tag}.${name}`,
              `${namespace}.global_attributes.${name}`,
            ]);
            const value =
              attribute.value?.type === 'Literal'
                ? attribute.value.value
                : null;
            // BCD は input の type の値だけを `type_date` のように `_` でつなぐ
            const values =
              value === null
                ? []
                : bases.flatMap((base) => [
                    `${base}.${value}`,
                    `${base}_${value}`,
                  ]);
            const found = firstKnown([...values, ...bases]);
            if (found?.limited === true) {
              report(
                attribute,
                value === null
                  ? `<${tag} ${written}>`
                  : `<${tag} ${written}="${value}">`,
                found,
              );
            }
          }
        },
        VariableDeclaration(node) {
          const key = declarationKeys.get(node.kind);
          if (key === undefined) return;
          const found = firstKnown([key]);
          if (found?.limited === true) report(node, node.kind, found);
        },
      };
    },
  } satisfies Rule;
};
