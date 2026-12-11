import { readdirSync } from 'node:fs';
import path from 'node:path';

import { expect, it } from 'vite-plus/test';

it('App は、JS も CSS も中に入れた 1 枚の HTML にビルドされる', () => {
  const outDir = path.resolve(import.meta.dirname, '../../dist/mcp-app');
  expect(readdirSync(outDir)).toStrictEqual(['mcp-app.html']);
});
