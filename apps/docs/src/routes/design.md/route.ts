import type { RouteContext } from '@k8ordo/framework';

import {
  BG_TOKENS,
  BORDER_TOKENS,
  BREAKPOINTS,
  FG_TOKENS,
  FONT_WEIGHTS,
  GROUP_TOKENS,
  INSET_SHADOWS,
  LETTER_SPACINGS,
  LINE_HEIGHTS,
  PALETTE,
  PRIMARY_TOKENS,
  RADII,
  SECONDARY_TOKENS,
  SHADES,
  SHADOWS,
  SPACING,
  TEXT_SIZES,
  WHITE,
  Z_INDICES,
  cssValueOf,
} from '../../theme/design-tokens';
import type { NamedScale, SemanticToken } from '../../theme/design-tokens';

// Token values come from design-tokens.ts; only the design rationale that
// does not exist in CSS is written here.
const SHADE_PURPOSE: Record<number, string> = {
  50: '最も薄い背景',
  100: '薄い背景',
  200: '控えめな背景',
  300: 'サポートカラー',
  400: '中間トーン',
  500: 'コアカラー',
  600: 'やや暗い',
  700: '暗いトーン',
  800: 'テキスト用（AAA on white）',
  900: '最も暗い',
  950: '反転背景・最暗部',
};

const FAMILY_ROLE: Record<string, string> = {
  gray: 'ニュートラル（sky blue tint・低彩度）',
  red: 'error',
  pink: 'group',
  purple: 'group',
  cyan: '**Secondary**',
  blue: 'info',
  teal: '**Primary**',
  green: 'success',
  yellow: 'warning',
  orange: '—',
};

const oklchParts = (s: string): [string, string, string] => {
  const inner = /^oklch\(([^)]*)\)/iu.exec(s.trim())?.[1] ?? '';
  const [l = '', c = '', h = ''] = inner.trim().split(/\s+/u);
  return [l, c, h];
};

const table = (headers: string[], rows: string[][]): string => {
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
  return `${head}\n${sep}\n${body}`;
};

// L is shared across every family by design, so gray's stands for all of them
const lightnessTable = (): string => {
  const [gray] = PALETTE;
  return table(
    ['Step', 'L', '意図'],
    SHADES.map((shade) => [
      String(shade),
      oklchParts(gray.shades[shade])[0],
      SHADE_PURPOSE[shade] ?? '',
    ]),
  );
};

const hueTable = (): string =>
  table(
    ['色相', 'H', '役割'],
    PALETTE.map((family) => [
      family.name,
      String(family.hue),
      FAMILY_ROLE[family.prefix] ?? '',
    ]),
  );

const paletteMatrix = (): string =>
  table(
    [
      'Step',
      ...PALETTE.map((family) => `${family.name}·${String(family.hue)}`),
    ],
    SHADES.map((shade) =>
      [String(shade)].concat(
        PALETTE.map((family) => {
          const [l, c] = oklchParts(family.shades[shade]);
          return `\`${l} ${c}\``;
        }),
      ),
    ),
  );

const semanticTable = (entries: readonly SemanticToken[]): string =>
  table(
    ['Token', 'Light', 'Dark'],
    entries.map(({ name, light, dark }) => [`\`${name}\``, light, dark]),
  );

const scaleTable = (
  headers: string[],
  entries: readonly NamedScale[],
  fmt: (name: string, value: string) => string[],
): string =>
  table(
    headers,
    entries.map(({ name, value }) => fmt(name, value)),
  );

