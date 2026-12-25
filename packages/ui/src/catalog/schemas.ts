import { field } from '@k8ordo/field';
import type { Field } from '@k8ordo/field';
import type { InputOf } from '@k8ordo/field/standard';
import type { ComponentProps } from 'react';

import type { Button } from '../components/buttons/button';
import type { CopyButton } from '../components/buttons/copy-button';
import type { IconButton } from '../components/buttons/icon-button';
import type { Toolbar } from '../components/buttons/toolbar';
import type { Avatar } from '../components/data-display/avatar';
import type { Badge } from '../components/data-display/badge';
import type { Card } from '../components/data-display/card';
import type { Carousel } from '../components/data-display/carousel';
import type { Code } from '../components/data-display/code';
import type { Heading } from '../components/data-display/heading';
import type { CellAlign } from '../components/data-display/table';
import type { Alert } from '../components/feedback/alert';
import type { Callout } from '../components/feedback/callout';
import type { EmptyState } from '../components/feedback/empty-state';
import type { Skeleton } from '../components/feedback/skeleton';
import type { Spinner } from '../components/feedback/spinner';
import type { Checkbox } from '../components/form/checkbox';
import type { ColorPicker } from '../components/form/color-picker';
import type { Select } from '../components/form/select';
import type { Switch } from '../components/form/switch';
import type { TextInputType } from '../components/form/text-field';
import type { Textarea } from '../components/form/textarea';
import type { Grid } from '../components/layout/grid';
import type { Separator } from '../components/layout/separator';
import type { Stack } from '../components/layout/stack';
import type { Breadcrumb } from '../components/navigation/breadcrumb';
import type { Stepper } from '../components/navigation/stepper';
import type { Dialog } from '../components/overlays/dialog';
import type { Drawer } from '../components/overlays/drawer';
import { ICON_NAMES } from './icon-names';

/**
 * React は `import type` でしか読まない。`@k8ordo/ui/catalog` はサーバーでも
 * 読み込めることを約束していて、形式のつなぎはこの宣言からプロンプトを作り、
 * モデルの出力を確かめる。描き方は ./render（'use client'）に置く。
 *
 * ## 二重メンテ防止
 *
 * 各宣言には対応する `{Component}IntegrationProps` 型を定義し、
 * `satisfies Field<...>` で **本体コンポーネント Props と宣言の型を
 * コンパイル時に一致検査**する。本体側で prop を縮めたりリネームすると
 * ここで型エラーになり、CI がブロックする仕組み。
 *
 * - LLM 向けに独自抽象を入れている prop（`label`, `text`, `href`, `tabs`,
 *   `items` 等）は中間型に手書きする。
 * - 本体に存在する prop は `ComponentProps<typeof X>['key']` で参照することで、
 *   本体の enum を縮めたときに自動追従する。enum を「広げた」ときの追従漏れは
 *   satisfies では検知できないため、末尾の CoversComponent 型で別途検査する。
 *
 * enum 値はトークン由来の固定値に制約することで、生成 UI が崩れないように
 * している。
 *
 * ## キーの並び順は契約
 *
 * 位置引数で props を書く形式（OpenUI Lang の `Button("ヘルプ", "outline", "base", ...)`）
 * は、引数をキーの並び順で props に戻す。そのため **各宣言のキーの並び順は
 * 契約**で、モデルが書いた文字列も保存された文字列もそれに頼っている。
 *
 * - 新しい任意のキーは **必ず末尾に足す**。途中に挿入すると以降の位置が 1 つずつ
 *   ずれ、既存の文字列が無言で誤描画される（型エラーにもならない）。
 * - 新しい必須のキーは、その項目の保存済みの文字列をどれも通らなくするので、
 *   並びを決め直してよい。入力欄の label は name の直後に置く。末尾に置くと、
 *   モデルは前にある任意の引数をすべて null で埋めて書くことになる。
 * - 既存キーの削除・並べ替えも、後ろの引数を全部ずらす。
 * - 既存キーのリネームは位置を変えないが、名前で props を書く形式（json-render、
 *   A2UI）の保存済みの spec を壊す。
 *
 * ## 宣言だけでは確かめきれない
 *
 * 知らないキー（`alig`）と、prop をまたぐ関係（Table の行と列、選択肢に無い
 * defaultValue）は宣言に書けず、read は何も言わない。どちらも ./index の
 * parseCatalogProps が確かめる。またぐ検査の中身は ./cross-checks に置く。
 */

/**
 * LLM 生成の `href` は `<a href>` に直接渡るため、`javascript:` や `data:` の
 * スキームが通ると XSS になる。`http(s)://` 始まり、または `/` 1 つから始まる
 * 相対パスのみを許可する。`field.url()` は `javascript:` を拒否しないため正規表現で
 * 明示的にブロックしている。
 *
 * `//host` と `/\host` はスキームを省いた別のサイトの URL で、`/` で始まっても
 * パスではない。ブラウザは URL の途中のタブと改行を読み飛ばすので、`/<タブ>/host`
 * も同じ URL になる。どれも弾く。
 */
const safeUrl = (description?: string) =>
  field.string({
    pattern: String.raw`(?:https?:\/\/|\/(?![\/\\]))[^\t\n\r]*`,
    messages: {
      patternMismatch:
        'Only an http:// or https:// URL, or a path starting with a single /, is allowed',
    },
    ...(description !== undefined && { description }),
  });

