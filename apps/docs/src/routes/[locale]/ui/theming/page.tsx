import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Rich } from '../../../../components/rich';
import { TokenCard } from '../../../../components/token-card';
import {
  BG_TOKENS,
  BORDER_TOKENS,
  BREAKPOINTS,
  FG_TOKENS,
  FONT_WEIGHTS,
  GROUP_TOKENS,
  LETTER_SPACINGS,
  LINE_HEIGHTS,
  PALETTE,
  PRIMARY_TOKENS,
  RADII,
  SECONDARY_TOKENS,
  SHADES,
  SHADOWS,
  SPACING_SCALE,
  TEXT_SIZES,
  Z_INDICES,
  lineHeightToNumber,
} from '../../../../theme/design-tokens';

import page from '../../../../styles/page.module.css';
import styles from '../../../../styles/pages/ui/theming.module.css';

const DARK = `document.documentElement.classList.add('dark');`;

const PRINT_CSS = `.deck {
  print-color-adjust: exact;
}`;

const PRINT_TSX = `<div className={clsx(styles.deck, 'print-as-shown')}>{slides}</div>`;

const CONTRAST = `.button[aria-pressed='true'] {
  background-color: var(--color-primary-bg-emphasize);

  @media (forced-colors: active) {
    background-color: var(--color-system-highlight);
    color: var(--color-system-highlight-text);
  }
}`;

const OVERRIDE = `:root {
  --color-primary-fg: var(--purple-800);
  --color-primary-bg: var(--purple-200);
  --color-primary-bg-subtle: var(--purple-50);
  --color-primary-bg-mute: var(--purple-100);
  --color-primary-bg-emphasize: var(--purple-300);
  --color-primary-border: var(--purple-500);
}

.dark {
  --color-primary-fg: var(--purple-300);
  --color-primary-bg: var(--purple-800);
  --color-primary-bg-subtle: var(--purple-950);
  --color-primary-bg-mute: var(--purple-900);
  --color-primary-bg-emphasize: var(--purple-700);
  --color-primary-border: var(--purple-500);
}`;

const OVERRIDE_VALUE = `:root {
  --color-primary-border: oklch(0.55 0.15 300);
}`;

const Z_INDEX_USAGE = {
  raised: 'Autocomplete, Combobox, RangeSlider',
  overlay: 'Popover, DropdownMenu, ListBox, Tooltip',
  modal: 'Dialog, Drawer, CommandPalette',
  toast: 'Toast',
} as const;

