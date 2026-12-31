import { realpathSync } from 'node:fs';
import { glob, readFile } from 'node:fs/promises';
import path from 'node:path';

import { CssSyntaxError } from 'postcss';

import { analyzeCss } from './css.ts';
import type { CssModuleAnalysis } from './css.ts';
import type { Diagnostic } from './diagnostic.ts';

export async function findCssModules(root: string): Promise<string[]> {
  const files = await Array.fromAsync(
    glob('src/**/*.module.css', { cwd: root, exclude: ['**/node_modules'] }),
  );
  // import の解決先と比べるので、リンクは実体のパスにする
  const real = files.map((file) => realpathSync(path.join(root, file)));
  return [...new Set(real)].toSorted();
}

type LoadedCssModules = {
  modules: CssModuleAnalysis[];
  diagnostics: Diagnostic[];
};

export async function loadCssModules(
  files: string[],
): Promise<LoadedCssModules> {
  const loaded = await Promise.all(
    files.map(async (file): Promise<LoadedCssModules> => {
      const source = await readFile(file, 'utf8');
      try {
        const analysis = analyzeCss(source, file);
        return { modules: [analysis], diagnostics: analysis.diagnostics };
      } catch (error) {
        if (!(error instanceof CssSyntaxError)) throw error;
        const { line = 1, column = 1, reason } = error;
        return {
          modules: [],
          diagnostics: [
            { file, line, column, rule: 'syntax', message: reason },
          ],
        };
      }
    }),
  );
  return {
    modules: loaded.flatMap(({ modules }) => modules),
    diagnostics: loaded.flatMap(({ diagnostics }) => diagnostics),
  };
}