type ButtonIntegrationProps = {
  label: string;
  variant?: ComponentProps<typeof Button>['variant'];
  color?: ComponentProps<typeof Button>['color'];
  size?: ComponentProps<typeof Button>['size'];
  width?: ComponentProps<typeof Button>['width'];
  href?: string;
};
export const buttonProps = field.object({
  label: field.present(field.string()),
  variant: field.optional(field.enum(['solid', 'outline', 'skeleton'])),
  color: field.optional(field.enum(['primary', 'secondary', 'base'])),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
  width: field.optional(field.enum(['fit', 'full'])),
  href: field.optional(safeUrl()),
}) satisfies Field<ButtonIntegrationProps>;

// 生成 UI で使えるアイコン名。size だけで描けるアイコンの全部
export type IconName = (typeof ICON_NAMES)[number];

type IconIntegrationProps = {
  name: IconName;
  size?: ComponentProps<typeof Spinner>['size'];
};
export const iconProps = field.object({
  name: field.enum(ICON_NAMES, { required: true }),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
}) satisfies Field<IconIntegrationProps>;

type IconButtonIntegrationProps = {
  icon: IconName;
  label: ComponentProps<typeof IconButton>['label'];
  size?: ComponentProps<typeof IconButton>['size'];
  color?: ComponentProps<typeof IconButton>['color'];
  variant?: ComponentProps<typeof IconButton>['variant'];
};
export const iconButtonProps = field.object({
  icon: field.enum(ICON_NAMES, { required: true }),
  label: field.present(field.string()),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
  color: field.optional(field.enum(['base', 'primary', 'secondary'])),
  variant: field.optional(field.enum(['solid', 'skeleton'])),
}) satisfies Field<IconButtonIntegrationProps>;

type CopyButtonIntegrationProps = {
  value: string;
  label?: ComponentProps<typeof CopyButton>['label'];
  iconOnly?: ComponentProps<typeof CopyButton>['iconOnly'];
  size?: ComponentProps<typeof CopyButton>['size'];
};
export const copyButtonProps = field.object({
  value: field.present(
    field.string({ description: 'Text copied to the clipboard' }),
  ),
  label: field.optional(
    field.string({
      description:
        'Button text, or the tooltip when iconOnly (default: "Copy")',
    }),
  ),
  iconOnly: field.optional(field.boolean()),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
}) satisfies Field<CopyButtonIntegrationProps>;

type BadgeIntegrationProps = {
  label: string;
  tone?: ComponentProps<typeof Badge>['tone'];
  variant?: ComponentProps<typeof Badge>['variant'];
  size?: ComponentProps<typeof Badge>['size'];
};
export const badgeProps = field.object({
  label: field.present(field.string()),
  tone: field.optional(
    field.enum(['neutral', 'info', 'success', 'warning', 'error']),
  ),
  variant: field.optional(field.enum(['solid', 'outline'])),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
}) satisfies Field<BadgeIntegrationProps>;

type HeadingIntegrationProps = {
  label: string;
  level?: ComponentProps<typeof Heading>['level'];
  lineClamp?: ComponentProps<typeof Heading>['lineClamp'];
};
export const headingProps = field.object({
  label: field.present(field.string()),
  level: field.optional(field.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])),
  lineClamp: field.optional(field.enum([1, 2, 3, 4, 5, 6])),
}) satisfies Field<HeadingIntegrationProps>;

type AvatarIntegrationProps = {
  src?: string;
  alt?: string;
  name?: string;
  fallback?: string;
  size?: ComponentProps<typeof Avatar>['size'];
};
export const avatarProps = field.object({
  src: field.optional(field.string()),
  alt: field.optional(field.string()),
  name: field.optional(field.string()),
  fallback: field.optional(field.string()),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
}) satisfies Field<AvatarIntegrationProps>;

type CodeIntegrationProps = {
  code: string;
  previewColors?: ComponentProps<typeof Code>['previewColors'];
};
export const codeProps = field.object({
  code: field.present(field.string()),
  previewColors: field.optional(
    field.boolean({
      description: 'Draw a swatch before each CSS color value in code',
    }),
  ),
}) satisfies Field<CodeIntegrationProps>;

// Kbd は 1 キー 1 要素だが、生成 UI では組み合わせを 1 項目で置けるようにする
type KbdIntegrationProps = { keys: readonly string[] };
export const kbdProps = field.object({
  keys: field.present(
    field.list(field.present(field.string()), {
      min: 1,
      description:
        'Keys pressed together, one per entry and in order, e.g. ["Ctrl", "S"]',
    }),
  ),
}) satisfies Field<KbdIntegrationProps>;

type EmptyStateIntegrationProps = {
  title: ComponentProps<typeof EmptyState>['title'];
  description?: string;
  icon?: IconName;
};
export const emptyStateProps = field.object({
  title: field.present(field.string()),
  description: field.optional(field.string()),
  icon: field.optional(field.enum(ICON_NAMES)),
}) satisfies Field<EmptyStateIntegrationProps>;

type CarouselIntegrationProps = {
  label: ComponentProps<typeof Carousel.Root>['label'];
  slideSize?: ComponentProps<typeof Carousel.Root>['slideSize'];
};
export const carouselProps = field.object({
  label: field.present(
    field.string({ description: 'Accessible name of the carousel' }),
  ),
  slideSize: field.optional(field.enum(['full', 'lg', 'md', 'sm'])),
}) satisfies Field<CarouselIntegrationProps>;