export default function Theming() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/ui`の色、余白、文字を決めるデザイントークンの一覧です。トークンはCSS変数なので、定義し直せばアプリの色に合わせられます。',
        en: 'The design tokens behind the colors, spacing and type of `@k8ordo/ui`. Each token is a CSS variable, so redefining it fits the library to your application.',
      })}
      path="/:locale/ui/theming"
    >
      <DocSection
        id="semantic"
        title={text({ ja: '用途別の色', en: 'Colors by purpose' })}
      >
        <p>
          <Rich>
            {text({
              ja: '文字と背景と線のように、用途で名前を付けた色です。ライトとダークで別の値を持ち、`dark`クラスで切り替わります。',
              en: 'Colors named for their purpose: text, backgrounds and borders. Each has a light and a dark value, and the `dark` class switches between them.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="foreground"
          title={text({ ja: '文字の色', en: 'Text' })}
        >
          <div className={styles.tokens}>
            {FG_TOKENS.map((token) => (
              <TokenCard key={token.name} token={token} />
            ))}
          </div>
        </DocSubsection>
        <DocSubsection
          id="background"
          title={text({ ja: '背景の色', en: 'Backgrounds' })}
        >
          <div className={styles.tokens}>
            {BG_TOKENS.map((token) => (
              <TokenCard key={token.name} token={token} />
            ))}
          </div>
        </DocSubsection>
        <DocSubsection
          id="border"
          title={text({ ja: '線の色', en: 'Borders' })}
        >
          <div className={styles.tokens}>
            {BORDER_TOKENS.map((token) => (
              <TokenCard key={token.name} token={token} type="border" />
            ))}
          </div>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="brand"
        title={text({ ja: 'ブランドの色', en: 'Brand colors' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`primary`はティール、`secondary`はシアンです。`group`の4色は、グラフの系列のように複数のデータを描き分けるときに使います。',
              en: '`primary` is teal and `secondary` is cyan. The four `group` colors tell data series apart, as in a chart.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="primary"
          title={text({ ja: '`primary`', en: '`primary`' })}
        >
          <div className={styles.tokens}>
            {PRIMARY_TOKENS.map((token) => (
              <TokenCard
                key={token.name}
                token={token}
                type={token.name.includes('border') ? 'border' : 'fill'}
              />
            ))}
          </div>
        </DocSubsection>
        <DocSubsection
          id="secondary"
          title={text({ ja: '`secondary`', en: '`secondary`' })}
        >
          <div className={styles.tokens}>
            {SECONDARY_TOKENS.map((token) => (
              <TokenCard
                key={token.name}
                token={token}
                type={token.name.includes('border') ? 'border' : 'fill'}
              />
            ))}
          </div>
        </DocSubsection>
        <DocSubsection
          id="group"
          title={text({ ja: '`group`', en: '`group`' })}
        >
          <div className={styles.tokens}>
            {GROUP_TOKENS.map((token) => (
              <TokenCard key={token.name} token={token} />
            ))}
          </div>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="palette"
        title={text({ ja: '基本の色', en: 'Base palette' })}
      >
        <div className={page.stack}>
          {PALETTE.map((family) => (
            <div className={styles.family} key={family.prefix}>
              <span className={styles.name}>{family.name}</span>
              <div className={styles.shades}>
                {SHADES.map((shade) => (
                  <div
                    className={styles.shade}
                    key={shade}
                    title={family.shades[shade]}
                  >
                    <div
                      className={styles.swatch}
                      style={{ backgroundColor: family.shades[shade] }}
                    />
                    <span className={styles.shadeName}>{shade}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p>
          <Rich>
            {text({
              ja: '10の色相に、50から950まで11段階の明るさがあります。グレー以外の色相は明るさの段階をそろえているので、段階が同じならコントラストもほぼ同じです。',
              en: 'Ten hues, each in eleven shades from 50 to 950. The hues other than gray share one lightness scale, so the same shade gives close to the same contrast.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'コンポーネントはこの色を直接使いません。上の用途別の色を通して使います。',
              en: 'Components never use these colors directly. They go through the colors by purpose above.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="customize"
        title={text({ ja: 'トークンの上書き', en: 'Overriding tokens' })}
      >
        <CodeBlock code={OVERRIDE} lang="css" title="app.css" />
        <CodeBlock code={OVERRIDE_VALUE} lang="css" title="app.css" />
        <p>
          <Rich>
            {text({
              ja: 'トークンは`:root`に、レイヤーの外で定義されています。`@k8ordo/ui`のスタイルシートより後に読み込むCSSで同じ名前を定義すると、上書きできます。',
              en: 'Tokens are declared on `:root`, outside any layer. Redefine a name in CSS loaded after the `@k8ordo/ui` stylesheet to override it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'トークンは、`--purple-200`のような名前の基本の色を参照しています。参照先を差し替えると、ブランドの色がまとめて変わります。参照の代わりに値をそのまま書いても構いません。',
              en: 'The tokens point at the base palette, named like `--purple-200`. Point them at another hue and the brand color changes as a whole. A literal value works as well as a reference.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハイコントラストの値は、`@media (prefers-contrast: more)`の中の`:root`で定義し直します。',
              en: 'High-contrast values are redefined on `:root` inside `@media (prefers-contrast: more)`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="typography"
        title={text({ ja: '文字', en: 'Typography' })}
      >
        <DocSubsection
          id="text-sizes"
          title={text({ ja: '文字の大きさ', en: 'Text sizes' })}
        >
          <div className={styles.panel}>
            <div className={styles.samples}>
              {TEXT_SIZES.map((size) => {
                const ratio = lineHeightToNumber(size.lineHeight);
                return (
                  <div className={styles.baselineRow} key={size.name}>
                    <code className={styles.tokenName}>{size.name}</code>
                    {/* min-w-0 がないと flex item の min-width:auto により
                        text-highlight(6rem) の見本幅がページ全体を押し広げる */}
                    <span
                      className={styles.sizeSample}
                      style={{ fontSize: size.fontSize, lineHeight: ratio }}
                    >
                      k8ordo
                    </span>
                    <span className={styles.endValue}>
                      {size.fontSize} / {Number(ratio.toFixed(3))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </DocSubsection>
        <DocSubsection
          id="font-weights"
          title={text({ ja: '文字の太さ', en: 'Font weights' })}
        >
          <div className={styles.panel}>
            <div className={styles.samples}>
              {FONT_WEIGHTS.map((weight) => (
                <div className={styles.baselineRow} key={weight.name}>
                  <code className={styles.tokenName}>{weight.name}</code>
                  <span
                    className={styles.sample}
                    style={{ fontWeight: weight.value }}
                  >
                    k8ordo
                  </span>
                  <span className={styles.endValue}>{weight.value}</span>
                </div>
              ))}
            </div>
          </div>
          <p>
            <Rich>
              {text({
                ja: '太さのトークンは`--font-weight-medium`と`--font-weight-bold`の2つです。`--font-weight-medium`は450で、一般的な500より細くしています。',
                en: 'There are two weight tokens, `--font-weight-medium` and `--font-weight-bold`. `--font-weight-medium` is 450, lighter than the usual 500.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="letter-spacing"
          title={text({ ja: '字間', en: 'Letter spacing' })}
        >
          <div className={styles.panel}>
            <div className={styles.samples}>
              {LETTER_SPACINGS.map((ls) => (
                <div className={styles.baselineRow} key={ls.name}>
                  <code className={styles.tokenName}>{ls.name}</code>
                  <span
                    className={styles.sample}
                    style={{ letterSpacing: ls.value }}
                  >
                    k8ordo
                  </span>
                  <span className={styles.endValue}>{ls.value}</span>
                </div>
              ))}
            </div>
          </div>
        </DocSubsection>
        <DocSubsection
          id="line-height"
          title={text({ ja: '行の高さ', en: 'Line height' })}
        >
          <div className={styles.panel}>
            <div className={styles.samples}>
              {LINE_HEIGHTS.map((lh) => (
                <div className={styles.row} key={lh.name}>
                  <code className={styles.tokenName}>{lh.name}</code>
                  <div
                    className={styles.paragraph}
                    style={{ lineHeight: lh.value }}
                  >
                    The quick brown fox jumps over the lazy dog. The quick brown
                    fox jumps over the lazy dog.
                  </div>
                  <span className={styles.value}>{lh.value}</span>
                </div>
              ))}
            </div>
          </div>
        </DocSubsection>
      </DocSection>

      <DocSection id="radius" title={text({ ja: '角丸', en: 'Corner radius' })}>
        <div className={styles.radii}>
          {RADII.map((radius) => (
            <div className={styles.specimen} key={radius.name}>
              <div
                className={styles.radiusBox}
                style={{ borderRadius: radius.value }}
              />
              <div className={styles.caption}>
                <code className={styles.name}>{radius.name}</code>
                <span className={styles.meta}>{radius.value}</span>
              </div>
            </div>
          ))}
        </div>
        <p>
          <Rich>
            {text({
              ja: '角丸は要素の役割で変えます。ボタンは`--radius-full`、入力欄とカードは`--radius-xl`、チェックボックスは`--radius-md`です。',
              en: 'The radius follows the element’s role: `--radius-full` for buttons, `--radius-xl` for inputs and cards, `--radius-md` for checkboxes.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="shadow" title={text({ ja: '影', en: 'Shadows' })}>
        <div className={styles.shadows}>
          {SHADOWS.map((shadow) => (
            <div className={styles.specimen} key={shadow.name}>
              <div
                className={styles.shadowBox}
                style={{ boxShadow: shadow.value }}
              />
              <div className={styles.caption}>
                <code className={styles.name}>{shadow.name}</code>
                <span className={styles.meta}>{shadow.value}</span>
              </div>
            </div>
          ))}
        </div>
        <p>
          <Rich>
            {text({
              ja: 'カードやポップオーバーに付ける影です。カードは`--shadow-sm`、モーダルとメニューは`--shadow-md`を使います。`--shadow-xl`以上の強い影は使いません。',
              en: 'Shadows for cards and popovers. Cards use `--shadow-sm`, and modals and menus use `--shadow-md`. `--shadow-xl` and anything heavier are never used.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="spacing" title={text({ ja: '余白', en: 'Spacing' })}>
        <div className={styles.panel}>
          <div className={styles.entries}>
            {SPACING_SCALE.map((space) => (
              <div className={styles.spacingRow} key={space.step}>
                <code className={styles.step}>{space.step}</code>
                <div className={styles.bar} style={{ width: space.px }} />
                <span className={styles.meta}>
                  {space.rem} ({space.px})
                </span>
              </div>
            ))}
          </div>
        </div>
        <p>
          <Rich>
            {text({
              ja: '余白の単位は`--spacing`の0.25rem（4px）です。`calc(var(--spacing) * 4)`のように段数を掛けて使います。`tailwind.css`では`p-4`や`gap-6`のクラスが、数字×0.25remの大きさになります。',
              en: 'The spacing unit is `--spacing`, 0.25rem (4px). Multiply it by the step you want, as in `calc(var(--spacing) * 4)`. With `tailwind.css`, a class such as `p-4` or `gap-6` is that number times 0.25rem.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="breakpoints"
        title={text({ ja: 'ブレイクポイント', en: 'Breakpoints' })}
      >
        <div className={styles.panel}>
          <div className={styles.entries}>
            {BREAKPOINTS.map((bp) => (
              <div className={styles.row} key={bp.name}>
                <code className={styles.breakpointName}>{bp.name}</code>
                <span className={styles.meta}>
                  ≥ {bp.px} ({bp.rem})
                </span>
              </div>
            ))}
          </div>
        </div>
        <p>
          <Rich>
            {text({
              ja: '画面の幅でレイアウトを切り替える境目です。メディアクエリは変数を読めないので、`@media (width >= 40rem)`のように値を書きます。`tailwind.css`では`sm:`のようなバリアントになります。',
              en: 'The widths at which a layout changes. A media query cannot read a variable, so write the value, as in `@media (width >= 40rem)`. With `tailwind.css` they are variants such as `sm:`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="z-index"
        title={text({ ja: '重なり順', en: 'Stacking order' })}
      >
        <div className={styles.panel}>
          <div className={styles.entries}>
            {Z_INDICES.map((z) => (
              <div className={styles.row} key={z.name}>
                <code className={styles.zIndexName}>z-{z.name}</code>
                <span className={styles.usage}>
                  {Z_INDEX_USAGE[z.name as keyof typeof Z_INDEX_USAGE]}
                </span>
                <span className={styles.value}>{z.value}</span>
              </div>
            ))}
          </div>
        </div>
        <p>
          <Rich>
            {text({
              ja: '表の`overlay`と`modal`の行のコンポーネントは、どれもブラウザのtop layerに開きます。top layerの中では開いた順に重なるので、この2つの値は効きません。',
              en: 'Every component in the `overlay` and `modal` rows of the table opens in the browser’s top layer. There, elements stack in the order they opened, so those two values have no effect.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`toast`が決めるのは、ページの中でのトーストの重なり順だけです。',
              en: '`toast` only orders toasts within the page.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="dark-mode"
        title={text({ ja: 'ダークモード', en: 'Dark mode' })}
      >
        <CodeBlock code={DARK} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`<html>`に`dark`クラスを付けると、ページ全体がダークの値に切り替わります。',
              en: 'Add the `dark` class to `<html>` to switch the whole page to the dark values.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'CSSの`color-scheme`プロパティも`.dark`の下で`dark`になり、スクロールバーやフォームのコントロールも暗く描かれます。`tailwind.css`では、`dark:`バリアントが`.dark`の下で効きます。',
              en: 'The CSS `color-scheme` property becomes `dark` under `.dark` too, so scrollbars and form controls are drawn dark. With `tailwind.css`, the `dark:` variant applies under `.dark`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'このクラスは`@k8ordo/ui`自身は付けません。k8ordoのアプリでは',
              en: '`@k8ordo/ui` never adds the class itself. In a k8ordo application, ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/color-scheme">
            @k8ordo/color-scheme
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'が最初の描画の前に付けます。',
              en: ' adds it before the first paint.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="print" title={text({ ja: '印刷', en: 'Printing' })}>
        <CodeBlock code={PRINT_CSS} lang="css" title="deck.module.css" />
        <CodeBlock code={PRINT_TSX} lang="tsx" title="deck.tsx" />
        <p>
          <Rich>
            {text({
              ja: '印刷では、`.dark`が付いていても、色のトークンと`color-scheme`がライトの値に戻ります。ブラウザは既定で背景を刷らないので、ダークの値のままでは白い紙に明るい文字が出ます。`tailwind.css`の`dark:`と`light:`のバリアントも、同じく切り替わります。',
              en: 'When printing, the color tokens and `color-scheme` go back to the light values even under `.dark`. Browsers leave backgrounds out by default, so the dark values would print light text on white paper. The `dark:` and `light:` variants of `tailwind.css` switch the same way.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '背景ごと刷るスライドのように、画面の配色のまま刷りたいときは、`print-as-shown`クラスを付けた要素を置きます。この要素を含む`.dark`は、印刷でもダークの値のままです。`<html>`に`dark`が付いていればページ全体がダークのままになるので、刷らない部分は隠します。背景を刷るには、`print-color-adjust: exact`も指定します。',
              en: 'To print in the scheme on screen, such as a slide deck printed with its backgrounds, add an element with the `print-as-shown` class. A `.dark` that contains it keeps the dark values in print. With `dark` on `<html>`, that is the whole page, so hide what you do not print. To print the backgrounds, set `print-color-adjust: exact` as well.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="high-contrast"
        title={text({ ja: 'ハイコントラスト', en: 'High contrast' })}
      >
        <CodeBlock
          code={CONTRAST}
          lang="css"
          title="toggle-button.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: '自分で作るUIでは、`@media (prefers-contrast: more)`と`@media (forced-colors: active)`で書き分けます。強制カラーではシステムカラーだけが残るので、選択状態は`--color-system-highlight`のようなシステムカラーのトークンで塗ります。`tailwind.css`では`contrast-more:`と`forced-colors:`のバリアントです。',
              en: 'In your own UI, write the two cases as `@media (prefers-contrast: more)` and `@media (forced-colors: active)`. Under forced colors only system colors apply, so paint a selected state with a system color token such as `--color-system-highlight`. With `tailwind.css`, they are the `contrast-more:` and `forced-colors:` variants.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'コンポーネントのスタイルシートはOSの設定に従います。`prefers-contrast: more`では、文字と線の色の背景とのコントラストが上がります。影だけで区切っていたカードやモーダルには線が付きます。`forced-colors: active`では、境界線とフォーカスリングと選択状態をシステムカラーで描きます。',
              en: 'The component stylesheet follows the OS settings. Under `prefers-contrast: more`, text and border colors gain contrast against their background, and cards and modals that relied on a shadow gain a border. Under `forced-colors: active`, borders, focus rings and selected states use system colors.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '境界やフォーカスリングを`box-shadow`だけで描かないでください。強制カラーでは影が消えます。要素を隠すときは`visibility: hidden`を使い、透明な文字色は使わないでください。強制カラーでは透明の色も塗られて見えます。',
                en: 'Do not draw a border or a focus ring with `box-shadow` alone, since forced colors remove shadows. To hide an element, use `visibility: hidden`, not a transparent text color. Under forced colors, a transparent color is painted too and shows.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
