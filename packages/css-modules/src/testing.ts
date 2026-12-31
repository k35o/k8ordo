import {
  mkdir,
  mkdtemp,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import postcss from 'postcss';

import { baselineFrom } from './baseline.ts';
import { globalCssFrom } from './global.ts';
import type { GlobalCss } from './global.ts';

const PACKAGE = path.resolve(import.meta.dirname, '..');

/** For the tests of every other rule: nothing is of limited availability. */
export const NO_BASELINE = baselineFrom({});

export const GLOBAL = '/project/src/global.css';

export function globalCssOf(
  css: string,
  { checked = true, conditional = false } = {},
): GlobalCss {
  const root = postcss.parse(css, { from: GLOBAL });
  return globalCssFrom([{ file: GLOBAL, root, checked, conditional }]);
}

export const tsconfig = (options: object = {}): string =>
  JSON.stringify({
    compilerOptions: {
      module: 'preserve',
      target: 'esnext',
      jsx: 'preserve',
      strict: true,
    },
    contentMappers: [{ package: '@k8ordo/css-modules' }],
    ...options,
  });

const created: string[] = [];

/** Write files into a fresh directory, where the package is installed, and return its real path. */
export async function createFiles(
  files: Record<string, string>,
): Promise<string> {
  // macOS の一時ディレクトリはリンクで、診断は実体のパスで返る
  const root = await realpath(
    await mkdtemp(path.join(tmpdir(), 'css-modules-')),
  );
  created.push(root);
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  const scope = path.join(root, 'node_modules/@k8ordo');
  await mkdir(scope, { recursive: true });
  await symlink(PACKAGE, path.join(scope, 'css-modules'), 'dir');
  return root;
}

/** `createFiles` with a `tsconfig.json` that lists the content mapper, unless the files hold one. */
export const createProject = (files: Record<string, string>): Promise<string> =>
  createFiles({ 'tsconfig.json': tsconfig(), ...files });

export async function removeCreated(): Promise<void> {
  await Promise.all(
    created
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
}