type AccordionIntegrationProps = {
  items: ReadonlyArray<{
    title: string;
    content: string;
    defaultOpen?: boolean;
  }>;
};
export const accordionProps = field.object({
  items: field.present(
    field.list(
      field.object({
        title: field.present(field.string()),
        content: field.present(field.string()),
        defaultOpen: field.optional(field.boolean()),
      }),
      {
        min: 1,
        description: 'Accordion items, each with a title and a plain-text body',
      },
    ),
  ),
}) satisfies Field<AccordionIntegrationProps>;

type TableIntegrationProps = {
  caption?: string;
  columns: ReadonlyArray<{
    label: string;
    align?: CellAlign;
  }>;
  rows: readonly string[][];
};
export const tableProps = field.object({
  caption: field.optional(field.string()),
  columns: field.present(
    field.list(
      field.object({
        label: field.present(field.string()),
        align: field.optional(field.enum(['start', 'center', 'end'])),
      }),
      { min: 1 },
    ),
  ),
  rows: field.present(
    field.list(field.list(field.present(field.string())), {
      description:
        'Cell strings of each row, in the same order and number as columns',
    }),
  ),
}) satisfies Field<TableIntegrationProps>;

// DataTable は制御型だが、生成 UI には状態を持つ場所が無いので、並べ替えと
// 選択を中で持つ自己完結の部品にする（オーバーレイと同じ扱い）
type DataTableIntegrationProps = {
  label: string;
  columns: ReadonlyArray<{
    label: string;
    align?: CellAlign;
    sortable?: boolean;
  }>;
  rows: readonly string[][];
  selectable?: boolean;
};
export const dataTableProps = field.object({
  label: field.present(
    field.string({ description: 'Accessible name of the table' }),
  ),
  columns: field.present(
    field.list(
      field.object({
        label: field.present(field.string()),
        align: field.optional(field.enum(['start', 'center', 'end'])),
        sortable: field.optional(field.boolean()),
      }),
      { min: 1 },
    ),
  ),
  rows: field.present(
    field.list(field.list(field.present(field.string())), {
      description:
        'Cell strings of each row, in the same order and number as columns',
    }),
  ),
  selectable: field.optional(field.boolean()),
}) satisfies Field<DataTableIntegrationProps>;

// 入れ子のスキーマは JSON Schema で再帰になり、モデルにも書き崩されやすい。
// 平らな一覧にして、親は parentId で指す
type TreeIntegrationProps = {
  label: string;
  items: ReadonlyArray<{
    id: string;
    label: string;
    parentId?: string;
    expanded?: boolean;
  }>;
};
export const treeProps = field.object({
  label: field.present(
    field.string({ description: 'Accessible name of the tree' }),
  ),
  items: field.present(
    field.list(
      field.object({
        id: field.present(field.string()),
        label: field.present(field.string()),
        parentId: field.optional(field.string()),
        expanded: field.optional(field.boolean()),
      }),
      {
        min: 1,
        description:
          'Every node, flat and in display order; a child names its parent by parentId, and expanded opens a parent at first',
      },
    ),
  ),
}) satisfies Field<TreeIntegrationProps>;

type CardIntegrationProps = {
  width?: ComponentProps<typeof Card>['width'];
  variant?: ComponentProps<typeof Card>['variant'];
  // Integration-only: the bare Card has no padding, so `size` drives the
  // generated card's inner padding (sm/md/lg).
  size?: 'sm' | 'md' | 'lg';
  href?: string;
};
export const cardProps = field.object({
  width: field.optional(field.enum(['full', 'fit'])),
  variant: field.optional(field.enum(['shadow', 'outline'])),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
  href: field.optional(safeUrl('Makes the whole card a link to this URL')),
}) satisfies Field<CardIntegrationProps>;

type AlertIntegrationProps = {
  tone: ComponentProps<typeof Alert>['tone'];
  message: ComponentProps<typeof Alert>['message'];
};
export const alertProps = field.object({
  tone: field.enum(['success', 'info', 'warning', 'error'], { required: true }),
  message: field.either([
    field.string(),
    field.list(field.present(field.string())),
  ]),
}) satisfies Field<AlertIntegrationProps>;

type CalloutIntegrationProps = {
  tone: ComponentProps<typeof Callout>['tone'];
  label?: ComponentProps<typeof Callout>['label'];
  // Integration-only: a spec cannot write the `children` the bare Callout
  // takes, so the body is plain text.
  content: string;
};
export const calloutProps = field.object({
  tone: field.enum(['success', 'info', 'warning', 'error'], { required: true }),
  label: field.optional(field.string()),
  content: field.present(field.string()),
}) satisfies Field<CalloutIntegrationProps>;

type SpinnerIntegrationProps = {
  label?: ComponentProps<typeof Spinner>['label'];
  size?: ComponentProps<typeof Spinner>['size'];
};
export const spinnerProps = field.object({
  label: field.optional(field.string()),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
}) satisfies Field<SpinnerIntegrationProps>;

type ProgressIntegrationProps = {
  value?: number;
  max?: number;
  min?: number;
  label?: string;
};
export const progressProps = field.object({
  value: field.optional(
    field.number({
      description: 'Current value; leave it out when progress is unknown',
    }),
  ),
  max: field.optional(
    field.number({ description: 'Upper bound (100 when omitted)' }),
  ),
  min: field.optional(field.number()),
  label: field.optional(field.string()),
}) satisfies Field<ProgressIntegrationProps>;

