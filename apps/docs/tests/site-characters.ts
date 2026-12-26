import { glob, readFile } from 'node:fs/promises';
import path from 'node:path';

import fonts from '../src/fonts.ts';

const root = path.resolve(import.meta.dirname, '..');

/** Every character `src/fonts.ts` cuts the site's fonts to. */
export const siteCharacters = async (): Promise<ReadonlySet<string>> => {
  const cuts = fonts.flatMap((font) => font.cuts);
  const patterns = [
    ...new Set(cuts.flatMap(({ charactersIn = [] }) => charactersIn)),
  ];
  const files: string[] = [];
  for await (const file of glob(
    patterns.filter((pattern) => !pattern.startsWith('!')),
    {
      cwd: root,
      exclude: patterns
        .filter((pattern) => pattern.startsWith('!'))
        .map((pattern) => pattern.slice(1)),
    },
  )) {
    files.push(file);
  }
  const texts = await Promise.all(
    files.map((file) => readFile(path.join(root, file), 'utf8')),
  );
  return new Set(
    [...cuts.map(({ characters = '' }) => characters), ...texts].join(''),
  );
};
