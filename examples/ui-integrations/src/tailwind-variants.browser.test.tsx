import { afterEach, describe, expect, it } from 'vite-plus/test';
import { commands } from 'vitest/browser';

import './styles.css';

declare module 'vitest/browser' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
  interface BrowserCommands {
    emulateMedia: (options: {
      colorScheme?: 'light' | 'dark';
      media?: 'print' | null;
    }) => Promise<void>;
  }
}

type Scheme = 'light' | 'dark';

const root = document.documentElement;
const islands: HTMLElement[] = [];

const sideOf = (scheme: Scheme) => ({
  dark: scheme === 'dark',
  light: scheme === 'light',
});

const variantsIn = (parent: Element) => {
  const dark = document.createElement('div');
  dark.className = 'dark:hidden';
  const light = document.createElement('div');
  light.className = 'light:hidden';
  parent.append(dark, light);
  const applied = {
    dark: getComputedStyle(dark).display === 'none',
    light: getComputedStyle(light).display === 'none',
  };
  dark.remove();
  light.remove();
  return applied;
};

const variantsOn = (element: HTMLElement) => {
  element.className = 'dark:hidden';
  const dark = getComputedStyle(element).display === 'none';
  element.className = 'light:hidden';
  const light = getComputedStyle(element).display === 'none';
  element.className = '';
  return { dark, light };
};

const island = (scheme: Scheme) => {
  const element = document.createElement('div');
  element.dataset.colorScheme = scheme;
  document.body.append(element);
  islands.push(element);
  return element;
};

afterEach(async () => {
  delete root.dataset.colorScheme;
  for (const element of islands.splice(0)) {
    element.remove();
  }
  // null はエミュレートをやめ、WebKit は手元の OS の配色に戻る。Playwright の
  // コンテキストの既定の light に戻す
  await commands.emulateMedia({ colorScheme: 'light', media: null });
});

describe.each(['light', 'dark'] as const)('OS が %s のとき', (os) => {
  it('html に何も固定しなければ、OS の側の変種だけが効く', async () => {
    await commands.emulateMedia({ colorScheme: os });

    expect(variantsIn(document.body)).toStrictEqual(sideOf(os));
  });

  it.each(['light', 'dark'] as const)(
    'html を %s に固定すると、その側の変種だけが効く',
    async (scheme) => {
      await commands.emulateMedia({ colorScheme: os });
      root.dataset.colorScheme = scheme;

      expect(variantsIn(document.body)).toStrictEqual(sideOf(scheme));
    },
  );

  it.each(['light', 'dark'] as const)(
    'html に何も固定しなくても、%s の島の中とその島自身では島の側の変種だけが効く',
    async (inner) => {
      await commands.emulateMedia({ colorScheme: os });
      const element = island(inner);

      expect(variantsIn(element)).toStrictEqual(sideOf(inner));
      expect(variantsOn(element)).toStrictEqual(sideOf(inner));
      expect(variantsIn(document.body)).toStrictEqual(sideOf(os));
    },
  );

  it.each([
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const)(
    'html を %s に固定しても、%s の島の中とその島自身では島の側の変種だけが効く',
    async (outer, inner) => {
      await commands.emulateMedia({ colorScheme: os });
      root.dataset.colorScheme = outer;
      const element = island(inner);

      expect(variantsIn(element)).toStrictEqual(sideOf(inner));
      expect(variantsOn(element)).toStrictEqual(sideOf(inner));
      expect(variantsIn(document.body)).toStrictEqual(sideOf(outer));
    },
  );

  it('刷るときは、dark に固定していても light: だけが効く', async () => {
    await commands.emulateMedia({ colorScheme: os, media: 'print' });
    root.dataset.colorScheme = 'dark';
    const element = island('dark');

    expect(variantsIn(document.body)).toStrictEqual({
      dark: false,
      light: true,
    });
    expect(variantsIn(element)).toStrictEqual({ dark: false, light: true });
  });
});