type SkeletonIntegrationProps = {
  shape?: ComponentProps<typeof Skeleton>['shape'];
  size?: ComponentProps<typeof Skeleton>['size'];
  animate?: ComponentProps<typeof Skeleton>['animate'];
};
export const skeletonProps = field.object({
  shape: field.optional(field.enum(['rect', 'circle'])),
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
  animate: field.optional(field.boolean()),
}) satisfies Field<SkeletonIntegrationProps>;

type ToastIntegrationProps = {
  triggerLabel: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
};
export const toastProps = field.object({
  triggerLabel: field.present(
    field.string({ description: 'Text of the button that shows the toast' }),
  ),
  tone: field.enum(['success', 'info', 'warning', 'error'], { required: true }),
  message: field.present(field.string()),
}) satisfies Field<ToastIntegrationProps>;

type SeparatorIntegrationProps = {
  orientation?: ComponentProps<typeof Separator>['orientation'];
  color?: ComponentProps<typeof Separator>['color'];
};
export const separatorProps = field.object({
  orientation: field.optional(field.enum(['horizontal', 'vertical'])),
  color: field.optional(field.enum(['base', 'mute', 'subtle'])),
}) satisfies Field<SeparatorIntegrationProps>;

type StackIntegrationProps = {
  direction?: ComponentProps<typeof Stack>['direction'];
  gap?: ComponentProps<typeof Stack>['gap'];
  padding?: ComponentProps<typeof Stack>['padding'];
  align?: ComponentProps<typeof Stack>['align'];
  justify?: ComponentProps<typeof Stack>['justify'];
};
export const stackProps = field.object({
  direction: field.optional(field.enum(['row', 'column'])),
  gap: field.optional(field.enum(['none', 'sm', 'md', 'lg', 'xl'])),
  padding: field.optional(field.enum(['none', 'sm', 'md', 'lg', 'xl'])),
  align: field.optional(field.enum(['start', 'center', 'end', 'stretch'])),
  justify: field.optional(field.enum(['start', 'center', 'end', 'between'])),
}) satisfies Field<StackIntegrationProps>;

type GridIntegrationProps = {
  cols?: ComponentProps<typeof Grid>['cols'];
  minItemSize?: ComponentProps<typeof Grid>['minItemSize'];
  gap?: ComponentProps<typeof Grid>['gap'];
};
export const gridProps = field.object({
  cols: field.optional(
    field.either([
      field.enum([1, 2, 3, 4, 5, 6]),
      field.enum(['auto-fill', 'auto-fit']),
    ]),
  ),
  minItemSize: field.optional(field.enum([24, 32, 40, 48, 64, 80])),
  gap: field.optional(field.enum(['none', 'sm', 'md', 'lg', 'xl'])),
}) satisfies Field<GridIntegrationProps>;

type AnchorIntegrationProps = {
  label: string;
  href: string;
  openInNewTab?: boolean;
};
export const anchorProps = field.object({
  label: field.present(field.string()),
  href: field.present(safeUrl()),
  openInNewTab: field.optional(field.boolean()),
}) satisfies Field<AnchorIntegrationProps>;

type BreadcrumbIntegrationProps = {
  size?: ComponentProps<typeof Breadcrumb.List>['size'];
  items: ReadonlyArray<{
    label: string;
    href?: string;
    current?: boolean;
  }>;
};
export const breadcrumbProps = field.object({
  size: field.optional(field.enum(['sm', 'md', 'lg'])),
  items: field.present(
    field.list(
      field.object({
        label: field.present(field.string()),
        href: field.optional(safeUrl()),
        current: field.optional(field.boolean()),
      }),
      {
        min: 1,
        description:
          'Breadcrumb items; the one without href, or with current: true, is the current page',
      },
    ),
  ),
}) satisfies Field<BreadcrumbIntegrationProps>;

type SideNavIntegrationProps = {
  label: string;
  groups: ReadonlyArray<{
    title: string;
    links: ReadonlyArray<{ label: string; href: string; current?: boolean }>;
  }>;
};
export const sideNavProps = field.object({
  label: field.present(
    field.string({ description: 'Accessible name of the navigation' }),
  ),
  groups: field.present(
    field.list(
      field.object({
        title: field.present(field.string()),
        links: field.present(
          field.list(
            field.object({
              label: field.present(field.string()),
              href: field.present(safeUrl()),
              current: field.optional(field.boolean()),
            }),
            { min: 1 },
          ),
        ),
      }),
      {
        min: 1,
        description:
          'Groups of links, each under a title; the link with current: true is the page being shown',
      },
    ),
  ),
}) satisfies Field<SideNavIntegrationProps>;

type PaginationIntegrationProps = {
  name: string;
  totalPages: number;
  defaultValue?: number;
  prevLabel?: string;
  nextLabel?: string;
  disabled?: boolean;
};
export const paginationProps = field.object({
  name: field.present(field.string()),
  totalPages: field.number({ required: true }),
  defaultValue: field.optional(field.number()),
  prevLabel: field.optional(field.string()),
  nextLabel: field.optional(field.string()),
  disabled: field.optional(field.boolean()),
}) satisfies Field<PaginationIntegrationProps>;

