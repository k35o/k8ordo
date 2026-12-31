/**
 * Writes `@k8ordo/ui/tokens`: the design tokens `src/styles/tokens.css`
 * declares, by name, each value as the CSS written there. The two sides of a
 * `light-dark()` are values of their own, and so are the overrides under
 * `prefers-contrast: more`.
 *
 *   dist/styles/tokens.mjs    export const tokens = { … }
 *   dist/styles/tokens.d.mts  its type, with the names of the tokens
 *
 * Runs after `vp pack` (`pnpm build`), which empties `dist/`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import postcss, { list } from 'postcss';
import type { ChildNode } from 'postcss';

const root = path.join(import.meta.dirname, '..');
const source = path.join(root, 'src', 'styles', 'tokens.css');
const outDir = path.join(root, 'dist', 'styles');

const tokens: Record<string, Record<string, string>> = {};

const read = (nodes: ChildNode[], light: string, dark: string): void => {
  for (const node of nodes) {
    // base レイヤーには color-scheme の規則だけがあり、トークンは無い
    if (
      node.type === 'comment' ||
      (node.type === 'atrule' && node.name === 'layer')
    ) {
      continue;
    }
    if (
      node.type === 'atrule' &&
      node.name === 'media' &&
      node.params === '(prefers-contrast: more)'
    ) {
      read(node.nodes ?? [], 'contrastMore', 'contrastMoreDark');
      continue;
    }
    if (node.type !== 'rule' || node.selector !== ':root') {
      throw node.error(
        'build-tokens: トークンは :root か、@media (prefers-contrast: more) の :root に書く',
      );
    }
    for (const declaration of node.nodes) {
      if (declaration.type !== 'decl') continue;
      const name = declaration.prop.slice('--'.length);
      const value = declaration.value.replaceAll(/\s+/gu, ' ');
      const sides = /^light-dark\((.+)\)$/u.exec(value)?.[1];
      const [lightValue = value, darkValue] =
        sides === undefined ? [] : list.comma(sides);
      tokens[name] ??= {};
      tokens[name][light] = lightValue;
      if (darkValue !== undefined) tokens[name][dark] = darkValue;
    }
  }
};

read(
  postcss.parse(readFileSync(source, 'utf8'), { from: source }).nodes,
  'value',
  'dark',
);

const names = Object.keys(tokens)
  .map((name) => `'${name}'`)
  .join(' | ');

writeFileSync(
  path.join(outDir, 'tokens.mjs'),
  `export const tokens = ${JSON.stringify(tokens)};\n`,
);
writeFileSync(
  path.join(outDir, 'tokens.d.mts'),
  `/** The values of a design token, each as CSS. */
export type Token = {
  /** The value, or its light side where \`dark\` is there. */
  value: string;
  /** The dark side, for a token declared with \`light-dark()\`. */
  dark?: string;
  /** The value under \`prefers-contrast: more\`, for a token overridden there. */
  contrastMore?: string;
  /** The dark side of that override, where it is a \`light-dark()\`. */
  contrastMoreDark?: string;
};
export declare const tokens: Readonly<Record<${names}, Token>>;
`,
);
