/**
 * Writes the fonts `src/styles/globals.css` reads into
 * `src/styles/fonts/generated/`, which is git-ignored.
 *
 *   node scripts/generate-fonts.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { cutSiteFonts } from './site-fonts.ts';

const outDir = fileURLToPath(
  new URL('../src/styles/fonts/generated/', import.meta.url),
);

const fonts = Object.entries(await cutSiteFonts());
await mkdir(outDir, { recursive: true });
for (const [name, font] of fonts) {
  await writeFile(join(outDir, name), font);
}
console.warn(
  `Cut ${String(fonts.length)} fonts into src/styles/fonts/generated/`,
);
