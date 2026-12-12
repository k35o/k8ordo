import type { ComponentProps } from 'react';
import { z } from 'zod';

import type { Button } from '../components/buttons/button';
import type { CopyButton } from '../components/buttons/copy-button';
import type { IconButton } from '../components/buttons/icon-button';
import type { Toolbar } from '../components/buttons/toolbar';
import type { Avatar } from '../components/data-display/avatar';
import type { Badge } from '../components/data-display/badge';
import type { Card } from '../components/data-display/card';
import type { Carousel } from '../components/data-display/carousel';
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
import type { ListBox } from '../components/overlays/list-box';
import { ICON_NAMES } from './icon-names';

/**
 * React は `import type` でしか読まない。`@k8ordo/ui/catalog` はサーバーでも
 * 読み込めることを約束していて、形式のつなぎはこのスキーマからプロンプトを作り、
 * モデルの出力を確かめる。描き方は ./render（'use client'）に置く。
 *
 * ## 二重メンテ防止
 *
 * 各 schema には対応する `{Component}IntegrationProps` 型を定義し、
 * `satisfies z.ZodType<...>` で **本体コンポーネント Props と Zod の型を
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
 * は、引数をキーの並び順で props に戻す。そのため **各 schema のキーの並び順は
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
 * ## スキーマの実体が同一性
 *
 * 形式によっては zod のインスタンスそのものを鍵に部品を登録する（OpenUI の
 * `createLibrary` は `reg.add(comp.props, { id: name })`）。2 つの部品に同じ
 * インスタンスを渡すと後勝ちで上書きされ、先に登録した方が JSON Schema の
 * `$defs` から丸ごと消える（型エラーにもならない）。キーが同じ schema を作る
 * ときは、プレーンな shape オブジェクトを spread して **別インスタンス**にする。
 *
 * ## 入れ子のオブジェクトは strictObject
 *
 * zod の object は知らないキーを誤りにせず取り除く。props の知らないキーは
 * catalogPropIssues が自分で数えて報告するが、その検査は入れ子に届かない。
 * 列、項目、選択肢のように props の中に置くオブジェクトは z.strictObject で
 * 書き、書き間違えたキー（`alig`）を誤りにする。
 */

/**
 * LLM 生成の `href` は `<a href>` に直接渡るため、`javascript:` や `data:` の
 * スキームが通ると XSS になる。`http(s)://` 始まり、または `/` 1 つから始まる
 * 相対パスのみを許可する。`z.url()` は `javascript:` を拒否しないため正規表現で
 * 明示的にブロックしている。
 *
 * `//host` と `/\host` はスキームを省いた別のサイトの URL で、`/` で始まっても
 * パスではない。ブラウザは URL の途中のタブと改行を読み飛ばすので、`/<タブ>/host`
 * も同じ URL になる。どれも弾く。
 */
const safeUrl = z
  .string()
  .regex(
    /^(?:https?:\/\/|\/(?![/\\]))[^\t\n\r]*$/u,
    'Only an http:// or https:// URL, or a path starting with a single /, is allowed',
  );

type ButtonIntegrationProps = {
  label: string;
  variant?: ComponentProps<typeof Button>['variant'];
  color?: ComponentProps<typeof Button>['color'];
  size?: ComponentProps<typeof Button>['size'];
  width?: ComponentProps<typeof Button>['width'];
  href?: string;
};
export const buttonProps = z.object({
  label: z.string(),
  variant: z.enum(['solid', 'outline', 'skeleton']).optional(),
  color: z.enum(['primary', 'secondary', 'base']).optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  width: z.enum(['fit', 'full']).optional(),
  href: safeUrl.optional(),
}) satisfies z.ZodType<ButtonIntegrationProps>;

// 生成 UI で使えるアイコン名。size だけで描けるアイコンの全部
export const iconName = z.enum(ICON_NAMES);

type IconIntegrationProps = {
  name: z.infer<typeof iconName>;
  size?: ComponentProps<typeof Spinner>['size'];
};
export const iconProps = z.object({
  name: iconName,
  size: z.enum(['sm', 'md', 'lg']).optional(),
}) satisfies z.ZodType<IconIntegrationProps>;

type IconButtonIntegrationProps = {
  icon: z.infer<typeof iconName>;
  label: ComponentProps<typeof IconButton>['label'];
  size?: ComponentProps<typeof IconButton>['size'];
  color?: ComponentProps<typeof IconButton>['color'];
  variant?: ComponentProps<typeof IconButton>['variant'];
};
export const iconButtonProps = z.object({
  icon: iconName,
  label: z.string(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  color: z.enum(['base', 'primary', 'secondary']).optional(),
  variant: z.enum(['solid', 'skeleton']).optional(),
}) satisfies z.ZodType<IconButtonIntegrationProps>;

type CopyButtonIntegrationProps = {
  value: string;
  label?: ComponentProps<typeof CopyButton>['label'];
  iconOnly?: ComponentProps<typeof CopyButton>['iconOnly'];
  size?: ComponentProps<typeof CopyButton>['size'];
};
export const copyButtonProps = z.object({
  value: z.string().describe('Text copied to the clipboard'),
  label: z
    .string()
    .optional()
    .describe('Button text, or the tooltip when iconOnly (default: "Copy")'),
  iconOnly: z.boolean().optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
}) satisfies z.ZodType<CopyButtonIntegrationProps>;

type BadgeIntegrationProps = {
  label: string;
  tone?: ComponentProps<typeof Badge>['tone'];
  variant?: ComponentProps<typeof Badge>['variant'];
  size?: ComponentProps<typeof Badge>['size'];
};
export const badgeProps = z.object({
  label: z.string(),
  tone: z.enum(['neutral', 'info', 'success', 'warning', 'error']).optional(),
  variant: z.enum(['solid', 'outline']).optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
}) satisfies z.ZodType<BadgeIntegrationProps>;

type HeadingIntegrationProps = {
  label: string;
  level?: ComponentProps<typeof Heading>['level'];
  lineClamp?: ComponentProps<typeof Heading>['lineClamp'];
};
export const headingProps = z.object({
  label: z.string(),
  level: z.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']).optional(),
  lineClamp: z
    .union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
      z.literal(6),
    ])
    .optional(),
}) satisfies z.ZodType<HeadingIntegrationProps>;

