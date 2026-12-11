import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, it } from 'vite-plus/test';

const outDir = path.resolve(import.meta.dirname, '../../dist/mcp-app');

it('App は外のファイルを読まない 1 枚の HTML にビルドされる', () => {
  expect(readdirSync(outDir)).toStrictEqual(['mcp-app.html']);
  const html = readFileSync(path.join(outDir, 'mcp-app.html'), 'utf8');
  // 埋め込んだ JS と CSS の中の文字列を、タグと読み違えないように除く
  const tags = html.replaceAll(
    /(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gu,
    '$1',
  );
  expect(tags.match(/<(script|style|link)\b[^>]*>/gu)).toStrictEqual([
    '<script type="module" crossorigin>',
    '<style rel="stylesheet" crossorigin>',
  ]);
});
