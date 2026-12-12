import { text } from '@k8ordo/i18n';

import type { NavCategory, NavItem } from './nav-types';

type Page = Omit<NavItem, 'name'> & {
  /** The export the page documents, when it is not named after one. */
  component?: string;
};

export const pages = {
  Accordion: {
    path: '/:locale/ui/components/accordion',
    description: () =>
      text({
        ja: '開閉できる節です。見出しを押すと本文が開きます。`<details>`でレンダーするので、JavaScriptが動く前にも開きます。`Accordion.Button`は`<summary>`の中に`level`の見出しをレンダーします。',
        en: 'A collapsible section. Pressing its heading opens the body. It is drawn as a `<details>`, so it opens before JavaScript runs. `Accordion.Button` draws a heading of the given `level` inside the `<summary>`.',
      }),
  },
  Alert: {
    path: '/:locale/ui/components/alert',
    description: () =>
      text({
        ja: '操作の結果やアプリの状態を知らせます。表示されるとスクリーンリーダーが読み上げます。',
        en: 'Reports the result of an action or the state of the application. A screen reader announces it when it appears.',
      }),
  },
  Anchor: {
    path: '/:locale/ui/components/anchor',
    description: () =>
      text({
        ja: 'テキストのリンクです。`https://`や`//`で始まる外部のリンクは新しいタブで開き、アイコンと読み上げ専用の「新しいタブで開きます」が付きます。',
        en: 'A text link. An external link, one starting with `https://` or `//`, opens in a new tab with an icon and visually hidden “opens in a new tab” wording.',
      }),
  },
  Autocomplete: {
    path: '/:locale/ui/components/autocomplete',
    description: () =>
      text({
        ja: '決まった候補から複数を選ぶ入力欄です。選んだものはタグで並び、1つずつ外せます。',
        en: 'A field for picking several options from a fixed list. The choices show as tags that can be removed one by one.',
      }),
  },
  Avatar: {
    path: '/:locale/ui/components/avatar',
    description: () =>
      text({
        ja: 'ユーザーの画像です。画像が無いときは、`fallback`の文字かアイコンを出します。',
        en: 'A user’s picture. Without an image it shows the `fallback` text or an icon.',
      }),
  },
  Badge: {
    path: '/:locale/ui/components/badge',
    description: () =>
      text({
        ja: '状態や分類を示す小さなラベルです。`tone`で状態の色が決まります。',
        en: 'A small label for a status or a category. `tone` picks the status color.',
      }),
  },
  Breadcrumb: {
    path: '/:locale/ui/components/breadcrumb',
    description: () =>
      text({
        ja: '現在のページまでの階層を示すパンくずリストです。',
        en: 'A breadcrumb trail showing the path to the current page.',
      }),
  },
  Button: {
    path: '/:locale/ui/components/button',
    description: () =>
      text({
        ja: 'クリックで操作を実行するボタンです。`color`と`variant`で見た目を選びます。',
        en: 'A button that runs an action on click. `color` and `variant` set its look.',
      }),
  },
  Calendar: {
    path: '/:locale/ui/components/calendar',
    description: () =>
      text({
        ja: '月の表から日付を1つ選ぶカレンダーです。値は`YYYY-MM-DD`で、フォームには何も送りません。',
        en: 'A month grid for picking one day. The value is `YYYY-MM-DD`, and it submits nothing to a form.',
      }),
  },
  Callout: {
    path: '/:locale/ui/components/callout',
    description: () =>
      text({
        ja: '本文の中に置く注記です。補足や落とし穴を、段落やコードを含めて書けます。',
        en: 'A note inside the content. It holds a tip or a pitfall, with paragraphs and code.',
      }),
  },
  Card: {
    path: '/:locale/ui/components/card',
    description: () =>
      text({
        ja: '内容をまとめるカードです。デフォルトは影の付いた見た目で、`bg-subtle`のページに置くことを想定しています。',
        en: 'A card that groups content. By default it has a shadow, meant for a `bg-subtle` page.',
      }),
  },
  Carousel: {
    path: '/:locale/ui/components/carousel',
    description: () =>
      text({
        ja: 'スクロールスナップで1枚ずつ止まるスライドと、前後のボタンです。自動再生はありません。',
        en: 'Slides that snap one at a time as they scroll, with previous and next buttons. There is no autoplay.',
      }),
  },
  Checkbox: {
    path: '/:locale/ui/components/checkbox',
    description: () =>
      text({
        ja: 'チェックボックスです。ラベルは`label`で渡し、`changeAction`は`checked`を受け取ります。',
        en: 'A checkbox. The label goes in `label`, and `changeAction` receives `checked`.',
      }),
  },
  CheckboxCard: {
    path: '/:locale/ui/components/checkbox-card',
    description: () =>
      text({
        ja: '選択肢をカードで見せる複数選択です。説明や図を添えて、選択肢を大きく見せたいときに使います。',
        en: 'A multi-select whose options are cards. Use it when each option carries a description or a visual.',
      }),
  },
  CheckboxGroup: {
    path: '/:locale/ui/components/checkbox-group',
    description: () =>
      text({
        ja: '複数のチェックボックスを、1つの配列の値として扱うグループです。',
        en: 'A group of checkboxes whose selection is one array value.',
      }),
  },
  Code: {
    path: '/:locale/ui/components/code',
    description: () =>
      text({
        ja: 'インラインのコードです。文中のAPI名やファイル名に使います。',
        en: 'Inline code. Use it for an API name or a file name in a sentence.',
      }),
  },
  CodeBlock: {
    path: '/:locale/ui/components/code-block',
    description: () =>
      text({
        ja: 'サーバーでハイライトし、コピーのボタンを添えたコードブロックです。入口は`@k8ordo/ui/code-block`です。',
        en: 'A code block highlighted on the server, with a copy button. Its entry is `@k8ordo/ui/code-block`.',
      }),
  },
  ColorPicker: {
    path: '/:locale/ui/components/color-picker',
    description: () =>
      text({
        ja: '色を`#rrggbb`で選ぶ入力欄です。色相と彩度、明度のつまみと、見本から選べます。',
        en: 'A field for picking a color as `#rrggbb`, with hue, saturation and lightness sliders and swatches.',
      }),
  },
  Combobox: {
    path: '/:locale/ui/components/combobox',
    description: () =>
      text({
        ja: '候補から1つを選ぶ入力欄です。`multiple`を付けると複数を選べて、選んだものはタグで並びます。入力した文字で候補を絞り込むか、`search`でサーバーに問い合わせます。',
        en: 'A field for picking one option, or several with `multiple`, shown as tags. Typing filters the options, or `search` asks a server for them.',
      }),
  },
  CommandPalette: {
    path: '/:locale/ui/components/command-palette',
    description: () =>
      text({
        ja: '入力した文字でコマンドを絞り込み、キーボードだけで実行するパレットです。',
        en: 'A palette that filters commands as you type and runs them from the keyboard.',
      }),
  },
  ContextMenu: {
    path: '/:locale/ui/components/context-menu',
    description: () =>
      text({
        ja: '右クリックした位置に開くメニューです。ファイルの行のように、要素ごとの操作を出すときに使います。',
        en: 'A menu that opens where the user right-clicks. Use it for actions on one item, such as a file row.',
      }),
  },
  CopyButton: {
    path: '/:locale/ui/components/copy-button',
    description: () =>
      text({
        ja: 'テキストをクリップボードにコピーし、コピーしたことを示すボタンです。',
        en: 'A button that copies text to the clipboard and shows that it did.',
      }),
  },
  DataTable: {
    path: '/:locale/ui/components/data-table',
    description: () =>
      text({
        ja: '並べ替えと行の選択、列の表示切り替えができる表です。状態はすべて呼び出し側が持ちます。',
        en: 'A table with sorting, row selection and column visibility. Every piece of state is yours.',
      }),
  },
  DatePicker: {
    path: '/:locale/ui/components/date-picker',
    description: () =>
      text({
        ja: '日付の入力欄と、ポップオーバーで開くカレンダーの組み合わせです。',
        en: 'A date input with a calendar that opens in a popover.',
      }),
  },
  Dialog: {
    path: '/:locale/ui/components/dialog',
    description: () =>
      text({
        ja: '画面の中央か下から開くモーダルのダイアログです。`title`は閉じるボタンの付いた見出しになり、ダイアログの名前になります。',
        en: 'A modal dialog that opens in the center or from the bottom of the screen. `title` becomes a heading with a close button, and names the dialog.',
      }),
  },
  Drawer: {
    path: '/:locale/ui/components/drawer',
    description: () =>
      text({
        ja: '画面の端から出るパネルです。ナビゲーションや補助の操作を、ページを離れずに出すときに使います。開閉は`Dialog`と同じで、`renderTrigger`のボタンはJavaScriptが動く前にも開きます。',
        en: 'A panel that slides in from the edge of the screen. Use it for navigation or secondary actions without leaving the page. It opens and closes like `Dialog`: the `renderTrigger` button opens it before JavaScript runs.',
      }),
  },
  DropdownMenu: {
    path: '/:locale/ui/components/dropdown-menu',
    description: () =>
      text({
        ja: 'ボタンから開くメニューです。項目は`label`と`onAction`で作り、`href`を渡すとリンクになります。`SubMenu`で入れ子にできます。JavaScriptが動く前にもメニューは開き、`href`の項目はたどれます。',
        en: 'A menu that opens from a button. Each item has a `label` and an `onAction`, or an `href` to make it a link. `SubMenu` nests one. The menu opens before JavaScript runs, and an item with an `href` can be followed.',
      }),
  },
  EmptyState: {
    path: '/:locale/ui/components/empty-state',
    description: () =>
      text({
        ja: 'リストや表、検索の結果が空のときの表示です。その旨と、次にできる操作を示します。',
        en: 'What a list, a table or a search shows when it has nothing. It says so and offers the next action.',
      }),
  },
  FileField: {
    path: '/:locale/ui/components/file-field',
    description: () =>
      text({
        ja: 'ファイルを選ぶ入力欄です。選ぶボタンとドロップ領域、選んだファイルの一覧を組み合わせて作ります。',
        en: 'A file field, composed from a trigger, a dropzone and the list of chosen files.',
      }),
  },
  Form: {
    path: '/:locale/ui/components/form',
    description: () =>
      text({
        ja: '`<form>`のラッパーです。`action`にServer ActionかURLを渡して送信します。',
        en: 'A wrapper for `<form>`. `action` takes a Server Action or a URL.',
      }),
  },
  FormControl: {
    path: '/:locale/ui/components/form-control',
    description: () =>
      text({
        ja: '入力欄にラベルとヘルプ、エラーの表示を付けるラッパーです。入力欄は`renderInput`でレンダーします。`Radio`のようなグループには`labelAs="group"`を付け、ラベルをグループの名前にします。Client Componentではないので、Server Componentからも`renderInput`を渡せます。',
        en: 'A wrapper that gives a field its label, help text and error text. The field itself is drawn in `renderInput`. For a group such as `Radio`, `labelAs="group"` makes the label the group’s name. It is not a Client Component, so a Server Component can pass it `renderInput` too.',
      }),
  },
  Grid: {
    path: '/:locale/ui/components/grid',
    description: () =>
      text({
        ja: 'CSSグリッドで子要素を並べます。列数を固定するか、`auto-fill`と`auto-fit`で幅に合わせます。',
        en: 'Lays children out on a CSS grid, with a fixed column count or `auto-fill` / `auto-fit`.',
      }),
  },
  Heading: {
    path: '/:locale/ui/components/heading',
    description: () =>
      text({
        ja: '見出しです。`level`で`h1`から`h6`の要素を選びます。',
        en: 'A heading. `level` picks the element, `h1` to `h6`.',
      }),
  },
  IconButton: {
    path: '/:locale/ui/components/icon-button',
    description: () =>
      text({
        ja: 'アイコンだけのボタンです。`label`が必須で、ツールチップと読み上げの名前になります。',
        en: 'A button that shows only an icon. `label` is required, and becomes its tooltip and accessible name.',
      }),
  },
  Icons: {
    path: '/:locale/ui/components/icons',
    description: () =>
      text({
        ja: '`@k8ordo/ui/icons`のアイコンの一覧です。どれも`aria-hidden`の`<svg>`で、名前は周りのボタンなどが持ちます。アイコンの名前は、用途でなく形から付けています。',
        en: 'The icons in `@k8ordo/ui/icons`. Each is an `aria-hidden` `<svg>`, and the control around it carries the name. An icon is named for the shape it draws, not for a use.',
      }),
    component: 'CheckIcon',
  },
  Kbd: {
    path: '/:locale/ui/components/kbd',
    description: () =>
      text({
        ja: 'キーボードのキーを1つ、キーキャップの形で表示します。ショートカットの説明に使います。',
        en: 'One keyboard key, drawn as a key cap. Use it when describing a shortcut.',
      }),
  },
  ListBox: {
    path: '/:locale/ui/components/list-box',
    description: () =>
      text({
        ja: 'ボタンを押すと開く一覧から1つを選びます。1ページの件数のように、フォームの外で設定を選ぶときに使います。',
        en: 'A list that opens from a button, for picking one option. Use it for a setting outside a form, such as items per page.',
      }),
  },
  NumberField: {
    path: '/:locale/ui/components/number-field',
    description: () =>
      text({
        ja: '数値の入力欄です。矢印キーと増減のボタンで`step`ずつ変わり、空のときの値は`null`です。',
        en: 'A number field. Arrow keys and the stepper buttons change it by `step`, and an empty field is `null`.',
      }),
  },
  Pagination: {
    path: '/:locale/ui/components/pagination',
    description: () =>
      text({
        ja: '前後のボタンと現在の位置だけのページ送りです。ページ番号の一覧はありません。',
        en: 'Paging with previous and next buttons and the current position. There is no list of page numbers.',
      }),
  },
  PasswordInput: {
    path: '/:locale/ui/components/password-input',
    description: () =>
      text({
        ja: '表示と非表示を切り替えるボタンの付いた、パスワードの入力欄です。',
        en: 'A password field with a show/hide toggle.',
      }),
  },
  Popover: {
    path: '/:locale/ui/components/popover',
    description: () =>
      text({
        ja: 'トリガーの要素の近くに開くパネルです。いつも`role="dialog"`で開き、`label`が名前になります。地と角丸と影は`Popover.Content`が付けるので、中身の余白は中に置く要素で作ります。位置はCSS Anchor Positioningで決めます。トリガーは`popovertarget`で開くので、JavaScriptが動く前にも開きます。',
        en: 'A panel that opens next to its trigger. It always opens as `role="dialog"`, named by `label`. `Popover.Content` draws the ground, the corners and the shadow, so the padding comes from what you put inside. CSS Anchor Positioning places it. The trigger opens it with `popovertarget`, so it opens before JavaScript runs.',
      }),
  },
  Progress: {
    path: '/:locale/ui/components/progress',
    description: () =>
      text({
        ja: '進み具合を示すバーです。`value`を省くと、進み具合が分からない表示になります。',
        en: 'A progress bar. Leave `value` out when how far along it is cannot be known.',
      }),
  },
  Prose: {
    path: '/:locale/ui/components/prose',
    description: () =>
      text({
        ja: 'MarkdownやMDXから変換したHTMLに、本文の組版を戻すコンテナです。記事の本文を包みます。',
        en: 'A container that puts the typesetting of body text back into HTML rendered from Markdown or MDX. Wrap an article’s body in it.',
      }),
  },
  Radio: {
    path: '/:locale/ui/components/radio',
    description: () =>
      text({
        ja: 'ラジオボタンのグループです。選択肢は`options`に渡し、`changeAction`は選んだ`value`を受け取ります。',
        en: 'A group of radio buttons. Pass the options to `options`; `changeAction` receives the chosen `value`.',
      }),
  },
  RadioCard: {
    path: '/:locale/ui/components/radio-card',
    description: () =>
      text({
        ja: '選択肢をカードで見せる単一選択です。説明や図を添えて、選択肢を大きく見せたいときに使います。',
        en: 'A single-select whose options are cards. Use it when each option carries a description or a visual.',
      }),
  },
  RangeSlider: {
    path: '/:locale/ui/components/range-slider',
    description: () =>
      text({
        ja: '2つのつまみで範囲を選ぶスライダーです。価格の下限と上限のように、1組の値を選ぶときに使います。',
        en: 'A slider with two thumbs for picking a range. Use it for a pair of values, such as a minimum and a maximum price.',
      }),
  },
  ResizablePanels: {
    path: '/:locale/ui/components/resizable-panels',
    description: () =>
      text({
        ja: '仕切りをドラッグするか矢印キーで動かして、2枚のパネルの大きさを分けます。',
        en: 'Two panes split by a divider that the user drags or moves with the arrow keys.',
      }),
  },
  Select: {
    path: '/:locale/ui/components/select',
    description: () =>
      text({
        ja: '選択肢から1つを選ぶ`<select>`です。選択肢は`options`に`{ value, label }`で渡します。',
        en: 'A `<select>` for choosing one option. Pass the options to `options` as `{ value, label }`.',
      }),
  },
  Separator: {
    path: '/:locale/ui/components/separator',
    description: () =>
      text({
        ja: '区切りの線です。節の間や、横に並んだ要素の間に置きます。',
        en: 'A dividing rule. Put it between sections, or between items in a row.',
      }),
  },
  SideNav: {
    path: '/:locale/ui/components/side-nav',
    description: () =>
      text({
        ja: '見出しごとにまとめたリンクのサイドナビです。現在のページは傍線で示します。',
        en: 'Side navigation with links grouped under titles. The current page is marked with a bar.',
      }),
  },
  Skeleton: {
    path: '/:locale/ui/components/skeleton',
    description: () =>
      text({
        ja: '読み込み中の内容の代わりに置くプレースホルダーです。',
        en: 'A placeholder for content that has not loaded yet.',
      }),
  },
  Slider: {
    path: '/:locale/ui/components/slider',
    description: () =>
      text({
        ja: 'つまみが1つのスライダーです。音量のように、範囲の中の1つの値を選ぶときに使います。',
        en: 'A single-thumb slider. Use it for one value within a range, such as a volume.',
      }),
  },
  Spinner: {
    path: '/:locale/ui/components/spinner',
    description: () =>
      text({
        ja: '読み込み中を示すスピナーです。',
        en: 'A spinner that shows something is loading.',
      }),
  },
  Stack: {
    path: '/:locale/ui/components/stack',
    description: () =>
      text({
        ja: '子要素を縦か横に、同じ間隔で並べます。`gap`は間隔のトークンから選びます。',
        en: 'Lays children out in a row or a column with equal gaps. `gap` comes from the spacing tokens.',
      }),
  },
  Stepper: {
    path: '/:locale/ui/components/stepper',
    description: () =>
      text({
        ja: '手順のステップを順に並べ、完了したステップと現在のステップを示します。複数の画面に分かれたフォームの進み具合に使います。',
        en: 'The steps of a process in order, marking the completed ones and the current one. Use it to show progress through a multi-step form.',
      }),
  },
  Switch: {
    path: '/:locale/ui/components/switch',
    description: () =>
      text({
        ja: 'オンとオフを切り替えるスイッチです。設定の切り替えのように、すぐに反映される項目に使います。',
        en: 'A switch between on and off. Use it for a setting that takes effect right away.',
      }),
  },
  Table: {
    path: '/:locale/ui/components/table',
    description: () =>
      text({
        ja: '`<table>`の意味を保ったまま、横にはみ出す幅をスクロールできる表です。',
        en: 'A table that keeps `<table>` semantics and scrolls sideways when it overflows.',
      }),
  },
  TableOfContents: {
    path: '/:locale/ui/components/table-of-contents',
    description: () =>
      text({
        ja: 'ページの目次です。今読んでいる見出しを示します。',
        en: 'The table of contents of a page. It marks the heading being read.',
      }),
  },
  Tabs: {
    path: '/:locale/ui/components/tabs',
    description: () =>
      text({
        ja: 'タブで内容を切り替えます。パネルはタブのある側から少しずれて入れ替わり、キーボード操作はWAI-ARIAのtabsに従います。',
        en: 'Switches content with tabs. Panels slide in a little from the side of their tab, and the keyboard follows the WAI-ARIA tabs pattern.',
      }),
  },
  Textarea: {
    path: '/:locale/ui/components/textarea',
    description: () =>
      text({
        ja: '複数行のテキストの入力欄です。`autoResize`を付けると、高さが入力に合わせて変わります。',
        en: 'A multi-line text field. With `autoResize`, its height follows the text.',
      }),
  },
  TextField: {
    path: '/:locale/ui/components/text-field',
    description: () =>
      text({
        ja: '1行のテキストの入力欄です。`type`を渡すと、メールアドレスや日付などブラウザの入力欄になります。',
        en: 'A single-line text field. Pass `type` to get the browser’s own input for an email address, a date, and so on.',
      }),
  },
  Toast: {
    path: '/:locale/ui/components/toast',
    description: () =>
      text({
        ja: '画面の下に一時的に出る通知です。`useToast`の`open`で表示します。',
        en: 'A notification that appears briefly at the bottom of the screen. Show one with `open` from `useToast`.',
      }),
    component: 'ToastProvider',
  },
  Toolbar: {
    path: '/:locale/ui/components/toolbar',
    description: () =>
      text({
        ja: '矢印キーで移動するボタンのまとまりです。エディタの書式のボタンのように、関連する操作を1か所に並べるときに使います。',
        en: 'A group of buttons that the arrow keys move between. Use it for a row of related actions, such as an editor’s formatting buttons.',
      }),
  },
  Tooltip: {
    path: '/:locale/ui/components/tooltip',
    description: () =>
      text({
        ja: 'ホバーとフォーカスで補足を出すツールチップです。',
        en: 'A tooltip that shows a hint on hover and focus.',
      }),
  },
  Tree: {
    path: '/:locale/ui/components/tree',
    description: () =>
      text({
        ja: '枝を開閉できる階層の一覧です。ファイルツリーやアウトラインに使い、キーボード操作はWAI-ARIAのtreeに従います。',
        en: 'A hierarchy whose branches open and close, for a file tree or an outline. The keyboard follows the WAI-ARIA tree pattern.',
      }),
  },
} as const satisfies Record<string, Page>;