type AvatarIntegrationProps = {
  src?: string;
  alt?: string;
  name?: string;
  fallback?: string;
  size?: ComponentProps<typeof Avatar>['size'];
};
export const avatarProps = z.object({
  src: z.string().optional(),
  alt: z.string().optional(),
  name: z.string().optional(),
  fallback: z.string().optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
}) satisfies z.ZodType<AvatarIntegrationProps>;

type CodeIntegrationProps = { code: string };
export const codeProps = z.object({
  code: z.string(),
}) satisfies z.ZodType<CodeIntegrationProps>;

// Kbd は 1 キー 1 要素だが、生成 UI では組み合わせを 1 項目で置けるようにする
type KbdIntegrationProps = { keys: readonly string[] };
export const kbdProps = z.object({
  keys: z
    .array(z.string())
    .min(1)
    .describe(
      'Keys pressed together, one per entry and in order, e.g. ["Ctrl", "S"]',
    ),
}) satisfies z.ZodType<KbdIntegrationProps>;

type EmptyStateIntegrationProps = {
  title: ComponentProps<typeof EmptyState>['title'];
  description?: string;
  icon?: z.infer<typeof iconName>;
};
export const emptyStateProps = z.object({
  title: z.string(),
  description: z.string().optional(),
  icon: iconName.optional(),
}) satisfies z.ZodType<EmptyStateIntegrationProps>;

type CarouselIntegrationProps = {
  label: ComponentProps<typeof Carousel.Root>['label'];
  slideSize?: ComponentProps<typeof Carousel.Root>['slideSize'];
};
export const carouselProps = z.object({
  label: z.string().describe('Accessible name of the carousel'),
  slideSize: z.enum(['full', 'lg', 'md', 'sm']).optional(),
}) satisfies z.ZodType<CarouselIntegrationProps>;

type AccordionIntegrationProps = {
  items: ReadonlyArray<{
    title: string;
    content: string;
    defaultOpen?: boolean;
  }>;
};
export const accordionProps = z.object({
  items: z
    .array(
      z.strictObject({
        title: z.string(),
        content: z.string(),
        defaultOpen: z.boolean().optional(),
      }),
    )
    .min(1)
    .describe('Accordion items, each with a title and a plain-text body'),
}) satisfies z.ZodType<AccordionIntegrationProps>;

// prop をまたぐ検査は、読む prop が通っていれば、ほかの prop の誤りと一緒に
// 返す。zod の既定では、どこかに誤りがあると検査ごと飛ばし、モデルに 2 度
// 直させることになる。そのとき検査に届く値は確かめる前の値もありうる
const whenParsed =
  (...keys: readonly string[]) =>
  (payload: z.core.ParsePayload): boolean =>
    payload.issues.every((issue) => {
      const [key] = issue.path ?? [];
      return typeof key === 'string' && !keys.includes(key);
    });

// catalogPropIssues は形式が後で解決する prop を外して確かめるので、columns
// や rows が無いまま呼ばれることもある
const rowsFitColumns = (
  props: { columns?: unknown; rows?: unknown },
  ctx: z.RefinementCtx,
): void => {
  if (!Array.isArray(props.columns) || !Array.isArray(props.rows)) {
    return;
  }
  const { length } = props.columns;
  for (const [index, row] of (props.rows as unknown[]).entries()) {
    if (Array.isArray(row) && row.length !== length) {
      ctx.addIssue({
        code: 'custom',
        path: ['rows', index],
        message: `Expected ${length} cells (one per column), received ${row.length}`,
      });
    }
  }
};