const build = (): string => {
  const textRows = TEXT_SIZES.map(({ name, fontSize, lineHeight }) => [
    `\`--font-size-${name}\``,
    fontSize,
    String(lineHeight),
  ]);
  const zRows = Z_INDICES.map(({ name, value }) => [
    `\`--z-index-${name}\``,
    value,
  ]);

  return `${[
    `# k8ordo UI Design System`,

    `\`@k8ordo/ui\` のデザインシステム仕様。デザイントークン・タイポグラフィ・コンポーネントの単一の参照元です。人間にも LLM／エージェントにも読めるよう、\`https://ordo.k8o.me/design.md\` として配信しています（人向けの説明は \`https://ordo.k8o.me/ja/ui/styling\`）。

- パッケージ: \`@k8ordo/ui\`（npm, public）
- スタック: React + CSS Modules（@k8ordo/css-modules で検査）+ OKLCH カラー
- トークン定義の実体: \`packages/ui/src/styles/tokens.css\`（\`:root\` の CSS カスタムプロパティ）。データとしては \`@k8ordo/ui/tokens\`（名前ごとに値と、ダークなどのモードの値）

> 生の値やパレット（\`--teal-500\` 等）は使わず、常にセマンティックトークン（\`--color-primary-bg\` 等）を使います。トークンはダークモードで自動的に再マッピングされます。`,

    `## 原則`,

    `**「柔らかな余白と静かな洗練」** — 色の華やかさではなく、余白のゆとりと形の柔らかさで個性を出すミニマルなデザイン。

**「触れるものは柔らかく、読むものは端正に」**

- 触れる要素（Button, Input, Card）は柔らかく — 大きな角丸、ピル型、ゆったりしたパディング
- 情報を示す要素（Tabs, Breadcrumb, Table）は端正に — 構造を明確に

中核となる規範:

- **60-30-10** — 60% ニュートラル（グレー系）、30% サポート（\`--color-bg-subtle\` 等）、10% アクセント（primary）
- **穏やかな色** — パレットは OKLCH で鮮やかに保ちつつ、UI に出るトークンは抑えたトーンへマッピング
- **WCAG AAA** — fg / bg の組み合わせで 7:1 以上のコントラストを確保
- **静かな変化** — トランジションは 150–200ms、bounce / spring 系は使わない
- **余白で語る** — 余白の差で情報の関連度と階層を表現する
- **日本語最適化** — Noto Sans JP / M PLUS 2。Inter / Roboto / Open Sans は使わない`,

    `## カラー`,

    `### 設計

全色を OKLCH 色空間で定義。明度（L）を全色相で統一しているため、同じステップ番号同士のコントラストが揃う。Chroma は色相ごとに gamut 内で最適化。

明度スケール（全色相で共通）:`,
    lightnessTable(),

    `色相（H）と役割:`,
    hueTable(),

    `### 生パレット（OKLCH）

各セルは \`L C\`（H は色相表の通り）。\`--white: ${WHITE}\`。`,
    paletteMatrix(),

    `### セマンティックトークン

UI では必ず以下のトークンを使う（\`var(--color-fg-base)\` のように読む。\`tailwind.css\` では \`text-fg-base\`, \`bg-bg-subtle\`, \`border-border-mute\` のクラス）。Light / Dark はそのモードでエイリアスするパレット段階。

#### Foreground（テキスト）`,
    semanticTable(FG_TOKENS),
    `#### Background（サーフェス）`,
    semanticTable(BG_TOKENS),
    `#### Border`,
    semanticTable(BORDER_TOKENS),
    `#### Primary（Teal）`,
    semanticTable(PRIMARY_TOKENS),
    `#### Secondary（Cyan）`,
    semanticTable(SECONDARY_TOKENS),
    `#### Group（データ可視化）`,
    semanticTable(GROUP_TOKENS),

    `その他: \`--color-back-drop\`（\`${cssValueOf('color-back-drop')}\` オーバーレイ）, \`--color-system-*\`（強制カラーで塗るシステムの色）。`,

    `### ダークモード

OS の配色に従う（\`:root\` が \`color-scheme: light dark\`）。配色を固定するときは \`data-color-scheme="light"\` か \`"dark"\` を \`html\` かページの一部に付ける。色のトークンは \`:root\` の \`light-dark()\` で \`color-scheme\` に合った値になるため、トークンを読む CSS はダークを書き分けなくてよい。ライトだけのページは、自分の CSS で \`:root\` に \`color-scheme: light\` を書く。ダークモードは「ライトの反転」ではなく独立したトーンで設計する。`,

    `### やってはいけないこと

- グラデーション背景
- パレット色を直接使う（\`--teal-500\`）— セマンティックトークンを使う
- 透明度で状態表現 — 専用トークンを使う
- ホバーに \`--color-primary-bg\` — \`--color-bg-mute\` を使う
- 鮮やかな色を広範囲に使う（アクセントは小面積で）`,

    `## タイポグラフィ`,

    `### フォントファミリー

\`\`\`css
font-family: 'Noto Sans JP', 'M PLUS 2', sans-serif;
\`\`\`

トークン: \`--font-family-noto-sans-jp\`, \`--font-family-m-plus-2\`（読み込むアプリが定義する）。リセットの既定は \`--font-family-sans\` / \`--font-family-mono\`。日本語テキストが主体のため和文フォントを優先する。**Inter / Roboto / Open Sans は使わない。**`,

    `### サイズスケール

各サイズには対になる \`--line-height-<size>\` がある。地の文に混ぜる字は em の \`--font-size-code\` / \`--font-size-kbd\` / \`--font-size-callout\`。`,
    table(['Token', 'size', 'line-height'], textRows),

    `### ウェイト`,
    scaleTable(['Token', '値'], FONT_WEIGHTS, (n, v) => [
      `\`--font-weight-${n}\``,
      v,
    ]),
    `継承の既定 (400) も使用。600 や 800 は使わない。\`--font-weight-medium\` は **450**（一般の 500 より軽い）。1 画面で 3 種類を超えて使わない。`,

    `### 行間 / 字間`,
    scaleTable(['Token', '値'], LINE_HEIGHTS, (n, v) => [
      `\`--line-height-${n}\``,
      v,
    ]),
    scaleTable(['Token', '値'], LETTER_SPACINGS, (n, v) => [
      `\`--letter-spacing-${n}\``,
      v,
    ]),
    `本文は \`--line-height-relaxed\` 推奨。日本語を大文字にしたり字間を大きく広げたりしない。テキストにグラデーションをかけない。`,

    `## スペーシング・レイアウト

4px ベース（\`--spacing: ${SPACING}\`）。段数を掛けて使う（\`calc(var(--spacing) * 6)\`。\`tailwind.css\` では \`p-6\`）。em 基準の \`--spacing-em\`（0.25em）もある。`,

    `### パディング・余白の目安`,
    table(
      ['step', 'rem', 'px', '用途'],
      [
        ['1', '0.25rem', '4px', '最小単位'],
        ['2', '0.5rem', '8px', '近い要素'],
        ['4', '1rem', '16px', '標準余白 / コンパクトな padding'],
        ['6', '1.5rem', '24px', '標準 padding'],
        ['8', '2rem', '32px', 'ゆったり padding / セクション間'],
        ['10', '2.5rem', '40px', '大きなカード内'],
        ['12', '3rem', '48px', 'ページレベルの区切り'],
      ],
    ),
    `余白の差で関連度を表す（近い 2 段 / 標準 4 段 / セクション間 8 段 / ページ間 12 段）。カード間は 6 段、縦セクションは 8〜10 段。`,

    `### ブレークポイント`,
    scaleTable(
      ['Token', '値'],
      BREAKPOINTS.map(({ name, rem }) => ({ name, value: rem })),
      (n, v) => [`\`--breakpoint-${n}\``, v],
    ),
    `メディアクエリは変数を読めないので値を書く（\`@media (width >= 48rem)\`）。`,

    `### ページ構造

ページ背景を \`--color-bg-subtle\`（薄いグレー）にし、コンテンツを白カード（\`--color-bg-base\`）で浮かせる。すべてをカードに入れない — 余白と \`Separator\` で十分なことが多い。カードのネスト（Card in Card）はしない。

縦書きは \`writing-v\` / \`writing-h\` のクラス（\`styles.css\`）。どちらも \`--writing\` を設定し、自分の CSS は \`@container style(--writing: vertical)\` で読む。\`tailwind.css\` には \`grid-cols-auto-fill-*\` / \`grid-cols-auto-fit-*\`（レスポンシブ列）と \`vertical:\` の変種もある。`,

    `## 角丸`,
    scaleTable(['Token', '値'], RADII, (n, v) => [`\`--radius-${n}\``, v]),
    `要素の性格で使い分ける（「触れるものは柔らかく、読むものは端正に」）:

| 用途 | 角丸 |
| --- | --- |
| Button / Avatar / IconButton / Badge / Progress | \`--radius-full\`（ピル型） |
| Input / Textarea / Select / Card / CheckboxCard / RadioCard | \`--radius-xl\` |
| Alert / Dialog / Drawer | \`--radius-lg\` |
| Checkbox | \`--radius-md\` |`,

    `## エレベーション（シャドウ）

ふんわり柔らかい影で奥行きを表現する。\`--shadow-xl\` 以上は使わない。`,
    scaleTable(['Token', '値'], SHADOWS, (n, v) => [
      `\`--shadow-${n}\``,
      `\`${v}\``,
    ]),
    scaleTable(['Token', '値'], INSET_SHADOWS, (n, v) => [
      `\`--shadow-inset-${n}\``,
      `\`${v}\``,
    ]),
    `利用指針: Card（\`variant="shadow"\`）= \`--shadow-sm\` / Dialog・Drawer・Tooltip・Dropdown = \`--shadow-md\` / Button = なし / Card（\`variant="outline"\`）= 1px の \`--color-border-mute\` の線。フォーカスの輪も影のトークン（\`--shadow-ring-info\`）で、面の影と重ねるときは輪を先に書く。`,

    `## モーション

「静かな変化」を原則とする。

| タイミング | 用途 |
| --- | --- |
| 100ms | 即時フィードバック（ボタンプレス） |
| 150–200ms | 標準トランジション（ホバー、フォーカス） |
| 300ms | 開閉アニメーション（限度） |

- 基本は色のトランジションを \`--duration-fast\`（150ms）、\`--easing-out\` で（\`tailwind.css\` では \`transition-colors duration-150 ease-out\`）
- 長さは \`--duration-fast\` / \`--duration-moderate\`（200ms）/ \`--duration-slow\`（300ms）。\`--easing-out\` / \`--easing-in-out\` は Tailwind の曲線で、同名の CSS のキーワードとは違う
- **300ms を超えない。bounce / spring 系のイージングは使わない。**
- \`prefers-reduced-motion: reduce\` を尊重（アニメーションはすべて CSS で、各部品の CSS が \`@media (prefers-reduced-motion)\` で止める。Conversation の最下部へのスクロールは JS 側で instant に切り替える）

### インタラクティブ状態

| 状態 | スタイル |
| --- | --- |
| Hover | \`--color-bg-mute\` |
| Focus | \`:focus-visible\` で \`box-shadow: var(--shadow-ring-info)\` |
| Active | \`--color-bg-emphasize\` |
| Disabled | \`opacity: 0.5; cursor: not-allowed\` |
| Selected | \`--color-primary-bg-subtle\` |
| Error | \`--color-border-error\` + \`--color-fg-error\` |

フォーカスは必ず \`:focus-visible\`（\`:focus\` ではない）を使い、輪は \`--shadow-ring-info\` で統一。日付や時刻の \`<input>\` だけは \`:focus\` でも輪を出す（WebKit はフィールドの中のパーツがフォーカスを持つあいだ、フィールドを \`:focus-visible\` にしない）。

OS の \`prefers-contrast: more\` と \`forced-colors: active\` にはライブラリの CSS が従う。高コントラストでは文字と線のトークンが一段強くなり、影だけで縁取る面に線が付く。強制カラーでは境界線・フォーカスリング・選択状態をシステムカラー（\`--color-system-highlight\` / \`--color-system-canvas-text\`）で描く。自前の UI では、境界やフォーカスを \`box-shadow\` だけで描かず、透明な色で隠さない（強制カラーで塗られる。\`visibility: hidden\` を使う）。`,

    `## z-index`,
    table(['Token', '値'], zRows),

    `## コンポーネント

\`@k8ordo/ui\` から名前付きエクスポート。スタイルシートが必要で、\`useToast\` を使うならアプリの一番外側に \`ToastProvider\` を置く。
\`styles.css\` を 1 回読み込む（部品の CSS は部品が自分で読み込む）。Tailwind CSS 4 のプロジェクトは代わりに \`tailwindcss\` の後に \`tailwind.css\` を読み込むと、トークンを自分のマークアップのクラスとしても使える（\`@k8ordo/ui\` は Tailwind に依存しない）:

\`\`\`tsx
import '@k8ordo/ui/styles.css';
import { ToastProvider, Button, Card } from '@k8ordo/ui';

<ToastProvider>
  <App />
</ToastProvider>;
\`\`\`

### Buttons

- **Button** — \`size: 'sm'|'md'|'lg'\`, \`color: 'primary'|'secondary'|'base'\`, \`variant: 'solid'|'outline'|'skeleton'\`, \`width: 'fit'|'full'\`, \`startIcon\`, \`endIcon\`, \`disabled\`
- **IconButton** — \`label\`（必須・aria-label。ツールチップにもなる）, \`variant: 'skeleton'|'solid'\`（既定は skeleton。地を塗らない）, \`color: 'primary'|'secondary'|'base'\`（solid の地の色）, \`size\`
- **CopyButton** — \`value\`（文字列、または押したときに呼ぶ関数。Promise も可）, \`label\`, \`iconOnly\`, \`size\`。押すとアイコンがチェックに変わり、結果を読み上げる。コピーは IconButton と自前のクリップボード処理ではなくこれを使う
- リンクとして描画するときは Button / IconButton に \`href\` を渡すと \`<a>\` を描く。新しいタブで開くときは \`target\` ではなく \`openInNewTab\`（Anchor・Card と同じく \`rel\` と読み上げの文言を添える）。Next.js の \`Link\` などのリンク部品は \`renderAnchor\` で受け取った props を展開して描く
- 押したときの非同期処理は \`action\`（transition の中で走り、終わるまで保留を表示する）。続けて押す同期の更新は \`onClick\`
- スケルトンの Button は、押された状態・今のページを \`aria-pressed\` / \`aria-current\` で渡すと文字色が変わる。塗りと枠線のトグルは \`variant\` や \`color\` を状態で切り替える。Toolbar の中では、押した項目を Toolbar が濃い地で示し、文字は fg-base になる

### Data display

- **Accordion**（compound: \`Root\` / \`Item\`(\`defaultOpen?\`) / \`Button\`(\`level\`。その見出しの中にボタンを描く) / \`Panel\`）
- **Avatar** — \`src\` / \`name\`（イニシャル）/ \`fallback\`, \`size\`
- **Badge** — \`label\`, \`tone: 'neutral'|'info'|'success'|'warning'|'error'\`, \`variant: 'solid'|'outline'\`, \`size\`, \`interactive\`
- **Card** — \`width: 'full'|'fit'\`, \`variant: 'shadow'|'outline'\`, \`href\` / \`renderAnchor\` / \`openInNewTab\`（カード全体がリンク）, \`action\`（カード全体がボタン）, \`interactive\`（見た目だけ）
- **Carousel**（compound: \`Root\`(\`label\`, \`slideSize: 'full'|'lg'|'md'|'sm'\`) / \`Slide\`(\`label?\`)）— スクロールスナップと前後ボタン。自動再生なし
- **Code** — \`children: string\`, \`previewColors?\`（インラインコード。\`previewColors\` を渡すと、\`oklch()\` などの色の値に色見本が付く）
- **Heading** — \`level: 'h1'..'h6'\`（必須）, \`id?\`, \`lineClamp?\`
- **Kbd** — \`children: string\`（1 キー 1 要素。組み合わせは並べる）, \`label?\`（記号キーの読み上げ）
- **Prose** — Markdown / MDX が描いた本文の組版を戻す入れ物。クラスの無い素の要素だけを組み、部品は自分の見た目のまま（日本語向け: 広い行間、em は傍点、縦書きは段落頭を 1 字下げ）
- **Table**（compound: \`Root\` / \`Caption\` / \`Head\` / \`Body\` / \`Row\` / \`HeaderCell\` / \`Cell\` / \`EmptyState\`(\`colSpan\` + EmptyState の props)）。セルの \`align\` は論理方向の \`'start'|'center'|'end'\`。見出しの行は表を囲むスクロールの上端に残る（縦書きを除く）ので、自前で sticky にしない
- **DataTable** — 制御型（\`sort\` / \`sortChangeAction\`、\`selectedIds\` / \`selectedIdsChangeAction\`、\`hiddenColumnIds\` / \`onHiddenColumnIdsChange\`）。並べ替えはせず、渡された順に描く。列は \`{ id, header, cell, align?, sortable?, hideable? }\`
- **Tree** — \`items\`（\`{ id, label, icon?, children? }\` の木）, \`label\`、\`expandedIds\` / \`selectedId\` は制御も非制御も可。WAI-ARIA tree のキーボード操作

### Feedback

- **Alert** — \`tone: 'info'|'success'|'warning'|'error'\`, \`message: string | string[]\`
- **EmptyState** — \`title\`（必須）, \`description?\`, \`icon?\`, \`action?\`（空のリスト・表・検索結果に置く）
- **Progress** — \`value\`, \`max\`（必須）, \`min?\`, \`label?\`
- **Skeleton** — \`shape: 'rect'|'circle'\`, \`size\`, \`animate\`
- **Spinner** — \`size\`, \`label?\`（aria-live）
- **Toast** — \`ToastProvider\` + \`useToast()\`（\`open(tone, message, options?)\` は id を返す / \`close(id)\` / \`closeAll()\`）

### Form

ラベルは入力の上に配置。エラーは入力直下に \`--color-fg-error\`、\`--font-size-sm\` で。バリデーションは送信時が基本。

- **FormControl** — フィールドのラッパー。\`label\`（必須）, \`labelAs?: 'label'|'group'\`（Radio などのグループは \`'group'\`）, \`helpText?\`, \`errorText?\`, \`required?\`, \`renderInput\`
- **TextField** / **Textarea** / **PasswordInput** / **NumberField** — テキスト系入力
- **Select** / **Combobox** — \`options\` ベースの選択（Combobox は入力で絞り込み、\`multiple\` で複数）
- **Checkbox** / **CheckboxGroup** / **CheckboxCard** — 複数選択
- **Radio** / **RadioCard** — 単一選択（\`options\` ベース）
- **Switch** — \`label\`（必須）, controlled \`checked: boolean\`
- **Slider** — \`min\`/\`max\`/\`step\`, controlled \`value\`
- **FileField**（compound: \`Root\` / \`Trigger\` / \`ItemList\`）
- **Form** — \`<form>\` ラッパー

状態 prop は \`disabled\` / \`invalid\` / \`required\`、controlled は \`value\`（Checkbox / Switch は \`checked\`）+ \`changeAction\`（transition の中で呼ばれ、返した Promise を待つ間は \`aria-busy\`。打鍵やドラッグで流れ続ける値と開閉の知らせは \`onChange\`）、uncontrolled は \`defaultValue\` / \`defaultChecked\`。

### Layout

- **Stack** — フレックスレイアウト
- **Grid** — グリッドレイアウト
- **Separator** — \`color: 'base'|'mute'|'subtle'\`, \`orientation: 'horizontal'|'vertical'\`

### Navigation

- **Anchor** — テキストリンク。\`openInNewTab\` を渡したときだけ新しいタブで開き、アイコンと読み上げ専用の「新しいタブで開きます」を添える。URL が別のサイトでも、渡さなければ同じタブで開く。\`href\`, \`openInNewTab?\`, \`renderAnchor?\`（\`kind\` は同じタブで開くホストの無い URL なら \`internal\`、ホストのある URL か \`openInNewTab\` なら \`external\`）
- **Breadcrumb**（compound: \`List\` / \`Item\` / \`Link\`(\`current?\`、ほかの \`<a>\` の属性も渡る) / \`Separator\`）
- **Pagination** — \`totalPages\`、\`value\`（制御）か \`defaultValue\`（非制御）、\`changeAction\`。ページは 1 から数える
- **SideNav**（compound: \`Root\`(\`label\`) / \`Group\`(\`title\`) / \`Link\`(\`href\`, \`current?\`, \`renderAnchor?\`)）— 今のページを傍線で示す
- **TableOfContents** — \`items\`（\`{ id, label, children? }\` の木）, \`label?\`。見出しの scroll-margin を読み取り位置にして今の見出しを示す
- **Tabs**（compound: \`Root\`(\`defaultSelectedId\`、制御するなら \`selectedId\` と \`changeAction\`) / \`List\` / \`Tab\` / \`Panel\`）。パネルは選択の遅延値で入れ替わり、Tabs が付ける transition の種類（\`tabs\`、\`tabs-forward\` / \`tabs-backward\`）のときだけ少しずれて入る

### Overlays

- **Dialog** — \`title\`（h2 の見出しと閉じるボタン）か \`label\`, \`description?\`, \`role?: 'dialog'|'alertdialog'\`, \`isOpen?\`/\`defaultOpen?\`/\`onChange?(isOpen)\`, \`side: 'center'|'bottom'\`（\`DialogSide\`）。onChange はダイアログ自身が開閉したときだけ呼ばれ（\`isOpen\` を変えたときは呼ばれない）、閉じても子は残る
- **Drawer** — \`title\` か \`label\`, \`description?\`, \`isOpen?\`/\`defaultOpen?\`/\`onChange?(isOpen)\`, \`side: 'left'|'right'\`（\`DrawerSide\`）
- **Popover**（compound: \`Root\` / \`Trigger\` / \`Content\`、\`placement\`。いつも dialog で、\`Content\` は \`label\` を名前にして面（地・角丸・影）を描く。余白は中身で作る）
- **Tooltip**（compound: \`Root\` / \`Trigger\` / \`Content\`、\`placement\`）
- **DropdownMenu**（compound: \`Root\`(\`placement\`) / \`Trigger\`(\`label\`, \`icon?\`, \`iconOnly?\`, \`size\`, \`variant\`, \`color\`。\`iconOnly\` は \`icon\` だけのボタンで \`label\` を読み上げの名前にする) / \`Content\` / \`Item\`(\`label\` と \`onAction\`、またはリンクなら \`href\`) / \`RadioGroup\`(\`label\`, \`value\` / \`defaultValue\`, \`changeAction\`) / \`RadioItem\`(\`label\`, \`value\`)）

### Icons

アイコンは \`size\` prop を受け取る（\`'xs'|'sm'|'md'|'lg'|'xl'|'2xl'|'3xl'\`、デフォルト \`md\`）。\`xs\`=12px, \`sm\`=16px, \`md\`=24px, \`lg\`=32px, \`xl\`=40px, \`2xl\`=48px, \`3xl\`=56px。向きや状態は形ごとのアイコンを選ぶ（\`ChevronDownIcon\`, \`TriangleAlertIcon\`）。\`@k8ordo/ui/icons\` から import する（root には無い）。名前は用途でなく形で付く（\`XIcon\`, \`BookmarkIcon\`）。ロゴは持たないので、自分の絵は \`BaseIcon\` の上に描く。

### Providers

- **ToastProvider** — \`useToast\` を使うアプリの一番外側で 1 回。Dialog と Drawer の中の \`useToast\` は、その \`<dialog>\` の中にトーストを出す`,

    `## ボイス

- 簡潔で端正な日本語。誇張やマーケティング的な装飾を避ける
- 状態・操作は明確に（「保存する」「キャンセル」のように動作を示す）
- 色だけに頼らず、アイコンやテキストを併用して状態を伝える`,

    `## インストール

\`\`\`bash
npm install @k8ordo/ui
\`\`\`

\`\`\`tsx
// トークン、リセット、レイヤーの順。部品の CSS は部品が自分で読み込む
import '@k8ordo/ui/styles.css';
// Tailwind CSS 4 のプロジェクトは代わりに、CSS で @import 'tailwindcss'; の後に
// @import '@k8ordo/ui/tailwind.css'; を書く（トークンを自分のマークアップのクラスとしても使える）
import { ToastProvider } from '@k8ordo/ui';
\`\`\`

- Docs: <https://ordo.k8o.me>
- npm: \`@k8ordo/ui\``,
  ].join('\n\n')}\n`;
};

export function GET(_context: RouteContext<'/design.md'>) {
  return new Response(build(), {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