export type ComponentNavName = keyof typeof pages;

// Keyed by the folder under `@k8ordo/ui`'s `src/components/`, in sidebar order.
export const categoryTitles = {
  buttons: () => text({ ja: 'Buttons', en: 'Buttons' }),
  navigation: () => text({ ja: 'Navigation', en: 'Navigation' }),
  form: () => text({ ja: 'Forms', en: 'Forms' }),
  'data-display': () => text({ ja: 'Data Display', en: 'Data Display' }),
  feedback: () => text({ ja: 'Feedback', en: 'Feedback' }),
  overlays: () => text({ ja: 'Overlays', en: 'Overlays' }),
  layout: () => text({ ja: 'Layout', en: 'Layout' }),
  icons: () => text({ ja: 'Icons', en: 'Icons' }),
} as const satisfies Record<string, () => string>;

export type ComponentCategory = keyof typeof categoryTitles;

/**
 * The pages grouped by category. Plain strings, so a Server Component can
 * work them out from the generated props and hand them to the client.
 */
export type ComponentGroups = ReadonlyArray<{
  category: ComponentCategory;
  names: readonly ComponentNavName[];
}>;

export const componentCategoriesOf = (
  groups: ComponentGroups,
): readonly NavCategory[] =>
  groups.map(({ category, names }) => ({
    title: categoryTitles[category],
    items: names.map((name) => ({
      name,
      path: pages[name].path,
      description: pages[name].description,
    })),
  }));