type TableIntegrationProps = {
  caption?: string;
  columns: ReadonlyArray<{
    label: string;
    align?: CellAlign;
  }>;
  rows: readonly string[][];
};
export const tableProps = z
  .object({
    caption: z.string().optional(),
    columns: z
      .array(
        z.strictObject({
          label: z.string(),
          align: z.enum(['start', 'center', 'end']).optional(),
        }),
      )
      .min(1),
    rows: z
      .array(z.array(z.string()))
      .describe(
        'Cell strings of each row, in the same order and number as columns',
      ),
  })
  .superRefine(rowsFitColumns, {
    when: whenParsed('columns', 'rows'),
  }) satisfies z.ZodType<TableIntegrationProps>;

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
export const dataTableProps = z
  .object({
    label: z.string().describe('Accessible name of the table'),
    columns: z
      .array(
        z.strictObject({
          label: z.string(),
          align: z.enum(['start', 'center', 'end']).optional(),
          sortable: z.boolean().optional(),
        }),
      )
      .min(1),
    rows: z
      .array(z.array(z.string()))
      .describe(
        'Cell strings of each row, in the same order and number as columns',
      ),
    selectable: z.boolean().optional(),
  })
  .superRefine(rowsFitColumns, {
    when: whenParsed('columns', 'rows'),
  }) satisfies z.ZodType<DataTableIntegrationProps>;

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
export const treeProps = z.object({
  label: z.string().describe('Accessible name of the tree'),
  items: z
    .array(
      z.strictObject({
        id: z.string(),
        label: z.string(),
        parentId: z.string().optional(),
        expanded: z.boolean().optional(),
      }),
    )
    .min(1)
    .describe(
      'Every node, flat and in display order; a child names its parent by parentId, and expanded opens a parent at first',
    ),
}) satisfies z.ZodType<TreeIntegrationProps>;

type CardIntegrationProps = {
  width?: ComponentProps<typeof Card>['width'];
  variant?: ComponentProps<typeof Card>['variant'];
  // Integration-only: the bare Card has no padding, so `size` drives the
  // generated card's inner padding (sm/md/lg).
  size?: 'sm' | 'md' | 'lg';
  href?: string;
};
export const cardProps = z.object({
  width: z.enum(['full', 'fit']).optional(),
  variant: z.enum(['shadow', 'outline']).optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  href: safeUrl.optional().describe('Makes the whole card a link to this URL'),
}) satisfies z.ZodType<CardIntegrationProps>;

type AlertIntegrationProps = {
  tone: ComponentProps<typeof Alert>['tone'];
  message: ComponentProps<typeof Alert>['message'];
};
export const alertProps = z.object({
  tone: z.enum(['success', 'info', 'warning', 'error']),
  message: z.union([z.string(), z.array(z.string())]),
}) satisfies z.ZodType<AlertIntegrationProps>;

type CalloutIntegrationProps = {
  tone: ComponentProps<typeof Callout>['tone'];
  label?: ComponentProps<typeof Callout>['label'];
  // Integration-only: a spec cannot write the `children` the bare Callout
  // takes, so the body is plain text.
  content: string;
};
export const calloutProps = z.object({
  tone: z.enum(['success', 'info', 'warning', 'error']),
  label: z.string().optional(),
  content: z.string(),
}) satisfies z.ZodType<CalloutIntegrationProps>;

type SpinnerIntegrationProps = {
  label?: ComponentProps<typeof Spinner>['label'];
  size?: ComponentProps<typeof Spinner>['size'];
};
export const spinnerProps = z.object({
  label: z.string().optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
}) satisfies z.ZodType<SpinnerIntegrationProps>;

type ProgressIntegrationProps = {
  value?: number;
  max?: number;
  min?: number;
  label?: string;
};
export const progressProps = z.object({
  value: z
    .number()
    .optional()
    .describe('Current value; leave it out when progress is unknown'),
  max: z.number().optional().describe('Upper bound (100 when omitted)'),
  min: z.number().optional(),
  label: z.string().optional(),
}) satisfies z.ZodType<ProgressIntegrationProps>;

type SkeletonIntegrationProps = {
  shape?: ComponentProps<typeof Skeleton>['shape'];
  size?: ComponentProps<typeof Skeleton>['size'];
  animate?: ComponentProps<typeof Skeleton>['animate'];
};
export const skeletonProps = z.object({
  shape: z.enum(['rect', 'circle']).optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  animate: z.boolean().optional(),
}) satisfies z.ZodType<SkeletonIntegrationProps>;

type ToastIntegrationProps = {
  triggerLabel: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
};
export const toastProps = z.object({
  triggerLabel: z.string().describe('Text of the button that shows the toast'),
  tone: z.enum(['success', 'info', 'warning', 'error']),
  message: z.string(),
}) satisfies z.ZodType<ToastIntegrationProps>;

type SeparatorIntegrationProps = {
  orientation?: ComponentProps<typeof Separator>['orientation'];
  color?: ComponentProps<typeof Separator>['color'];
};
export const separatorProps = z.object({
  orientation: z.enum(['horizontal', 'vertical']).optional(),
  color: z.enum(['base', 'mute', 'subtle']).optional(),
}) satisfies z.ZodType<SeparatorIntegrationProps>;

type StackIntegrationProps = {
  direction?: ComponentProps<typeof Stack>['direction'];
  gap?: ComponentProps<typeof Stack>['gap'];
  padding?: ComponentProps<typeof Stack>['padding'];
  align?: ComponentProps<typeof Stack>['align'];
  justify?: ComponentProps<typeof Stack>['justify'];
};
export const stackProps = z.object({
  direction: z.enum(['row', 'column']).optional(),
  gap: z.enum(['none', 'sm', 'md', 'lg', 'xl']).optional(),
  padding: z.enum(['none', 'sm', 'md', 'lg', 'xl']).optional(),
  align: z.enum(['start', 'center', 'end', 'stretch']).optional(),
  justify: z.enum(['start', 'center', 'end', 'between']).optional(),
}) satisfies z.ZodType<StackIntegrationProps>;

