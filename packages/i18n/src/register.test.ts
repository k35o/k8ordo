import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vite-plus/test';

const tsc = path.join(
  path.dirname(
    createRequire(import.meta.url).resolve('typescript/package.json'),
  ),
  'bin/tsc',
);
const i18nIndex = fileURLToPath(new URL('index.ts', import.meta.url));

// このパッケージのテストは Register に locale を登録していて、その登録は
// コンパイル全体に効く。未登録のアプリの型は、別のプロジェクトとして tsc に
// かけてエラー文で見る
/** What `tsc` reports about the application's own file, line by line. */
const diagnosticsOf = async (source: string): Promise<string[]> => {
  const dir = await mkdtemp(path.join(tmpdir(), 'i18n-register-'));
  try {
    await writeFile(path.join(dir, 'app.ts'), source);
    await writeFile(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'esnext',
          module: 'esnext',
          moduleResolution: 'bundler',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: [],
          paths: { '@k8ordo/i18n': [i18nIndex] },
        },
        files: ['app.ts'],
      }),
    );
    const stdout = await new Promise<string>((resolve) => {
      execFile(
        process.execPath,
        [tsc, '-p', dir, '--pretty', 'false'],
        (_error, output) => {
          resolve(output);
        },
      );
    });
    // パッケージのソースが読む import.meta.env の型はここに無いので、アプリの
    // 診断だけ見る
    const lines: string[] = [];
    let ours = false;
    for (const line of stdout.split('\n')) {
      if (!line.startsWith(' ')) ours = line.includes('app.ts(');
      if (ours && line !== '') {
        lines.push(
          line.startsWith(' ') ? line : line.slice(line.indexOf('app.ts(')),
        );
      }
    }
    return lines;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

const UNREGISTERED =
  '"@k8ordo/i18n: no locale set is registered; declare Register.locale, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig"';
const NOT_LITERAL =
  '"@k8ordo/i18n: Register.locale is not a literal union; register LocaleOf<typeof locales>"';

describe('an application that registers no locale', () => {
  it('is told why at a text() call and where a locale is compared', async () => {
    const output = await diagnosticsOf(`
import { text } from '@k8ordo/i18n';
import type { RegisteredLocale } from '@k8ordo/i18n';

export const home = () => text({ ja: 'ホーム', en: 'Home' });
export const isJa = (locale: RegisteredLocale): boolean => locale === 'ja';
`);
    expect(output).toStrictEqual([
      `app.ts(5,34): error TS2353: Object literal may only specify known properties, and 'ja' does not exist in type 'Readonly<Record<${UNREGISTERED}, string | ReactElement<unknown, string | JSXElementConstructor<...>>>>'.`,
      `app.ts(6,60): error TS2367: This comparison appears to be unintentional because the types '${UNREGISTERED}' and '"ja"' have no overlap.`,
    ]);
  }, 60_000);
});

describe('a registered locale that is not a union of literals', () => {
  it.each([['string'], [`'ja' | \`en-\${string}\``]])(
    'is refused, as %s',
    async (locale) => {
      const output = await diagnosticsOf(`
import { text } from '@k8ordo/i18n';

declare module '@k8ordo/i18n' {
  interface Register { locale: ${locale} }
}

export const home = () => text({ ja: 'ホーム' });
`);
      expect(output).toStrictEqual([
        `app.ts(8,34): error TS2353: Object literal may only specify known properties, and 'ja' does not exist in type 'Readonly<Record<${NOT_LITERAL}, string | ReactElement<unknown, string | JSXElementConstructor<any>>>>'.`,
      ]);
    },
    60_000,
  );
});
