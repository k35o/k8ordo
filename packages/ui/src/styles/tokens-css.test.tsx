/// <reference types="vite/client" />

import { COLOR_SCHEME_ATTRIBUTE } from '@k8ordo/contracts';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { commands } from 'vitest/browser';

// 配布物そのものを読む。CI はテストの前に組み、手元では pnpm build のあとに走らせる
import tokensCss from '../../dist/styles/tokens.css?raw';

declare module 'vitest/browser' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
  interface BrowserCommands {
    emulateMedia: (options: { media: 'print' | null }) => Promise<void>;
  }
}

type Scheme = 'light' | 'dark';

const sheet = new CSSStyleSheet();
sheet.replaceSync(tokensCss);
const darkTokenNames = [...sheet.cssRules]
  .filter(
    (rule): rule is CSSStyleRule =>
      rule instanceof CSSStyleRule && rule.selectorText === ':root',
  )
  .flatMap((rule) =>
    [...rule.style].filter((name) =>
      rule.style.getPropertyValue(name).includes('light-dark('),
    ),
  );

// OS の配色は試験の中で切り替えず、プロジェクトが contextOptions で敷く（vite.config.ts）
const os: Scheme = matchMedia('(prefers-color-scheme: dark)').matches
  ? 'dark'
  : 'light';

const openPage = async (...styles: string[]): Promise<Window> => {
  const frame = document.createElement('iframe');
  const loaded = new Promise((resolve) => {
    frame.addEventListener('load', resolve, { once: true });
  });
  frame.srcdoc = `<!doctype html>${styles
    .map((css) => `<style>${css}</style>`)
    .join('')}`;
  document.body.append(frame);
  await loaded;
  const page = frame.contentWindow;
  if (!page) {
    throw new Error('ページを開けない');
  }
  expect(page.matchMedia('(prefers-color-scheme: dark)').matches).toBe(
    os === 'dark',
  );
  return page;
};

// light-dark() は使った要素の color-scheme で決まるので、変数の文字列ではなく、
// 文字の色に使ったときの値を読む
const colorsIn = (page: Window, parent: Element, colorScheme = '') => {
  const probe = page.document.createElement('div');
  probe.style.colorScheme = colorScheme;
  parent.append(probe);
  const colors = Object.fromEntries(
    darkTokenNames.map((name) => {
      probe.style.color = `var(${name})`;
      return [name, page.getComputedStyle(probe).color];
    }),
  );
  probe.remove();
  return colors;
};

// 値は書き写さず、color-scheme を自分で決めた要素が使う値を、それぞれの側の値にする
const sidesIn = (page: Window) => {
  const light = colorsIn(page, page.document.body, 'light');
  const dark = colorsIn(page, page.document.body, 'dark');
  // 2 つの側が同じなら、どちらの側になったかを比べても何も確かめない
  expect(darkTokenNames.length).toBeGreaterThan(40);
  expect(dark).not.toStrictEqual(light);
  return { light, dark };
};

afterEach(async () => {
  await commands.emulateMedia({ media: null });
  for (const frame of document.querySelectorAll('iframe')) {
    frame.remove();
  }
});

describe(`OS が ${os} のとき、tokens.css だけを読んだページ`, () => {
  it(`何も固定しなければ、OS に従って ${os} の側の色になる`, async () => {
    const page = await openPage(tokensCss);

    expect(colorsIn(page, page.document.body)).toStrictEqual(sidesIn(page)[os]);
  });

  it.each(['light', 'dark'] as const)(
    'html に %s を固定すると、OS にかかわらずその側の色になる',
    async (scheme) => {
      const page = await openPage(tokensCss);

      page.document.documentElement.setAttribute(
        COLOR_SCHEME_ATTRIBUTE,
        scheme,
      );

      expect(colorsIn(page, page.document.body)).toStrictEqual(
        sidesIn(page)[scheme],
      );
    },
  );

  it.each(['light', 'dark'] as const)(
    'html に何も固定しないとき、%s の島はその中だけが島の側の色になる',
    async (inner) => {
      const page = await openPage(tokensCss);
      const island = page.document.createElement('div');
      island.setAttribute(COLOR_SCHEME_ATTRIBUTE, inner);

      page.document.body.append(island);

      const sides = sidesIn(page);
      expect(colorsIn(page, island)).toStrictEqual(sides[inner]);
      expect(colorsIn(page, page.document.body)).toStrictEqual(sides[os]);
    },
  );

  it.each([
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const)(
    'html を %s に固定したとき、%s の島はその中だけが島の側の色になる',
    async (outer, inner) => {
      const page = await openPage(tokensCss);
      page.document.documentElement.setAttribute(COLOR_SCHEME_ATTRIBUTE, outer);
      const island = page.document.createElement('div');
      island.setAttribute(COLOR_SCHEME_ATTRIBUTE, inner);

      page.document.body.append(island);

      const sides = sidesIn(page);
      expect(colorsIn(page, island)).toStrictEqual(sides[inner]);
      expect(colorsIn(page, page.document.body)).toStrictEqual(sides[outer]);
    },
  );

  it('ページがレイヤーなしで :root { color-scheme: light } と書くと、OS にかかわらず明るい側の色になる', async () => {
    // tokens.css より先に書く。後に書くと、tokens.css の規則がレイヤーの外に
    // あっても順で勝ってしまい、レイヤーの中にあることを確かめない
    const page = await openPage(':root { color-scheme: light; }', tokensCss);

    expect(colorsIn(page, page.document.body)).toStrictEqual(
      sidesIn(page).light,
    );
  });

  it('刷るときは、何も固定しなくても明るい側の色になる', async () => {
    const page = await openPage(tokensCss);
    const { light } = sidesIn(page);

    await commands.emulateMedia({ media: 'print' });

    expect(colorsIn(page, page.document.body)).toStrictEqual(light);
  });

  it('刷るときは、dark に固定していても明るい側の色になる', async () => {
    const page = await openPage(tokensCss);
    const { light } = sidesIn(page);
    page.document.documentElement.setAttribute(COLOR_SCHEME_ATTRIBUTE, 'dark');

    await commands.emulateMedia({ media: 'print' });

    expect(colorsIn(page, page.document.body)).toStrictEqual(light);
  });
});