type GridIntegrationProps = {
  cols?: ComponentProps<typeof Grid>['cols'];
  minItemSize?: ComponentProps<typeof Grid>['minItemSize'];
  gap?: ComponentProps<typeof Grid>['gap'];
};
export const gridProps = z.object({
  cols: z
    .union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
      z.literal(6),
      z.literal('auto-fill'),
      z.literal('auto-fit'),
    ])
    .optional(),
  minItemSize: z
    .union([
      z.literal(24),
      z.literal(32),
      z.literal(40),
      z.literal(48),
      z.literal(64),
      z.literal(80),
    ])
    .optional(),
  gap: z.enum(['none', 'sm', 'md', 'lg', 'xl']).optional(),
}) satisfies z.ZodType<GridIntegrationProps>;

type AnchorIntegrationProps = {
  label: string;
  href: string;
  openInNewTab?: boolean;
};
export const anchorProps = z.object({
  label: z.string(),
  href: safeUrl,
  openInNewTab: z.boolean().optional(),
}) satisfies z.ZodType<AnchorIntegrationProps>;

type BreadcrumbIntegrationProps = {
  size?: ComponentProps<typeof Breadcrumb.List>['size'];
  items: ReadonlyArray<{
    label: string;
    href?: string;
    current?: boolean;
  }>;
};
export const breadcrumbProps = z.object({
  size: z.enum(['sm', 'md', 'lg']).optional(),
  items: z
    .array(
      z.strictObject({
        label: z.string(),
        href: safeUrl.optional(),
        current: z.boolean().optional(),
      }),
    )
    .min(1)
    .describe(
      'Breadcrumb items; the one without href, or with current: true, is the current page',
    ),
}) satisfies z.ZodType<BreadcrumbIntegrationProps>;

type SideNavIntegrationProps = {
  label: string;
  groups: ReadonlyArray<{
    title: string;
    links: ReadonlyArray<{ label: string; href: string; current?: boolean }>;
  }>;
};
export const sideNavProps = z.object({
  label: z.string().describe('Accessible name of the navigation'),
  groups: z
    .array(
      z.strictObject({
        title: z.string(),
        links: z
          .array(
            z.strictObject({
              label: z.string(),
              href: safeUrl,
              current: z.boolean().optional(),
            }),
          )
          .min(1),
      }),
    )
    .min(1)
    .describe(
      'Groups of links, each under a title; the link with current: true is the page being shown',
    ),
}) satisfies z.ZodType<SideNavIntegrationProps>;

type PaginationIntegrationProps = {
  name: string;
  totalPages: number;
  defaultValue?: number;
  prevLabel?: string;
  nextLabel?: string;
  disabled?: boolean;
};
export const paginationProps = z.object({
  name: z.string(),
  totalPages: z.number(),
  defaultValue: z.number().optional(),
  prevLabel: z.string().optional(),
  nextLabel: z.string().optional(),
  disabled: z.boolean().optional(),
}) satisfies z.ZodType<PaginationIntegrationProps>;

type StepperIntegrationProps = {
  label: string;
  steps: ReadonlyArray<{ label: string; description?: string }>;
  value: number;
  orientation?: ComponentProps<typeof Stepper>['orientation'];
};
export const stepperProps = z.object({
  label: z.string().describe('Accessible name of the list of steps'),
  steps: z
    .array(
      z.strictObject({
        label: z.string(),
        description: z.string().optional(),
      }),
    )
    .min(1)
    .describe('Steps in order'),
  value: z
    .int()
    .min(0)
    .describe(
      'Index of the current step, from 0; the number of steps when every step is done',
    ),
  orientation: z.enum(['horizontal', 'vertical']).optional(),
}) satisfies z.ZodType<StepperIntegrationProps>;

type TabsIntegrationProps = {
  label?: string;
  tabs: ReadonlyArray<{ label: string; content: string }>;
};
export const tabsProps = z.object({
  label: z.string().optional().describe('Accessible name of the tab list'),
  tabs: z
    .array(z.strictObject({ label: z.string(), content: z.string() }))
    .min(1)
    .describe('Label and text panel of each tab'),
}) satisfies z.ZodType<TabsIntegrationProps>;

type LabelIntegrationProps = { label: string; helpText?: string };
const fieldLabel = () => z.string().describe('Visible label of the field');
const fieldHelpText = () =>
  z.string().optional().describe('Help text shown under the field');
const fieldRequired = () =>
  z
    .boolean()
    .optional()
    .describe('Marks the field as required, next to its label');

// TextField と Textarea はキーが揃っているが、`textareaProps = textFieldProps`
// のようにインスタンスを共有してはいけない（冒頭「スキーマの実体が同一性」参照）。
// 形だけを spread して別インスタンスにする。
const textInputShape = {
  name: z.string(),
  label: fieldLabel(),
  placeholder: z.string().optional(),
  defaultValue: z.string().optional(),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  readOnly: z.boolean().optional(),
};

type TextInputIntegrationProps = {
  name: string;
  placeholder?: string;
  defaultValue?: string;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
};

const DATE_TIME_FORMATS: ReadonlyMap<
  string,
  { format: string; schema: z.ZodType<string> }