type StepperIntegrationProps = {
  label: string;
  steps: ReadonlyArray<{ label: string; description?: string }>;
  value: number;
  orientation?: ComponentProps<typeof Stepper>['orientation'];
};
export const stepperProps = field.object({
  label: field.present(
    field.string({ description: 'Accessible name of the list of steps' }),
  ),
  steps: field.present(
    field.list(
      field.object({
        label: field.present(field.string()),
        description: field.optional(field.string()),
      }),
      { min: 1, description: 'Steps in order' },
    ),
  ),
  value: field.integer({
    min: 0,
    required: true,
    description:
      'Index of the current step, from 0; the number of steps when every step is done',
  }),
  orientation: field.optional(field.enum(['horizontal', 'vertical'])),
}) satisfies Field<StepperIntegrationProps>;

type TabsIntegrationProps = {
  label?: string;
  tabs: ReadonlyArray<{ label: string; content: string }>;
};
export const tabsProps = field.object({
  label: field.optional(
    field.string({ description: 'Accessible name of the tab list' }),
  ),
  tabs: field.present(
    field.list(
      field.object({
        label: field.present(field.string()),
        content: field.present(field.string()),
      }),
      { min: 1, description: 'Label and text panel of each tab' },
    ),
  ),
}) satisfies Field<TabsIntegrationProps>;

type LabelIntegrationProps = { label: string; helpText?: string };
const fieldLabel = field.present(
  field.string({ description: 'Visible label of the field' }),
);
const fieldHelpText = field.optional(
  field.string({ description: 'Help text shown under the field' }),
);
const fieldRequired = field.optional(
  field.boolean({
    description: 'Marks the field as required, next to its label',
  }),
);

