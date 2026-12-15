import path from 'node:path';

import { build } from 'vite';
import type { Plugin } from 'vite';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import { cssTarget, lightningcssTargets } from './css-target';

// 配布物そのものを読む。CI はテストの前に組み、手元では pnpm build のあとに走らせる
const dist = path.resolve(import.meta.dirname, '../../dist');
const ENTRY = 'virtual:app';

const app: Plugin = {
  name: 'app',
  resolveId: (id) => (id === ENTRY ? `\0${ENTRY}` : undefined),
  load: (id) =>
    id === `\0${ENTRY}`
      ? [
          'styles/index.css',
          'components/navigation/side-nav/side-nav.css',
          'components/data-display/code-block/code-block.css',
        ]
          .map((file) => `import ${JSON.stringify(path.join(dist, file))};`)
          .join('\n')
      : undefined,
};

let css = '';

// lightningcss で組むと、CSS が変換と圧縮の 2 度 Lightning CSS を通るので、
// どちらの target が外れていても落ちる
beforeAll(async () => {
  const output = await build({
    configFile: false,
    logLevel: 'silent',
    root: dist,
    plugins: [app],
    css: {
      transformer: 'lightningcss',
      lightningcss: { targets: lightningcssTargets },
    },
    build: { cssTarget, write: false, rolldownOptions: { input: ENTRY } },
  });
  css = [output]
    .flat()
    .flatMap((result) => ('output' in result ? result.output : []))
    .flatMap((file) =>
      file.type === 'asset' && file.fileName.endsWith('.css')
        ? [String(file.source)]
        : [],
    )
    .join('\n');
}, 60_000);

describe('the stylesheets an application built for cssTarget and lightningcssTargets ships', () => {
  it('keep light-dark() as written, so a data-color-scheme below the root changes what it holds', () => {
    expect(css).toContain('light-dark(');
    expect(css).not.toContain('--lightningcss-light');
  });

  it('keep :dir() as written, so a direction set by dir is followed', () => {
    expect(css).toContain(':dir(rtl)');
    expect(css).not.toContain(':lang(');
  });

  it('keep & inside @scope as written, adding no specificity', () => {
    expect(css).toContain('@scope(&)');
    expect(css).not.toContain(':scope');
  });
});