> = new Map([
  ['date', { format: 'YYYY-MM-DD', schema: z.iso.date() }],
  ['time', { format: 'HH:MM or HH:MM:SS', schema: z.iso.time() }],
  [
    'datetime-local',
    {
      format: 'YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS',
      schema: z.iso.datetime({ local: true }),
    },
  ],
  [
    'month',
    {
      format: 'YYYY-MM',
      schema: z.string().regex(/^\d{4}-(?:0[1-9]|1[0-2])$/u),
    },
  ],
  [
    'week',
    {
      format: 'YYYY-Www',
      schema: z.string().regex(/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/u),
    },
  ],
]);

const defaultValueFitsType = (
  props: { type?: unknown; defaultValue?: unknown },
  ctx: z.RefinementCtx,
): void => {
  const { type, defaultValue } = props;
  if (typeof type !== 'string' || typeof defaultValue !== 'string') {
    return;
  }
  const kind = DATE_TIME_FORMATS.get(type);
  if (kind !== undefined && !kind.schema.safeParse(defaultValue).success) {
    ctx.addIssue({
      code: 'custom',
      path: ['defaultValue'],
      message: `Expected ${kind.format} for type "${type}", received "${defaultValue}"`,
    });
  }
};

type TextFieldIntegrationProps = TextInputIntegrationProps &
  LabelIntegrationProps & {
    type?: TextInputType;
    required?: boolean;
  };
export const textFieldProps = z
  .object({
    ...textInputShape,
    type: z
      .enum([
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
      ])
      .optional()
      .describe(
        'Kind of value the field takes (text when omitted); a date or time kind holds the input format, such as YYYY-MM-DD for date',
      ),
    helpText: fieldHelpText(),
    required: fieldRequired(),
  })
  .superRefine(defaultValueFitsType, {
    when: whenParsed('type', 'defaultValue'),
  }) satisfies z.ZodType<TextFieldIntegrationProps>;

type TextareaIntegrationProps = TextInputIntegrationProps &
  LabelIntegrationProps & {
    rows?: ComponentProps<typeof Textarea>['rows'];
    autoResize?: ComponentProps<typeof Textarea>['autoResize'];
    required?: boolean;
  };
export const textareaProps = z.object({
  ...textInputShape,
  rows: z
    .int()
    .min(1)
    .max(40)
    .optional()
    .describe('Number of rows shown at first'),
  autoResize: z
    .boolean()
    .optional()
    .describe('Grow the height to fit the text'),
  helpText: fieldHelpText(),
  required: fieldRequired(),
}) satisfies z.ZodType<TextareaIntegrationProps>;