const textInputFields = {
  name: field.present(field.string()),
  label: fieldLabel,
  placeholder: field.optional(field.string()),
  defaultValue: field.optional(field.string()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  readOnly: field.optional(field.boolean()),
};

type TextInputIntegrationProps = {
  name: string;
  placeholder?: string;
  defaultValue?: string;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
};

type TextFieldIntegrationProps = TextInputIntegrationProps &
  LabelIntegrationProps & {
    type?: TextInputType;
    required?: boolean;
  };
export const textFieldProps = field.object({
  ...textInputFields,
  type: field.optional(
    field.enum(
      [
        'text',
        'email',
        'tel',
        'url',
        'search',
        'date',
        'time',
        'datetime-local',
        'month',
        'week',
      ],
      {
        description:
          'Kind of value the field takes (text when omitted); a date or time kind holds the input format, such as YYYY-MM-DD for date',
      },
    ),
  ),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<TextFieldIntegrationProps>;

type TextareaIntegrationProps = TextInputIntegrationProps &
  LabelIntegrationProps & {
    rows?: ComponentProps<typeof Textarea>['rows'];
    autoResize?: ComponentProps<typeof Textarea>['autoResize'];
    required?: boolean;
  };
export const textareaProps = field.object({
  ...textInputFields,
  rows: field.optional(
    field.integer({
      min: 1,
      max: 40,
      description: 'Number of rows shown at first',
    }),
  ),
  autoResize: field.optional(
    field.boolean({ description: 'Grow the height to fit the text' }),
  ),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<TextareaIntegrationProps>;

type PasswordInputIntegrationProps = LabelIntegrationProps & {
  name: string;
  placeholder?: string;
  defaultValue?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const passwordInputProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  placeholder: field.optional(field.string()),
  defaultValue: field.optional(field.string()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<PasswordInputIntegrationProps>;

const numericInputFields = {
  name: field.present(field.string()),
  label: fieldLabel,
  defaultValue: field.optional(field.number()),
  min: field.optional(field.number()),
  max: field.optional(field.number()),
  step: field.optional(field.number()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
};

type NumericInputIntegrationProps = LabelIntegrationProps & {
  name: string;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  invalid?: boolean;
  disabled?: boolean;
};

type NumberFieldIntegrationProps = NumericInputIntegrationProps & {
  required?: boolean;
};
export const numberFieldProps = field.object({
  ...numericInputFields,
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<NumberFieldIntegrationProps>;

type SliderIntegrationProps = NumericInputIntegrationProps;
export const sliderProps = field.object({
  ...numericInputFields,
  min: field.optional(
    field.number({ description: 'Lower bound (0 when omitted)' }),
  ),
  max: field.optional(
    field.number({ description: 'Upper bound (100 when omitted)' }),
  ),
  helpText: fieldHelpText,
}) satisfies Field<SliderIntegrationProps>;

type DatePickerIntegrationProps = LabelIntegrationProps & {
  name: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const datePickerProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  defaultValue: field.optional(field.date({ description: 'YYYY-MM-DD' })),
  min: field.optional(
    field.date({ description: 'Earliest date that can be entered' }),
  ),
  max: field.optional(
    field.date({ description: 'Latest date that can be entered' }),
  ),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  required: fieldRequired,
  helpText: fieldHelpText,
}) satisfies Field<DatePickerIntegrationProps>;

type CalendarIntegrationProps = {
  name: string;
  defaultValue?: string;
  min?: string;
  max?: string;
};
export const calendarProps = field.object({
  name: field.present(
    field.string({ description: 'State key the picked date is stored under' }),
  ),
  defaultValue: field.optional(field.date({ description: 'YYYY-MM-DD' })),
  min: field.optional(
    field.date({ description: 'Earliest date that can be picked' }),
  ),
  max: field.optional(
    field.date({ description: 'Latest date that can be picked' }),
  ),
}) satisfies Field<CalendarIntegrationProps>;

type RangeSliderIntegrationProps = LabelIntegrationProps & {
  name: string;
  // 個数は宣言の min と max が確かめる。型は個数を持たない
  defaultValue?: readonly number[];
  min?: number;
  max?: number;
  step?: number;
  invalid?: boolean;
  disabled?: boolean;
};
export const rangeSliderProps = field.object({
  name: field.present(
    field.string({
      description: 'Both thumbs submit under this name, lower value first',
    }),
  ),
  label: fieldLabel,
  defaultValue: field.optional(
    field.list(field.number({ required: true }), {
      min: 2,
      max: 2,
      description: '[lower, upper]; the whole range when omitted',
    }),
  ),
  min: field.optional(
    field.number({ description: 'Lower bound (0 when omitted)' }),
  ),
  max: field.optional(
    field.number({ description: 'Upper bound (100 when omitted)' }),
  ),
  step: field.optional(field.number()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
}) satisfies Field<RangeSliderIntegrationProps>;

// 値は `<ColorPicker>` の欄と同じ #rrggbb。大文字は部品が小文字にそろえる
const hexColor = field.string({
  pattern: '#[0-9a-fA-F]{6}',
  description: '#rrggbb',
});

type ColorPickerIntegrationProps = LabelIntegrationProps & {
  name: string;
  defaultValue?: string;
  swatches?: ComponentProps<typeof ColorPicker>['swatches'];
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const colorPickerProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  defaultValue: field.optional(hexColor),
  swatches: field.optional(
    field.list(
      field.object({
        value: field.present(hexColor),
        label: field.present(
          field.string({
            description: 'Name of the color, read out for the swatch',
          }),
        ),
      }),
      { description: 'Preset colors offered as buttons' },
    ),
  ),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  required: fieldRequired,
  helpText: fieldHelpText,
}) satisfies Field<ColorPickerIntegrationProps>;

type CheckboxIntegrationProps = {
  name: string;
  label: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  helpText?: ComponentProps<typeof Checkbox>['helpText'];
  required?: boolean;
};
export const checkboxProps = field.object({
  name: field.present(field.string()),
  label: field.present(field.string()),
  defaultChecked: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<CheckboxIntegrationProps>;

type SwitchIntegrationProps = {
  name: string;
  label: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  helpText?: ComponentProps<typeof Switch>['helpText'];
};
export const switchProps = field.object({
  name: field.present(field.string()),
  label: field.present(field.string()),
  defaultChecked: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  invalid: field.optional(field.boolean()),
  required: fieldRequired,
  helpText: fieldHelpText,
}) satisfies Field<SwitchIntegrationProps>;

type SelectOption = { value: string; label: string };
type SelectIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  placeholder?: ComponentProps<typeof Select>['placeholder'];
};
const optionFields = {
  value: field.present(
    field.string({
      minLength: 1,
      messages: {
        tooShort:
          'Expected a non-empty value: an empty string stands for no choice, which a Select offers with placeholder',
      },
    }),
  ),
  label: field.present(field.string()),
};
const selectOption = field.object(optionFields);
const radioCardOption = field.object({
  ...optionFields,
  description: field.optional(field.string()),
  disabled: field.optional(field.boolean()),
});

export const selectProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(
    field.list(selectOption, {
      min: 1,
      description: 'Choices (value / label)',
    }),
  ),
  defaultValue: field.optional(field.string()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
  placeholder: field.optional(
    field.string({
      description:
        'Label of a first option that stands for no choice; the select starts on it unless defaultValue names an option',
    }),
  ),
}) satisfies Field<SelectIntegrationProps>;

type RadioIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
};
export const radioProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(field.list(selectOption, { min: 1 })),
  defaultValue: field.optional(field.string()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<RadioIntegrationProps>;

type RadioCardOption = SelectOption & {
  description?: string;
  disabled?: boolean;
};
type RadioCardIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly RadioCardOption[];
  defaultValue?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const radioCardProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(field.list(radioCardOption, { min: 1 })),
  defaultValue: field.optional(field.string()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<RadioCardIntegrationProps>;

type CheckboxCardIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly RadioCardOption[];
  defaultValue?: readonly string[];
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const checkboxCardProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(field.list(radioCardOption, { min: 1 })),
  defaultValue: field.optional(field.list(field.present(field.string()))),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<CheckboxCardIntegrationProps>;

type CheckboxGroupIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: readonly string[];
  required?: boolean;
};
export const checkboxGroupProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(field.list(selectOption, { min: 1 })),
  defaultValue: field.optional(field.list(field.present(field.string()))),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<CheckboxGroupIntegrationProps>;

type MultiComboboxIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: readonly string[];
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const multiComboboxProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(field.list(selectOption, { min: 1 })),
  defaultValue: field.optional(field.list(field.present(field.string()))),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  helpText: fieldHelpText,
  required: fieldRequired,
}) satisfies Field<MultiComboboxIntegrationProps>;

// search は関数なので生成 UI からは渡せない。決まった候補の絞り込みだけを載せる
type ComboboxIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: string;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const comboboxProps = field.object({
  name: field.present(field.string()),
  label: fieldLabel,
  options: field.present(
    field.list(selectOption, {
      min: 1,
      description: 'Choices (value / label); typing filters them by label',
    }),
  ),
  defaultValue: field.optional(
    field.string({ description: 'value of the chosen option' }),
  ),
  placeholder: field.optional(field.string()),
  invalid: field.optional(field.boolean()),
  disabled: field.optional(field.boolean()),
  required: fieldRequired,
  helpText: fieldHelpText,
}) satisfies Field<ComboboxIntegrationProps>;

type FileFieldIntegrationProps = LabelIntegrationProps & {
  triggerLabel?: string;
  multiple?: boolean;
  maxFiles?: number;
  clearable?: boolean;
  dropzone?: boolean;
};
export const fileFieldProps = field.object({
  label: fieldLabel,
  triggerLabel: field.optional(
    field.string({
      description:
        'Text of the file picker button (the built-in wording when omitted)',
    }),
  ),
  multiple: field.optional(field.boolean()),
  maxFiles: field.optional(field.number()),
  clearable: field.optional(field.boolean()),
  // 後から足したので末尾に置く（冒頭「キーの並び順は契約」参照）
  dropzone: field.optional(
    field.boolean({
      description:
        'Show an area files can be dropped onto, with the button in it',
    }),
  ),
  helpText: fieldHelpText,
}) satisfies Field<FileFieldIntegrationProps>;

export const formProps = field.object({});

type DialogIntegrationProps = {
  triggerLabel: string;
  title: string;
  side?: ComponentProps<typeof Dialog>['side'];
};
export const dialogProps = field.object({
  triggerLabel: field.present(
    field.string({ description: 'Text of the button that opens the dialog' }),
  ),
  title: field.present(field.string()),
  side: field.optional(field.enum(['center', 'bottom'])),
}) satisfies Field<DialogIntegrationProps>;

type DrawerIntegrationProps = {
  triggerLabel: string;
  title: string;
  side?: ComponentProps<typeof Drawer>['side'];
};
export const drawerProps = field.object({
  triggerLabel: field.present(
    field.string({ description: 'Text of the button that opens the drawer' }),
  ),
  title: field.present(field.string()),
  side: field.optional(field.enum(['left', 'right'])),
}) satisfies Field<DrawerIntegrationProps>;

type PopoverIntegrationProps = { triggerLabel: string };
export const popoverProps = field.object({
  triggerLabel: field.present(
    field.string({ description: 'Text of the button that opens the popover' }),
  ),
}) satisfies Field<PopoverIntegrationProps>;

type TooltipIntegrationProps = { triggerLabel: string; content: string };
export const tooltipProps = field.object({
  triggerLabel: field.present(
    field.string({ description: 'Text of the trigger that shows the tooltip' }),
  ),
  content: field.present(field.string({ description: 'Text of the tooltip' })),
}) satisfies Field<TooltipIntegrationProps>;

type ToolbarIntegrationProps = {
  label: string;
  items: ReadonlyArray<{ label: string; icon?: IconName }>;
  orientation?: ComponentProps<typeof Toolbar.Root>['orientation'];
};
export const toolbarProps = field.object({
  label: field.present(
    field.string({ description: 'Accessible name of the toolbar' }),
  ),
  items: field.present(
    field.list(
      field.object({
        label: field.present(field.string()),
        icon: field.optional(
          field.enum(ICON_NAMES, {
            description:
              'Show only this icon; label becomes its accessible name',
          }),
        ),
      }),
      { min: 1, description: 'Buttons in the toolbar, in order' },
    ),
  ),
  orientation: field.optional(field.enum(['horizontal', 'vertical'])),
}) satisfies Field<ToolbarIntegrationProps>;

type DropdownMenuIntegrationProps = { triggerLabel: string };
export const dropdownMenuProps = field.object({
  triggerLabel: field.present(field.string()),
}) satisfies Field<DropdownMenuIntegrationProps>;

type DropdownMenuItemIntegrationProps = { label: string };
export const dropdownMenuItemProps = field.object({
  label: field.present(field.string()),
}) satisfies Field<DropdownMenuItemIntegrationProps>;

export type ButtonProps = InputOf<typeof buttonProps>;
export type BadgeProps = InputOf<typeof badgeProps>;
export type HeadingProps = InputOf<typeof headingProps>;
export type AlertProps = InputOf<typeof alertProps>;
export type CalloutProps = InputOf<typeof calloutProps>;
export type SpinnerProps = InputOf<typeof spinnerProps>;
export type SeparatorProps = InputOf<typeof separatorProps>;
export type StackProps = InputOf<typeof stackProps>;
export type TextFieldProps = InputOf<typeof textFieldProps>;
export type CheckboxProps = InputOf<typeof checkboxProps>;
export type SwitchProps = InputOf<typeof switchProps>;
export type CardProps = InputOf<typeof cardProps>;
export type SelectProps = InputOf<typeof selectProps>;
export type TabsProps = InputOf<typeof tabsProps>;
export type StepperProps = InputOf<typeof stepperProps>;
export type IconProps = InputOf<typeof iconProps>;
export type IconButtonProps = InputOf<typeof iconButtonProps>;
export type CopyButtonProps = InputOf<typeof copyButtonProps>;
export type AnchorProps = InputOf<typeof anchorProps>;
export type AvatarProps = InputOf<typeof avatarProps>;
export type CodeProps = InputOf<typeof codeProps>;
export type KbdProps = InputOf<typeof kbdProps>;
export type EmptyStateProps = InputOf<typeof emptyStateProps>;
export type CarouselProps = InputOf<typeof carouselProps>;
export type ProgressProps = InputOf<typeof progressProps>;
export type SkeletonProps = InputOf<typeof skeletonProps>;
export type AccordionProps = InputOf<typeof accordionProps>;
export type BreadcrumbProps = InputOf<typeof breadcrumbProps>;
export type SideNavProps = InputOf<typeof sideNavProps>;
export type TableProps = InputOf<typeof tableProps>;
export type DataTableProps = InputOf<typeof dataTableProps>;
export type TreeProps = InputOf<typeof treeProps>;
export type TextareaProps = InputOf<typeof textareaProps>;
export type PasswordInputProps = InputOf<typeof passwordInputProps>;
export type NumberFieldProps = InputOf<typeof numberFieldProps>;
export type SliderProps = InputOf<typeof sliderProps>;
export type RangeSliderProps = InputOf<typeof rangeSliderProps>;
export type ColorPickerProps = InputOf<typeof colorPickerProps>;
export type DatePickerProps = InputOf<typeof datePickerProps>;
export type CalendarProps = InputOf<typeof calendarProps>;
export type RadioProps = InputOf<typeof radioProps>;
export type RadioCardProps = InputOf<typeof radioCardProps>;
export type CheckboxCardProps = InputOf<typeof checkboxCardProps>;
export type PaginationProps = InputOf<typeof paginationProps>;
export type GridProps = InputOf<typeof gridProps>;
export type FormProps = InputOf<typeof formProps>;
export type DialogProps = InputOf<typeof dialogProps>;
export type DrawerProps = InputOf<typeof drawerProps>;
export type PopoverProps = InputOf<typeof popoverProps>;
export type TooltipProps = InputOf<typeof tooltipProps>;
export type DropdownMenuProps = InputOf<typeof dropdownMenuProps>;
export type DropdownMenuItemProps = InputOf<typeof dropdownMenuItemProps>;
export type ToolbarProps = InputOf<typeof toolbarProps>;
export type ToastProps = InputOf<typeof toastProps>;
export type CheckboxGroupProps = InputOf<typeof checkboxGroupProps>;
export type ComboboxProps = InputOf<typeof comboboxProps>;
export type MultiComboboxProps = InputOf<typeof multiComboboxProps>;
export type FileFieldProps = InputOf<typeof fileFieldProps>;

// satisfies は enum の narrowing しか検知しない。本体が値を追加したときの
// 追従漏れを塞ぐため、本体ユニオンが宣言の enum に被覆されているかを型で
// 検査する。本体に値が増えると AssertCovered の制約違反でコンパイルが止まる。
type CoversComponent<Component, Declared> = [
  Exclude<NonNullable<Component>, Declared>,
] extends [never]
  ? true
  : {
      readonly __missingFromDeclaration: Exclude<
        NonNullable<Component>,
        Declared
      >;
    };
type AssertCovered<T extends true> = T;

export type _EnumCoverage = [
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Button>['variant'],
      ButtonProps['variant']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Button>['color'],
      ButtonProps['color']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Button>['size'], ButtonProps['size']>
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Badge>['tone'], BadgeProps['tone']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Badge>['variant'],
      BadgeProps['variant']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Badge>['size'], BadgeProps['size']>
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Card>['width'], CardProps['width']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Card>['variant'],
      CardProps['variant']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Alert>['tone'], AlertProps['tone']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Callout>['tone'],
      CalloutProps['tone']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Separator>['orientation'],
      SeparatorProps['orientation']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Separator>['color'],
      SeparatorProps['color']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Dialog>['side'], DialogProps['side']>
  >,
  // TextField の type は任意の文字列も受けるので、1 行の欄として並べた候補と比べる
  AssertCovered<CoversComponent<TextInputType, TextFieldProps['type']>>,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Drawer>['side'], DrawerProps['side']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Heading>['level'],
      HeadingProps['level']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Avatar>['size'], AvatarProps['size']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Spinner>['size'],
      SpinnerProps['size']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Skeleton>['shape'],
      SkeletonProps['shape']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Skeleton>['size'],
      SkeletonProps['size']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof IconButton>['size'],
      IconButtonProps['size']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof IconButton>['variant'],
      IconButtonProps['variant']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof IconButton>['color'],
      IconButtonProps['color']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof CopyButton>['size'],
      CopyButtonProps['size']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Stack>['direction'],
      StackProps['direction']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Stack>['gap'], StackProps['gap']>
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Stack>['align'], StackProps['align']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Stack>['justify'],
      StackProps['justify']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Grid>['cols'], GridProps['cols']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Grid>['minItemSize'],
      GridProps['minItemSize']
    >
  >,
  AssertCovered<
    CoversComponent<ComponentProps<typeof Grid>['gap'], GridProps['gap']>
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Breadcrumb.List>['size'],
      BreadcrumbProps['size']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Carousel.Root>['slideSize'],
      CarouselProps['slideSize']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Stepper>['orientation'],
      StepperProps['orientation']
    >
  >,
  AssertCovered<
    CoversComponent<
      ComponentProps<typeof Toolbar.Root>['orientation'],
      ToolbarProps['orientation']
    >
  >,
];
