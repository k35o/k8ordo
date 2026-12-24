import { explain, field, read } from '@k8ordo/field';
import type { Field, FieldData, Issue, ObjectData } from '@k8ordo/field';
import type { InputOf } from '@k8ordo/field/standard';

import { crossChecks } from './cross-checks';
import type { PropIssue } from './cross-checks';
import * as s from './schemas';

/**
 * A field's value as a generative-UI format holds it: which prop carries the
 * value the field starts from, and what it starts from when nothing is bound.
 */
export type CatalogValue<P, V> = {
  /** The prop a format binds to its state (`defaultValue`, `defaultChecked`). */
  prop: keyof P & string;
  /** The value the field starts from when the format binds nothing to `prop`. */
  initial: (props: P) => V;
  /**
   * What the format's state may hold for the field: the `value` its renderer
   * takes. It checks the type alone. `props` asks more of what the
   * model writes at `prop` (a date's format, the value of an option), which
   * the state need not keep while the user edits the field.
   */
  schema: Field<V>;
};

/** One component of the catalog, described without any generative-UI format. */
export type CatalogEntry<
  P extends Field<unknown, ObjectData> = Field<unknown, ObjectData>,
  V = never,
> = {
  /** What the component is, for the model. English, whatever the app's locale. */
  description: string;
  /**
   * The props a model may write, as a `field.object` of `@k8ordo/field`:
   * plain data, a declaration per prop in `props.fields`. The order of the
   * keys is part of the contract (see `schemas.ts`).
   *
   * It describes the props to a format; `parseCatalogProps` is what checks
   * them. A declaration says nothing of an unknown key, nor of props against
   * each other (a `Table` row against its columns, a date `TextField`'s
   * `defaultValue` against its `type`).
   */
  props: P;
  /** Present when the component lays out children of its own (Stack, Card, Dialog…). */
  children?: true;
  /** Present when the component is a field whose value a format can bind to its state. */
  value?: CatalogValue<InputOf<P>, V>;
  /**
   * What the user can do to the component that the application hears about,
   * by name, each described for the model. A format binds an event to its own
   * action (A2UI's `action`, json-render's `on`, an OpenUI action), and the
   * renderer receives the bound ones as `on`.
   */
  events?: Readonly<Record<string, string>>;
};

const entry = <
  const P extends Field<unknown, ObjectData>,
  V = never,
  const E extends Readonly<Record<string, string>> = never,
>(
  definition: CatalogEntry<P, V> & { events?: E },
): CatalogEntry<P, V> & { events?: E } => definition;

const press = (description: string) => ({ press: description }) as const;

/**
 * `@k8ordo/ui/catalog` (server-safe)
 *
 * Every component a model may place, described for no format in particular:
 * what it is, the props it takes, whether it holds children, and which prop
 * is its value. A json-render catalog, an OpenUI library, or an A2UI catalog
 * is built from this by mapping over the entries; the drawing side is
 * `@k8ordo/ui/catalog/render`.
 *
 * @example
 * import { catalog } from '@k8ordo/ui/catalog';
 *
 * for (const [name, { description, props }] of Object.entries(catalog)) {
 *   // register `name` with the format you use
 * }
 */