type PasswordInputIntegrationProps = LabelIntegrationProps & {
  name: string;
  placeholder?: string;
  defaultValue?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const passwordInputProps = z.object({
  name: z.string(),
  label: fieldLabel(),
  placeholder: z.string().optional(),
  defaultValue: z.string().optional(),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  helpText: fieldHelpText(),
  required: fieldRequired(),
}) satisfies z.ZodType<PasswordInputIntegrationProps>;

// NumberField と Slider も同様に、インスタンスではなく形だけを共有する。
const numericInputShape = {
  name: z.string(),
  label: fieldLabel(),
  defaultValue: z.number().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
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
export const numberFieldProps = z.object({
  ...numericInputShape,
  helpText: fieldHelpText(),
  required: fieldRequired(),
}) satisfies z.ZodType<NumberFieldIntegrationProps>;

type SliderIntegrationProps = NumericInputIntegrationProps;
export const sliderProps = z.object({
  ...numericInputShape,
  min: z.number().optional().describe('Lower bound (0 when omitted)'),
  max: z.number().optional().describe('Upper bound (100 when omitted)'),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<SliderIntegrationProps>;

// 値は `<input type="date">` の value と同じ YYYY-MM-DD で、LLM が別の書式で
// 書くと検証で弾く
const isoDate = () => z.iso.date();

type DatePickerIntegrationProps = LabelIntegrationProps & {
  name: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const datePickerProps = z.object({
  name: z.string(),
  label: fieldLabel(),
  defaultValue: isoDate().optional().describe('YYYY-MM-DD'),
  min: isoDate().optional().describe('Earliest date that can be entered'),
  max: isoDate().optional().describe('Latest date that can be entered'),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  required: fieldRequired(),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<DatePickerIntegrationProps>;

type CalendarIntegrationProps = {
  name: string;
  defaultValue?: string;
  min?: string;
  max?: string;
};
export const calendarProps = z.object({
  name: z.string().describe('State key the picked date is stored under'),
  defaultValue: isoDate().optional().describe('YYYY-MM-DD'),
  min: isoDate().optional().describe('Earliest date that can be picked'),
  max: isoDate().optional().describe('Latest date that can be picked'),
}) satisfies z.ZodType<CalendarIntegrationProps>;

type RangeSliderIntegrationProps = LabelIntegrationProps & {
  name: string;
  defaultValue?: readonly [number, number];
  min?: number;
  max?: number;
  step?: number;
  invalid?: boolean;
  disabled?: boolean;
};
export const rangeSliderProps = z.object({
  name: z
    .string()
    .describe('Both thumbs submit under this name, lower value first'),
  label: fieldLabel(),
  defaultValue: z
    .tuple([z.number(), z.number()])
    .optional()
    .describe('[lower, upper]; the whole range when omitted'),
  min: z.number().optional().describe('Lower bound (0 when omitted)'),
  max: z.number().optional().describe('Upper bound (100 when omitted)'),
  step: z.number().optional(),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<RangeSliderIntegrationProps>;

// 値は `<ColorPicker>` の欄と同じ #rrggbb。大文字は部品が小文字にそろえる
const hexColor = () => z.string().regex(/^#[0-9a-fA-F]{6}$/u);

type ColorPickerIntegrationProps = LabelIntegrationProps & {
  name: string;
  defaultValue?: string;
  swatches?: ComponentProps<typeof ColorPicker>['swatches'];
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const colorPickerProps = z.object({
  name: z.string(),
  label: fieldLabel(),
  defaultValue: hexColor().optional().describe('#rrggbb'),
  swatches: z
    .array(
      z.strictObject({
        value: hexColor().describe('#rrggbb'),
        label: z
          .string()
          .describe('Name of the color, read out for the swatch'),
      }),
    )
    .optional()
    .describe('Preset colors offered as buttons'),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  required: fieldRequired(),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<ColorPickerIntegrationProps>;

type CheckboxIntegrationProps = {
  name: string;
  label: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  helpText?: ComponentProps<typeof Checkbox>['helpText'];
  required?: boolean;
};
export const checkboxProps = z.object({
  name: z.string(),
  label: z.string(),
  defaultChecked: z.boolean().optional(),
  disabled: z.boolean().optional(),
  helpText: fieldHelpText(),
  required: fieldRequired(),
}) satisfies z.ZodType<CheckboxIntegrationProps>;

type SwitchIntegrationProps = {
  name: string;
  label: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  helpText?: ComponentProps<typeof Switch>['helpText'];
};
export const switchProps = z.object({
  name: z.string(),
  label: z.string(),
  defaultChecked: z.boolean().optional(),
  disabled: z.boolean().optional(),
  invalid: z.boolean().optional(),
  required: fieldRequired(),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<SwitchIntegrationProps>;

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
const selectOption = z.strictObject({
  value: z
    .string()
    .min(
      1,
      'Expected a non-empty value: an empty string stands for no choice, which a Select offers with placeholder',
    ),
  label: z.string(),
});
const radioCardOption = selectOption.extend({
  description: z.string().optional(),
  disabled: z.boolean().optional(),
});

// rowsFitColumns と同じく、options が無いまま呼ばれることもある
const defaultValueIsOption = (
  props: { options?: unknown; defaultValue?: unknown; placeholder?: unknown },
  ctx: z.RefinementCtx,
): void => {
  const { options, defaultValue, placeholder } = props;
  if (!Array.isArray(options)) {
    return;
  }
  const values = [
    ...(placeholder === undefined ? [] : ['']),
    ...(options as unknown[]).flatMap((option) =>
      typeof option === 'object' &&
      option !== null &&
      'value' in option &&
      typeof option.value === 'string'
        ? [option.value]
        : [],
    ),
  ];
  const chosen: ReadonlyArray<readonly [Array<string | number>, unknown]> =
    Array.isArray(defaultValue)
      ? (defaultValue as unknown[]).map((value, index) => [
          ['defaultValue', index],
          value,
        ])
      : [[['defaultValue'], defaultValue]];
  for (const [path, value] of chosen) {
    if (typeof value === 'string' && !values.includes(value)) {
      ctx.addIssue({
        code: 'custom',
        path,
        message: `Expected the value of an option (${values.map((v) => `"${v}"`).join(' | ')}), received "${value}"`,
      });
    }
  }
};
const whenOptionsParsed = { when: whenParsed('options', 'defaultValue') };

export const selectProps = z
  .object({
    name: z.string(),
    label: fieldLabel(),
    options: z.array(selectOption).min(1).describe('Choices (value / label)'),
    defaultValue: z.string().optional(),
    invalid: z.boolean().optional(),
    disabled: z.boolean().optional(),
    helpText: fieldHelpText(),
    required: fieldRequired(),
    placeholder: z
      .string()
      .optional()
      .describe(
        'Label of a first option that stands for no choice; the select starts on it unless defaultValue names an option',
      ),
  })
  .superRefine(defaultValueIsOption, {
    when: whenParsed('options', 'defaultValue', 'placeholder'),
  }) satisfies z.ZodType<SelectIntegrationProps>;

type RadioIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
};
export const radioProps = z
  .object({
    name: z.string(),
    label: fieldLabel(),
    options: z.array(selectOption).min(1),
    defaultValue: z.string().optional(),
    disabled: z.boolean().optional(),
    helpText: fieldHelpText(),
    required: fieldRequired(),
  })
  .superRefine(
    defaultValueIsOption,
    whenOptionsParsed,
  ) satisfies z.ZodType<RadioIntegrationProps>;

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
export const radioCardProps = z
  .object({
    name: z.string(),
    label: fieldLabel(),
    options: z.array(radioCardOption).min(1),
    defaultValue: z.string().optional(),
    invalid: z.boolean().optional(),
    disabled: z.boolean().optional(),
    helpText: fieldHelpText(),
    required: fieldRequired(),
  })
  .superRefine(
    defaultValueIsOption,
    whenOptionsParsed,
  ) satisfies z.ZodType<RadioCardIntegrationProps>;

type CheckboxCardIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly RadioCardOption[];
  defaultValue?: readonly string[];
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const checkboxCardProps = z
  .object({
    name: z.string(),
    label: fieldLabel(),
    options: z.array(radioCardOption).min(1),
    defaultValue: z.array(z.string()).optional(),
    invalid: z.boolean().optional(),
    disabled: z.boolean().optional(),
    helpText: fieldHelpText(),
    required: fieldRequired(),
  })
  .superRefine(
    defaultValueIsOption,
    whenOptionsParsed,
  ) satisfies z.ZodType<CheckboxCardIntegrationProps>;

type ListBoxIntegrationProps = {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: string;
  label: NonNullable<ComponentProps<typeof ListBox>['label']>;
};
export const listBoxProps = z
  .object({
    name: z.string().describe('State key the chosen value is stored under'),
    label: z
      .string()
      .describe(
        'Name of the button that opens the list, read out before the chosen option',
      ),
    options: z.array(selectOption).min(1),
    defaultValue: z.string().optional(),
  })
  .superRefine(
    defaultValueIsOption,
    whenOptionsParsed,
  ) satisfies z.ZodType<ListBoxIntegrationProps>;

type CheckboxGroupIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: readonly string[];
  required?: boolean;
};
export const checkboxGroupProps = z
  .object({
    name: z.string(),
    label: fieldLabel(),
    options: z.array(selectOption).min(1),
    defaultValue: z.array(z.string()).optional(),
    helpText: fieldHelpText(),
    required: fieldRequired(),
  })
  .superRefine(
    defaultValueIsOption,
    whenOptionsParsed,
  ) satisfies z.ZodType<CheckboxGroupIntegrationProps>;

type MultiComboboxIntegrationProps = LabelIntegrationProps & {
  name: string;
  options: readonly SelectOption[];
  defaultValue?: readonly string[];
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};
export const multiComboboxProps = z.object({
  name: z.string(),
  label: fieldLabel(),
  options: z.array(selectOption).min(1),
  defaultValue: z.array(z.string()).optional(),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  helpText: fieldHelpText(),
  required: fieldRequired(),
}) satisfies z.ZodType<MultiComboboxIntegrationProps>;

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
export const comboboxProps = z.object({
  name: z.string(),
  label: fieldLabel(),
  options: z
    .array(selectOption)
    .min(1)
    .describe('Choices (value / label); typing filters them by label'),
  defaultValue: z.string().optional().describe('value of the chosen option'),
  placeholder: z.string().optional(),
  invalid: z.boolean().optional(),
  disabled: z.boolean().optional(),
  required: fieldRequired(),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<ComboboxIntegrationProps>;

type FileFieldIntegrationProps = LabelIntegrationProps & {
  triggerLabel?: string;
  multiple?: boolean;
  maxFiles?: number;
  clearable?: boolean;
  dropzone?: boolean;
};
export const fileFieldProps = z.object({
  label: fieldLabel(),
  triggerLabel: z
    .string()
    .optional()
    .describe(
      'Text of the file picker button (the built-in wording when omitted)',
    ),
  multiple: z.boolean().optional(),
  maxFiles: z.number().optional(),
  clearable: z.boolean().optional(),
  // 後から足したので末尾に置く（冒頭「キーの並び順は契約」参照）
  dropzone: z
    .boolean()
    .optional()
    .describe('Show an area files can be dropped onto, with the button in it'),
  helpText: fieldHelpText(),
}) satisfies z.ZodType<FileFieldIntegrationProps>;

export const formProps = z.object({});

type DialogIntegrationProps = {
  triggerLabel: string;
  title: string;
  side?: ComponentProps<typeof Dialog>['side'];
};
export const dialogProps = z.object({
  triggerLabel: z.string().describe('Text of the button that opens the dialog'),
  title: z.string(),
  side: z.enum(['center', 'bottom']).optional(),
}) satisfies z.ZodType<DialogIntegrationProps>;

type DrawerIntegrationProps = {
  triggerLabel: string;
  title: string;
  side?: ComponentProps<typeof Drawer>['side'];
};
export const drawerProps = z.object({
  triggerLabel: z.string().describe('Text of the button that opens the drawer'),
  title: z.string(),
  side: z.enum(['left', 'right']).optional(),
}) satisfies z.ZodType<DrawerIntegrationProps>;

type PopoverIntegrationProps = { triggerLabel: string };
export const popoverProps = z.object({
  triggerLabel: z
    .string()
    .describe('Text of the button that opens the popover'),
}) satisfies z.ZodType<PopoverIntegrationProps>;

type TooltipIntegrationProps = { triggerLabel: string; content: string };
export const tooltipProps = z.object({
  triggerLabel: z
    .string()
    .describe('Text of the trigger that shows the tooltip'),
  content: z.string().describe('Text of the tooltip'),
}) satisfies z.ZodType<TooltipIntegrationProps>;

type ToolbarIntegrationProps = {
  label: string;
  items: ReadonlyArray<{ label: string; icon?: z.infer<typeof iconName> }>;
  orientation?: ComponentProps<typeof Toolbar.Root>['orientation'];
};
export const toolbarProps = z.object({
  label: z.string().describe('Accessible name of the toolbar'),
  items: z
    .array(
      z.strictObject({
        label: z.string(),
        icon: iconName
          .optional()
          .describe('Show only this icon; label becomes its accessible name'),
      }),
    )
    .min(1)
    .describe('Buttons in the toolbar, in order'),
  orientation: z.enum(['horizontal', 'vertical']).optional(),
}) satisfies z.ZodType<ToolbarIntegrationProps>;

type DropdownMenuIntegrationProps = { triggerLabel: string };
export const dropdownMenuProps = z.object({
  triggerLabel: z.string(),
}) satisfies z.ZodType<DropdownMenuIntegrationProps>;

type DropdownMenuItemIntegrationProps = { label: string };
export const dropdownMenuItemProps = z.object({
  label: z.string(),
}) satisfies z.ZodType<DropdownMenuItemIntegrationProps>;

export type ButtonProps = z.infer<typeof buttonProps>;
export type BadgeProps = z.infer<typeof badgeProps>;
export type HeadingProps = z.infer<typeof headingProps>;
export type AlertProps = z.infer<typeof alertProps>;
export type CalloutProps = z.infer<typeof calloutProps>;
export type SpinnerProps = z.infer<typeof spinnerProps>;
export type SeparatorProps = z.infer<typeof separatorProps>;
export type StackProps = z.infer<typeof stackProps>;
export type TextFieldProps = z.infer<typeof textFieldProps>;
export type CheckboxProps = z.infer<typeof checkboxProps>;
export type SwitchProps = z.infer<typeof switchProps>;
export type CardProps = z.infer<typeof cardProps>;
export type SelectProps = z.infer<typeof selectProps>;
export type TabsProps = z.infer<typeof tabsProps>;
export type StepperProps = z.infer<typeof stepperProps>;
export type IconName = z.infer<typeof iconName>;
export type IconProps = z.infer<typeof iconProps>;
export type IconButtonProps = z.infer<typeof iconButtonProps>;
export type CopyButtonProps = z.infer<typeof copyButtonProps>;
export type AnchorProps = z.infer<typeof anchorProps>;
export type AvatarProps = z.infer<typeof avatarProps>;
export type CodeProps = z.infer<typeof codeProps>;
export type KbdProps = z.infer<typeof kbdProps>;
export type EmptyStateProps = z.infer<typeof emptyStateProps>;
export type CarouselProps = z.infer<typeof carouselProps>;
export type ProgressProps = z.infer<typeof progressProps>;
export type SkeletonProps = z.infer<typeof skeletonProps>;
export type AccordionProps = z.infer<typeof accordionProps>;
export type BreadcrumbProps = z.infer<typeof breadcrumbProps>;
export type SideNavProps = z.infer<typeof sideNavProps>;
export type TableProps = z.infer<typeof tableProps>;
export type DataTableProps = z.infer<typeof dataTableProps>;
export type TreeProps = z.infer<typeof treeProps>;
export type TextareaProps = z.infer<typeof textareaProps>;
export type PasswordInputProps = z.infer<typeof passwordInputProps>;
export type NumberFieldProps = z.infer<typeof numberFieldProps>;
export type SliderProps = z.infer<typeof sliderProps>;
export type RangeSliderProps = z.infer<typeof rangeSliderProps>;
export type ColorPickerProps = z.infer<typeof colorPickerProps>;
export type DatePickerProps = z.infer<typeof datePickerProps>;
export type CalendarProps = z.infer<typeof calendarProps>;
export type RadioProps = z.infer<typeof radioProps>;
export type RadioCardProps = z.infer<typeof radioCardProps>;
export type CheckboxCardProps = z.infer<typeof checkboxCardProps>;
export type PaginationProps = z.infer<typeof paginationProps>;
export type GridProps = z.infer<typeof gridProps>;
export type FormProps = z.infer<typeof formProps>;
export type DialogProps = z.infer<typeof dialogProps>;
export type DrawerProps = z.infer<typeof drawerProps>;
export type PopoverProps = z.infer<typeof popoverProps>;
export type TooltipProps = z.infer<typeof tooltipProps>;
export type DropdownMenuProps = z.infer<typeof dropdownMenuProps>;
export type DropdownMenuItemProps = z.infer<typeof dropdownMenuItemProps>;
export type ToolbarProps = z.infer<typeof toolbarProps>;
export type ToastProps = z.infer<typeof toastProps>;
export type ListBoxProps = z.infer<typeof listBoxProps>;
export type CheckboxGroupProps = z.infer<typeof checkboxGroupProps>;
export type ComboboxProps = z.infer<typeof comboboxProps>;
export type MultiComboboxProps = z.infer<typeof multiComboboxProps>;
export type FileFieldProps = z.infer<typeof fileFieldProps>;

// satisfies は enum の narrowing しか検知しない。本体が値を追加したときの
// 追従漏れを塞ぐため、本体ユニオンが schema の enum に被覆されているかを型で
// 検査する。本体に値が増えると AssertCovered の制約違反でコンパイルが止まる。
type CoversComponent<Component, Zod> = [
  Exclude<NonNullable<Component>, Zod>,
] extends [never]
  ? true
  : { readonly __missingFromZodEnum: Exclude<NonNullable<Component>, Zod> };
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
