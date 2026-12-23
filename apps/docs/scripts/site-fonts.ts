import { glob, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import subsetFont from 'subset-font';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const fontsDir = fileURLToPath(
  new URL('../src/styles/fonts/', import.meta.url),
);

const PAGE_TEXTS = [
  'apps/docs/src/**/*.{ts,tsx}',
  'packages/*/docs/**/*.md',
  'packages/*/src/i18n/*.ts',
];

// /design.md のように、ページとしては開かれない文の字まで入れると、どのページも重くなる
const NOT_PAGES = ['apps/docs/src/routes/**/route.ts'];

const codePoints = (first: number, last: number): string =>
  Array.from({ length: last - first + 1 }, (_, index) =>
    String.fromCodePoint(first + index),
  ).join('');

// デモの入力欄には、サイトの文に無い字も打たれる。漢字は打たれうる数が多く、入れると
// どのページも重くなるので、英数字とかなだけを入れて、漢字は見る人の OS の書体に任せる
const TYPED = codePoints(0x20, 0x7e) + codePoints(0x30_41, 0x30_ff);

// ページに出るのに、ソースには字のまま書かれないもの。改行しない空白はエスケープで書き、
// 曜日はカレンダーが Intl で作る。﹅ は Prose の傍点、•（Chrome と Safari）と
// ●（Windows と Linux の Firefox）はパスワードの伏せ字で、ブラウザが描く
const NOT_WRITTEN = '\u00A0日月火水木金土﹅•●';

export const siteCharacters = async (): Promise<ReadonlySet<string>> => {
  const characters = new Set(TYPED + NOT_WRITTEN);
  for await (const path of glob(PAGE_TEXTS, {
    cwd: root,
    exclude: NOT_PAGES,
  })) {
    for (const character of await readFile(join(root, path), 'utf8')) {
      characters.add(character);
    }
  }
  return characters;
};

// ブラウザが指定なしで使う機能と、CSS が名指しする palt と tnum（tabular-nums）だけを残す。
// 絞らないと、名指ししない限り出ない旧字体などの字形も入り、Noto Sans JP ではそれが
// ファイルの 4 分の 1 を占める
const FEATURES = [
  'calt',
  'ccmp',
  'halt',
  'kern',
  'liga',
  'locl',
  'mark',
  'mkmk',
  'palt',
  'rvrn',
  'tnum',
  'vert',
  'vhal',
  'vkrn',
  'vrt2',
];

const cut = (
  font: Buffer,
  characters: string,
  variationAxes?: Record<string, number | { min: number; max: number }>,
): Promise<Buffer> =>
  subsetFont(font, characters, {
    targetFormat: 'woff2',
    variationAxes,
    keepFeatures: FEATURES,
    // 13 はライセンスの記載、14 はその URL。指定しないと切り出したファイルから消えるが、
    // OFL は配るフォントにも残すことを求めている
    preserveNameIds: [13, 14],
  });

export const cutSiteFonts = async (): Promise<
  Readonly<Record<string, Buffer>>
> => {
  const characters = [...(await siteCharacters())];
  // globals.css の unicode-range も、ここで 2 つに分ける
  const latin = characters.filter((character) => character < '\u3000').join('');
  const japanese = characters
    .filter((character) => character >= '\u3000')
    .join('');

  const heading = await readFile(join(fontsDir, 'm-plus-2.ttf'));
  const body = await readFile(join(fontsDir, 'noto-sans-jp.ttf'));
  const code = await readFile(
    fileURLToPath(
      import.meta
        .resolve('@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'),
    ),
  );
  const bold = { wght: 700 };
  const regularToBold = { wght: { min: 400, max: 700 } };

  return {
    'm-plus-2-latin.woff2': await cut(heading, latin, bold),
    'm-plus-2-japanese.woff2': await cut(heading, japanese, bold),
    // 太さの範囲を狭めると、フォントの平均の字幅が 3 分の 2 に計算し直され、幅の指定が
    // 無い入力欄が縮む。狭めても 1KB しか減らないので、ここだけ元の範囲のままにする
    'noto-sans-jp-latin.woff2': await cut(body, latin),
    'noto-sans-jp-japanese.woff2': await cut(body, japanese, regularToBold),
    'jetbrains-mono.woff2': await cut(code, latin, regularToBold),
  };
};
