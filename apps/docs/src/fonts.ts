import { defineFonts } from '@k8ordo/framework/fonts';
import type { FontCut } from '@k8ordo/framework/fonts';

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

const SITE = {
  characters: TYPED + NOT_WRITTEN,
  charactersIn: [
    'src/**/*.{ts,tsx}',
    '../../packages/*/docs/**/*.md',
    '../../packages/*/src/i18n/*.ts',
    // /design.md のように、ページとしては開かれない文の字まで入れると、どのページも重くなる
    '!src/routes/**/route.ts',
  ],
} as const satisfies FontCut;

// 英数字と日本語の範囲を重ねると、英数字だけのページも日本語のファイルを読む。
// 英数字は OS の書体と幅が違い、あとから届くと行が動くので、先に頼む。日本語は届いても
// 幅がほとんど変わらず、大きいので、一緒に頼むと最初の表示が遅れる
const LATIN: FontCut = { ...SITE, range: 'U+0-2FFF', preload: true };
const JAPANESE: FontCut = { ...SITE, range: 'U+3000-FFEF' };

// ブラウザが指定なしで使う機能と、CSS が名指しする palt と tnum（tabular-nums）だけを残す。
// 絞らないと、名指ししない限り出ない旧字体などの字形も入り、Noto Sans JP ではそれが
// ファイルの 4 分の 1 を占める
const features = [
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

/*
 * フォントは自前で配る。外部への <link> を置くと、HTML を書き換える経路
 * （Cloudflare Fonts など）が <head> を差し替えてしまい、document 全体を
 * hydrate するこの構成では hydration mismatch になる。書き換える材料を
 * 持たなければ起きない。
 *
 * npm で配られているものは 1 つの書体が 100 を超えるファイルに分かれていて、
 * 1 つ届くたびにブラウザがページ全体を組み直す。そこで、サイトに出る字だけを
 * 切り出して読む。
 */
export default defineFonts([
  {
    family: 'M PLUS 2',
    source: './styles/fonts/m-plus-2.ttf',
    weight: 700,
    features,
    cuts: [LATIN, JAPANESE],
  },
  {
    family: 'Noto Sans JP',
    source: './styles/fonts/noto-sans-jp.ttf',
    weight: [400, 700],
    features,
    cuts: [LATIN, JAPANESE],
  },
  {
    family: 'JetBrains Mono',
    source:
      '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
    weight: [400, 700],
    features,
    cuts: [{ ...LATIN, preload: false }],
  },
]);