export const catalog = {
  Stack: entry({
    description:
      'Layout container that places its children in a row or a column with even spacing. gap sets the space between children and padding (none to xl) the space inside; give a section padding when it needs room around its content.',
    props: s.stackProps,
    children: true,
  }),
  Grid: entry({
    description:
      'Places its children in a grid. Set cols (1 to 6, auto-fill, or auto-fit) and gap; with auto-fill or auto-fit, minItemSize sets the smallest size of each cell.',
    props: s.gridProps,
    children: true,
  }),
  Card: entry({
    description:
      'Card that groups content (a container). size (sm/md/lg, default md) sets its inner padding, so a Stack inside it needs no padding of its own. With href the whole card is a link; binding press makes the whole card a button instead. Links and buttons inside it stay pressable on their own.',
    props: s.cardProps,
    children: true,
    events: press('The user pressed the card.'),
  }),
  Form: entry({
    description:
      'Wrapper for form elements (a vertical layout). It submits nothing and validates nothing by itself, Enter included: report a submission with the press of a Button inside it, and check the values that press reports.',
    props: s.formProps,
    children: true,
  }),
  Carousel: entry({
    description:
      'Horizontally scrolling carousel with previous and next buttons. Each child is one slide. slideSize sets how much of the track one slide takes (full, lg, md for two, sm for three).',
    props: s.carouselProps,
    children: true,
  }),
  Button: entry({
    description:
      'Action button. With href it renders as a link (<a>) and reports no press.',
    props: s.buttonProps,
    events: press('The user pressed the button.'),
  }),
  IconButton: entry({
    description:
      'Icon-only button (label is required and shown as its tooltip).',
    props: s.iconButtonProps,
    events: press('The user pressed the button.'),
  }),
  CopyButton: entry({
    description:
      'Button that copies value to the clipboard and confirms it. With iconOnly, label becomes its tooltip.',
    props: s.copyButtonProps,
  }),
  Toolbar: entry({
    description:
      'Row (or column) of buttons that arrow keys move between, e.g. formatting actions. Give each item an icon to show only the icon.',
    props: s.toolbarProps,
  }),
  Anchor: entry({ description: 'Text link.', props: s.anchorProps }),
  Breadcrumb: entry({
    description: 'Breadcrumb trail.',
    props: s.breadcrumbProps,
  }),
  Pagination: entry({
    description: 'Pagination.',
    props: s.paginationProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? 1,
      schema: field.number({ required: true }),
    },
  }),
  Stepper: entry({
    description:
      'Steps of a process in order, marking the ones done and the current one (display only).',
    props: s.stepperProps,
  }),
  SideNav: entry({
    description:
      'Side navigation: groups of links, each group under a small title. Mark the page being shown with current: true.',
    props: s.sideNavProps,
  }),
  Badge: entry({
    description: 'Badge for a status or a label.',
    props: s.badgeProps,
  }),
  Heading: entry({ description: 'Heading (h1 to h6).', props: s.headingProps }),
  Avatar: entry({
    description: 'Avatar (an image or initials).',
    props: s.avatarProps,
  }),
  Code: entry({ description: 'Inline code or value.', props: s.codeProps }),
  Kbd: entry({
    description:
      'Keyboard shortcut. keys lists the keys pressed together, and each is drawn as its own key cap.',
    props: s.kbdProps,
  }),
  EmptyState: entry({
    description:
      'Placeholder for a list, table, or search with nothing to show: a title, an optional description, and an optional icon.',
    props: s.emptyStateProps,
  }),
  Icon: entry({ description: 'Icon, chosen by name.', props: s.iconProps }),
  Alert: entry({
    description:
      'Alert that reports a status. message is a string or an array of strings.',
    props: s.alertProps,
  }),
  Callout: entry({
    description:
      'Note inside the content (a tip, a caveat). Unlike Alert, it is not announced as a status. content is plain text; label is an optional bold line above it.',
    props: s.calloutProps,
  }),
  Spinner: entry({ description: 'Loading spinner.', props: s.spinnerProps }),
  Progress: entry({
    description:
      'Progress bar. Leave value out when progress is unknown; it then shows an animated bar.',
    props: s.progressProps,
  }),
  Skeleton: entry({
    description: 'Loading placeholder.',
    props: s.skeletonProps,
  }),
  Separator: entry({ description: 'Divider line.', props: s.separatorProps }),
  Tabs: entry({
    description:
      'Tabs. Each tab has a label and text content; content must be a plain string.',
    props: s.tabsProps,
  }),
  Accordion: entry({
    description:
      'Accordion of items that open and close. Each item has a title and text content; content must be a plain string.',
    props: s.accordionProps,
  }),
  Table: entry({
    description:
      'Table with columns (the headers) and rows (the cell strings of each row). Every row must have exactly as many cells as there are columns.',
    props: s.tableProps,
  }),
  DataTable: entry({
    description:
      'Table the reader can sort (by the columns marked sortable) and, with selectable, pick rows from. Use it for records someone works through; use Table for data only read. Every row must have exactly as many cells as there are columns.',
    props: s.dataTableProps,
  }),
  Tree: entry({
    description:
      'Tree of nodes that open and close, such as files and folders, navigable with the arrow keys. List every node flat; a child names its parent by parentId.',
    props: s.treeProps,
  }),
  Dialog: entry({
    description:
      'Dialog over the page that a button labeled triggerLabel opens, headed by title with a close button. side puts it in the center (the default) or along the bottom edge.',
    props: s.dialogProps,
    children: true,
  }),
  Drawer: entry({
    description:
      'Panel along the left or right edge of the page (side, right by default) that a button labeled triggerLabel opens, headed by title with a close button.',
    props: s.drawerProps,
    children: true,
  }),
  Popover: entry({
    description: 'Popover that a button labeled triggerLabel opens and closes.',
    props: s.popoverProps,
    children: true,
  }),
  Tooltip: entry({
    description: 'Tooltip shown on hover or focus.',
    props: s.tooltipProps,
  }),
  DropdownMenu: entry({
    description:
      'Dropdown menu that a button labeled triggerLabel opens. Its children are its items, each a DropdownMenuItem.',
    props: s.dropdownMenuProps,
    children: true,
  }),
  DropdownMenuItem: entry({
    description:
      'One item of a DropdownMenu; place it only as a child of a DropdownMenu.',
    props: s.dropdownMenuItemProps,
    events: press('The user chose the item.'),
  }),
  Toast: entry({
    description: 'Toast notification that a button labeled triggerLabel shows.',
    props: s.toastProps,
  }),
  TextField: entry({
    description:
      'Single-line text input. type picks the kind of value: an email address, a URL, a date, a time, and so on. A password is a PasswordInput, and a number a NumberField.',
    props: s.textFieldProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  Textarea: entry({
    description: 'Multi-line text input.',
    props: s.textareaProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  PasswordInput: entry({
    description: 'Password input.',
    props: s.passwordInputProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  NumberField: entry({
    description: 'Number input.',
    props: s.numberFieldProps,
    value: {
      prop: 'defaultValue',
      initial: (props): number | null => props.defaultValue ?? null,
      schema: field.nullable(field.number()),
    },
  }),
  Slider: entry({
    description: 'Slider.',
    props: s.sliderProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? props.min ?? 0,
      schema: field.number({ required: true }),
    },
  }),
  RangeSlider: entry({
    description:
      'Slider with two thumbs for picking a range. Its value is [lower, upper].',
    props: s.rangeSliderProps,
    value: {
      prop: 'defaultValue',
      initial: (props): number[] =>
        props.defaultValue ?? [props.min ?? 0, props.max ?? 100],
      schema: field.present(
        field.list(field.number({ required: true }), { min: 2, max: 2 }),
      ),
    },
  }),
  DatePicker: entry({
    description:
      'Date input with a visible label and a button that opens a calendar. Dates are YYYY-MM-DD strings.',
    props: s.datePickerProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  Calendar: entry({
    description:
      'Month calendar shown inline for picking one day (YYYY-MM-DD). It submits nothing; in a form, use DatePicker.',
    props: s.calendarProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  ColorPicker: entry({
    description:
      'Color input with a visible label: a #rrggbb text field, hue / saturation / lightness sliders, and optional preset swatches.',
    props: s.colorPickerProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  Combobox: entry({
    description:
      'Text field with a visible label that filters a list of options as you type, for picking one. Prefer it to Select when there are many options.',
    props: s.comboboxProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  Checkbox: entry({
    description: 'Checkbox.',
    props: s.checkboxProps,
    value: {
      prop: 'defaultChecked',
      initial: (props) => props.defaultChecked ?? false,
      schema: field.present(field.boolean()),
    },
  }),
  Switch: entry({
    description: 'On/off switch.',
    props: s.switchProps,
    value: {
      prop: 'defaultChecked',
      initial: (props) => props.defaultChecked ?? false,
      schema: field.present(field.boolean()),
    },
  }),
  Select: entry({
    description:
      'Dropdown select. One option is always chosen, the first unless defaultValue names another; with placeholder it starts with none chosen instead.',
    props: s.selectProps,
    value: {
      prop: 'defaultValue',
      initial: (props) =>
        props.defaultValue ??
        (props.placeholder === undefined
          ? (props.options[0]?.value ?? '')
          : ''),
      schema: field.present(field.string()),
    },
  }),
  Radio: entry({
    description:
      'Radio buttons for a single choice. None is chosen at the start unless defaultValue names an option.',
    props: s.radioProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  RadioCard: entry({
    description:
      'Single choice presented as cards. None is chosen at the start unless defaultValue names an option.',
    props: s.radioCardProps,
    value: {
      prop: 'defaultValue',
      initial: (props) => props.defaultValue ?? '',
      schema: field.present(field.string()),
    },
  }),
  CheckboxCard: entry({
    description: 'Multiple choice presented as cards.',
    props: s.checkboxCardProps,
    value: {
      prop: 'defaultValue',
      initial: (props): string[] => props.defaultValue ?? [],
      schema: field.present(field.list(field.present(field.string()))),
    },
  }),
  CheckboxGroup: entry({
    description: 'Group of checkboxes.',
    props: s.checkboxGroupProps,
    value: {
      prop: 'defaultValue',
      initial: (props): string[] => props.defaultValue ?? [],
      schema: field.present(field.list(field.present(field.string()))),
    },
  }),
  MultiCombobox: entry({
    description:
      'Text field with a visible label that filters a list of options as you type, for picking several, shown as removable tags. Drawn by Combobox with multiple.',
    props: s.multiComboboxProps,
    value: {
      prop: 'defaultValue',
      initial: (props): string[] => props.defaultValue ?? [],
      schema: field.present(field.list(field.present(field.string()))),
    },
  }),
  FileField: entry({
    description:
      'File picker field. With dropzone, files can also be dropped onto it.',
    props: s.fileFieldProps,
  }),
};

/** The name of a component in the catalog. */
export type CatalogName = keyof typeof catalog;

/** The props a model writes for the component `N`. */
export type CatalogProps<N extends CatalogName> = InputOf<
  (typeof catalog)[N]['props']
>;

/** The events the component `N` reports (`never` for a component with none). */
export type CatalogEventOf<N extends CatalogName> =
  (typeof catalog)[N] extends { events?: infer E }
    ? [E] extends [undefined]
      ? never
      : keyof NonNullable<E> & string
    : never;

/** The value of the field `N` (`never` for a component that is not a field). */
export type CatalogValueOf<N extends CatalogName> =
  (typeof catalog)[N] extends {
    value?: { initial: (props: never) => infer V };
  }
    ? V
    : never;

/**
 * An entry of `catalog` with the types of its component erased, for a glue
 * that maps over the catalog and so knows a component's name only at run
 * time. Every entry is assignable to it, with no cast.
 *
 * @example
 * const entry: AnyCatalogEntry = catalog[name];
 * const initial = entry.value?.initial(props);
 */
export type AnyCatalogEntry = {
  description: string;
  props: Field<unknown, ObjectData>;
  children?: true;
  value?: {
    prop: string;
    // メソッドで書くと引数が双変になり、props の型が項目ごとに違う initial を
    // どれもそのまま代入できる。関数型のプロパティで書くと 1 つも代入できない
    // oxlint-disable-next-line typescript/method-signature-style -- 上のとおり
    initial(props: Record<string, unknown>): unknown;
    schema: Field;
  };
  events?: Readonly<Record<string, string>>;
};

/**
 * Cross-cutting constraints a model most often breaks, for the format's
 * system prompt (json-render's `customRules`, OpenUI's `additionalRules`).
 */
export const catalogRules: readonly string[] = [
  'Every row in rows of a Table or DataTable must have exactly as many cells as there are columns.',
  'An href must be an absolute URL starting with https:// or http://, or a path starting with a single /.',
  'The content of Tabs and Accordion must be plain text; components cannot be nested inside it.',
  'required only marks a field as required: a press is reported while the field is empty too, so check the values a press reports.',
];

/** Tells whether `name` names an entry of `catalog`, and types it as one. */
export const isCatalogName = (name: string): name is CatalogName =>
  Object.hasOwn(catalog, name);

/** The name of every entry of `catalog`, in its order. */
export const catalogNames: readonly CatalogName[] =
  Object.keys(catalog).filter(isCatalogName);

const unknownType = (type: string): string =>
  `Unknown component type "${type}". Use one of: ${catalogNames.join(', ')}.`;

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

type Path = Issue['path'];

const worded = (type: string, { path, message }: PropIssue): string =>
  `${[type, ...path].join('.')}: ${message}`;

const isInside = (path: Path, outer: Path): boolean =>
  path.length > outer.length &&
  outer.every((key, index) => key === path[index]);

// 型の違う値の中は、read が空の値として読み進めるので、必須のキーがどれも
// 「無い」になる。項目が断られた配列は、残りの数で「少なすぎる」になる。
// どちらも 1 つの誤りの言い直しなので、モデルには元の誤りだけを返す
const withoutEchoes = (issues: readonly Issue[]): Issue[] =>
  issues.filter(
    (issue) =>
      !issues.some(
        (other) =>
          (other.flag === 'typeMismatch' && isInside(issue.path, other.path)) ||
          (issue.flag === 'tooFew' && isInside(other.path, issue.path)),
      ),
  );

const messageOf = (issue: Issue): string => {
  const own =
    'messages' in issue.field ? issue.field.messages?.[issue.flag] : undefined;
  return (typeof own === 'function' ? own() : own) ?? explain(issue);
};

const readIssues = (issues: readonly Issue[]): PropIssue[] =>
  withoutEchoes(issues).map((issue) => ({
    path: issue.path,
    message: messageOf(issue),
  }));

// read は宣言に無いキーを見ない。宣言と値を並べて歩き、入れ子の中も数える
const unknownKeys = (
  declared: FieldData,
  value: unknown,
  path: Path = [],
): PropIssue[] => {
  switch (declared['~kind']) {
    case 'optional':
    case 'nullable':
    case 'present':
      return unknownKeys(declared.inner, value, path);
    case 'list':
      return Array.isArray(value)
        ? value.flatMap((item: unknown, index) =>
            unknownKeys(declared.item, item, [...path, index]),
          )
        : [];
    case 'object': {
      if (!isObject(value)) {
        return [];
      }
      const { fields } = declared;
      const allowed = Object.keys(fields);
      return [
        ...Object.entries(fields).flatMap(([key, child]) =>
          unknownKeys(child, value[key], [...path, key]),
        ),
        ...Object.keys(value)
          .filter((key) => !allowed.includes(key))
          .map((key) => ({
            path,
            message: `Unknown prop "${key}". Allowed props: ${allowed.join(', ')}.`,
          })),
      ];
    }
    default:
      return [];
  }
};

/** Options of `parseCatalogProps`. */
export type ParseCatalogPropsOptions = {
  /**
   * Props whose value the format resolves later, such as one a json-render
   * spec binds with `{ "$bindState": "/form/name" }`. Their names are still
   * checked; their values are not, a required one may be among them, and
   * `props` leaves them out. A check across props that needs one of them,
   * such as a `Table` row against the columns, is not made.
   */
  unresolved?: readonly string[];
};

/** What `parseCatalogProps` returns: the props to draw with, or every issue. */
export type ParsedCatalogProps =
  | { success: true; props: Record<string, unknown> }
  | { success: false; issues: string[] };

/**
 * Checks what a model wrote for one component and returns the props its
 * renderer takes, or everything wrong with them, in English, ready to send
 * back to the model. It is the whole check: reading an entry's `props` with
 * `@k8ordo/field` alone misses the last two of these.
 *
 * - Each prop against its declaration (`Button.size: is not one of "sm", …`).
 * - Unknown props, and unknown keys inside an object nested in the props (a
 *   `Table` column, an `Accordion` item, an option), under the path of that
 *   object
 *   (`Table.columns.0: Unknown prop "width". Allowed props: label, align.`).
 *   The model invented them, and they would otherwise draw as if they were not
 *   there.
 * - Props against each other, along with the other issues, once the props a
 *   check reads are valid: every row of a `Table` or `DataTable` against the
 *   columns (`Table.rows.2: …`), the `defaultValue` of a `TextField` with a
 *   date or time `type` against that kind's input format
 *   (`TextField.defaultValue: …`), and the `defaultValue` of `Select`,
 *   `Radio`, `RadioCard`, `CheckboxGroup`, and `CheckboxCard` against the
 *   values of the options (`CheckboxGroup.defaultValue.1: …`), where a
 *   `Select` with a `placeholder` also takes `''`, the value of the option the
 *   placeholder draws.
 *
 * @example
 * parseCatalogProps('Button', { label: 'OK', colour: 'primary' });
 * // { success: false,
 * //   issues: ['Button: Unknown prop "colour". Allowed props: label, variant, …'] }
 */
export const parseCatalogProps = (
  type: string,
  props: unknown,
  options: ParseCatalogPropsOptions = {},
): ParsedCatalogProps => {
  if (!isCatalogName(type)) {
    return { success: false, issues: [unknownType(type)] };
  }
  if (!isObject(props)) {
    return { success: false, issues: [`${type}: is not an object`] };
  }
  const { props: declared }: AnyCatalogEntry = catalog[type];
  const unresolved = new Set<string | number | undefined>(
    options.unresolved?.filter((key) => Object.hasOwn(declared.fields, key)),
  );
  const given = Object.fromEntries(
    Object.entries(props).filter(([key]) => !unresolved.has(key)),
  );
  const { value, issues: refused } = read(declared, given);
  const parsed = Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter(
      ([key]) => !unresolved.has(key),
    ),
  );

  const issues = [
    ...readIssues(refused.filter(({ path }) => !unresolved.has(path[0]))),
    ...unknownKeys(declared, given),
  ];
  const wrong = new Set(issues.map(({ path }) => path[0]));
  const check = crossChecks[type];
  if (check !== undefined && !check.reads.some((key) => wrong.has(key))) {
    issues.push(
      ...check.issuesOf(
        parsed,
        (key) => unresolved.has(key) || parsed[key] !== undefined,
      ),
    );
  }
  return issues.length === 0
    ? { success: true, props: parsed }
    : { success: false, issues: issues.map((issue) => worded(type, issue)) };
};

/**
 * Checks a value a format's state holds for the field `type` and returns what
 * is wrong with it, in English, ready to send back to the model. An empty
 * array means the field's renderer takes the value.
 *
 * A value bound to state is not among the props `parseCatalogProps` checks:
 * the state holds it, first as the model wrote it and then as the user enters
 * it. Check it here instead, both when validating what the model wrote and
 * before drawing the field. Each issue is under the prop that carries the
 * value (`NumberField.defaultValue: …`), where the model bound it.
 *
 * @example
 * catalogValueIssues('NumberField', '2');
 * // ['NumberField.defaultValue: is not a number']
 */
export const catalogValueIssues = (type: string, value: unknown): string[] => {
  if (!isCatalogName(type)) {
    return [unknownType(type)];
  }
  const { value: held }: AnyCatalogEntry = catalog[type];
  if (held === undefined) {
    return [`${type} is not a field: it holds no value.`];
  }
  return readIssues(read(held.schema, value).issues).map(({ path, message }) =>
    worded(type, { path: [held.prop, ...path], message }),
  );
};
