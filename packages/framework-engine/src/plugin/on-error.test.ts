import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { onErrorModuleSource } from './on-error';

const roots: string[] = [];

afterEach(async () => {
  for (const root of roots.splice(0)) {
    await rm(root, { recursive: true, force: true });
  }
});

const app = async (...files: string[]): Promise<string> => {
  const root = await mkdtemp(path.join(tmpdir(), 'k8ordo-on-error-'));
  roots.push(root);
  await mkdir(path.join(root, 'src'));
  for (const file of files) await writeFile(path.join(root, 'src', file), '');
  return root;
};

const NONE = [
  'export const onClientError = null;',
  'export const onServerError = null;',
  'export const DocumentError = null;',
  '',
].join('\n');

describe('onErrorModuleSource', () => {
  it.each(['client', 'rsc'])(
    'names nothing in the %s environment for an application with none of the files',
    async (environment) => {
      const root = await app();
      expect(onErrorModuleSource(root, environment, 'server')).toBe(NONE);
    },
  );

  it('hands each environment the files of its own', async () => {
    const root = await app(
      'on-error.client.ts',
      'on-error.server.ts',
      'document-error.tsx',
    );
    const from = (name: string, file: string): string =>
      `export { default as ${name} } from "${root}/src/${file}";`;

    expect(onErrorModuleSource(root, 'client', 'server').split('\n')).toEqual([
      from('onClientError', 'on-error.client.ts'),
      'export const onServerError = null;',
      from('DocumentError', 'document-error.tsx'),
      '',
    ]);
    expect(onErrorModuleSource(root, 'rsc', 'server').split('\n')).toEqual([
      'export const onClientError = null;',
      from('onServerError', 'on-error.server.ts'),
      'export const DocumentError = null;',
      '',
    ]);
  });

  it('refuses src/on-error.server.ts under a static build, which answers no request', async () => {
    const root = await app('on-error.server.ts');
    expect(() => onErrorModuleSource(root, 'rsc', 'static')).toThrow(
      "framework: src/on-error.server.ts is told of what fails as a request is answered, and a static build answers none, so nothing would ever call it — this application wants mode: 'server'",
    );
  });
});
