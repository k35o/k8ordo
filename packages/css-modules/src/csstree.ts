import patches from '@csstools/css-syntax-patches-for-csstree/dist/index.json' with { type: 'json' };
import * as csstree from 'css-tree';

// css-tree's bundled syntax data lags behind the platform; the csstools patches
// (the pair stylelint ships) teach the lexer newer syntax such as shape(),
// calc-size() and relative colors so that value checks do not misfire on them.
const syntax = csstree.fork({
  atrules: patches.next.atrules,
  properties: patches.next.properties,
  types: patches.next.types,
});

export const { lexer } = syntax;
export const parse = (
  text: string,
  options: csstree.ParseOptions,
): csstree.CssNode => syntax.parse(text, options);
export const generate = (node: csstree.CssNode): string =>
  syntax.generate(node);
export const { walk, find, ident, property, tokenize, tokenTypes } = csstree;
