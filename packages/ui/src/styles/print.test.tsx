/// <reference types="vite/client" />

import { COLOR_SCHEME_ATTRIBUTE } from '@k8ordo/contracts';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { commands } from 'vitest/browser';

import './index.css';

declare module 'vitest/browser' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
  interface BrowserCommands {
    emulateMedia: (options: { media: 'print' | null }) => Promise<void>;
  }
}

const root = document.documentElement;

// 値は書き写さず、画面で測った値と比べる
const darkTokenNames = () =>
  [...document.styleSheets]
    .flatMap((sheet) => Array.from(sheet.cssRules))
    .filter(
      (rule): rule is CSSStyleRule =>
        rule instanceof CSSStyleRule && rule.selectorText === ':root',
    )
    .flatMap((rule) =>
      [...rule.style].filter((name) =>
        rule.style.getPropertyValue(name).includes('light-dark('),
      ),
    );

// light-dark() は使った要素の color-scheme で決まるので、変数の文字列ではなく、
// 文字の色に使ったときの値を読む
const colorsOf = (names: string[]) => {
  const probe = document.createElement('div');
  document.body.append(probe);
  const colors = Object.fromEntries(
    names.map((name) => {
      probe.style.color = `var(${name})`;
      return [name, getComputedStyle(probe).color];
    }),
  );
  probe.remove();
  return colors;
};

const keepDarkInPrint = document.createElement('style');
keepDarkInPrint.textContent = `
  @media print {
    :root {
      color-scheme: light dark;
      print-color-adjust: exact;
    }
    [data-color-scheme='light'] {
      color-scheme: light;
    }
    [data-color-scheme='dark'] {
      color-scheme: dark;
    }
  }
`;

afterEach(async () => {
  // 固定より先に外す。固定を外してから外すと、Firefox は次の試験が dark に
  // 固定したとき、外した規則を当てたままにする
  keepDarkInPrint.remove();
  await commands.emulateMedia({ media: null });
  root.removeAttribute(COLOR_SCHEME_ATTRIBUTE);
});

// contrast は試験の中で切り替えず、プロジェクトが contextOptions で敷く（vite.config.ts）
const contrast = matchMedia('(prefers-contrast: more)').matches
  ? 'prefers-contrast: more'
  : '既定のコントラスト';

describe(`${contrast} で刷る`, () => {
  it('dark に固定していても、ダークの値を持つトークンはライトの色になる', async () => {
    const names = darkTokenNames();
    const light = colorsOf(names);
    root.setAttribute(COLOR_SCHEME_ATTRIBUTE, 'dark');

    await commands.emulateMedia({ media: 'print' });

    expect(names.length).toBeGreaterThan(40);
    expect(colorsOf(names)).toStrictEqual(light);
  });

  it('レイヤーの外で印刷の color-scheme の規則を書き直すと、dark に固定したページはダークの色のまま刷る', async () => {
    const names = darkTokenNames();
    const light = colorsOf(names);
    root.setAttribute(COLOR_SCHEME_ATTRIBUTE, 'dark');
    const dark = colorsOf(names);
    document.head.append(keepDarkInPrint);

    await commands.emulateMedia({ media: 'print' });

    expect(dark).not.toStrictEqual(light);
    expect(colorsOf(names)).toStrictEqual(dark);
  });
});

describe('刷るときの color-scheme', () => {
  it('dark に固定していても light になる', async () => {
    root.setAttribute(COLOR_SCHEME_ATTRIBUTE, 'dark');

    await commands.emulateMedia({ media: 'print' });

    expect(getComputedStyle(root).colorScheme).toBe('light');
  });
});
