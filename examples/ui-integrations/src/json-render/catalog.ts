import {
  autoFixSpec,
  defineCatalog,
  getByPath,
  isNonEmptySpec,
  validateSpec,
} from '@json-render/core';
import type { Spec, UIElement } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import {
  catalog as k8ordo,
  isCatalogName,
  parseCatalogProps,
} from '@k8ordo/ui/catalog';
import type {
  AnyCatalogEntry,
  CatalogName,
  CatalogProps,
} from '@k8ordo/ui/catalog';
import { z } from 'zod';

import { heldValueIssues, withoutNulls } from '../catalog-checks';
import { toZodObject } from '../to-zod';

type JsonRenderComponent = {
  props: z.ZodObject;
  description: string;
  slots?: string[];
  events?: string[];
};

// json-render は値を `$bindState` で状態に結ぶ。どの prop が結べるかは
// モデルが説明文から読むので、ここで書き足す
const describe = (entry: AnyCatalogEntry): string =>
  entry.value === undefined
    ? entry.description
    : `${entry.description} ${entry.value.prop} can be bound to state with $bindState.`;

const components = Object.fromEntries(
  Object.entries(k8ordo).map(([name, entry]) => [
    name,
    {
      props: toZodObject(entry.props),
      description: describe(entry),
      ...(entry.children === true ? { slots: ['default'] } : {}),
      ...(entry.events === undefined
        ? {}
        : { events: Object.keys(entry.events) }),
    },
  ]),
) as Record<CatalogName, JsonRenderComponent>;

/** The action that reports what the user did to the assistant. */
export const TO_ASSISTANT = 'toAssistant';

/** The json-render catalog of `@k8ordo/ui`: schemas and the system prompt. Server-safe. */
export const catalog = defineCatalog(schema, {
  components,
  actions: {
    [TO_ASSISTANT]: {
      params: z.record(z.string(), z.unknown()),
      description:
        'Reports what the user did to the assistant, which answers with changes to this UI. Name what happened in params.event, and put in params what the assistant needs, reading what the user entered with {"$state": "/path"}.',
    },
  },
});

// registry は catalog の操作の実装を求めるが、toAssistant で何をするかはアプリが
// JsonRenderProvider の onToAssistant で決める。描く側には部品だけを渡す
export const componentsCatalog = defineCatalog(schema, {
  components,
  actions: {},
});

/** One element of a spec built only from `@k8ordo/ui` components. */
export type UISpecElement = {
  [N in CatalogName]: Omit<UIElement, 'type' | 'props'> & {
    type: N;
    props: CatalogProps<N>;
  };
}[CatalogName];

/** A spec built only from `@k8ordo/ui` components; `satisfies UISpec` type-checks it. */
export type UISpec = {
  root: string;
  elements: Record<string, UISpecElement>;
  state?: Spec['state'];
};

export type GeneratedSpecIssue = {
  /** The element the issue is in (none for an issue with the whole spec). */
  elementKey?: string | undefined;
  message: string;
};

export type ValidateGeneratedSpecResult =
  | { ok: true; spec: UISpec; fixes: string[] }
  | { ok: false; issues: GeneratedSpecIssue[]; repairPrompt: string };

// `{ "$item": "x" }` や、state がまだ値を持たない `{ "$state": "/x" }` は描画の
// ときに json-render が値に置き換えるので、この時点では値として確かめられない
const isExpression = (value: unknown): boolean =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.keys(value).some((key) => key.startsWith('$'));

// state を読む式のうち、path をそのまま書く 2 つだけを読む。$item や $cond は
// 描くときの文脈で値が決まるので、spec の state からは決められない
const statePathOf = (value: unknown): string | undefined => {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const path =
    '$bindState' in value
      ? value.$bindState
      : '$state' in value
        ? value.$state
        : undefined;
  return typeof path === 'string' ? path : undefined;
};

const isAt = (issue: string, type: string, prop: string): boolean =>
  issue.startsWith(`${type}.${prop}:`) || issue.startsWith(`${type}.${prop}.`);

// state から読んだ値を 1 つずつ確かめると、prop をまたぐ検査（Table の行と列、
// options に無い値）が抜ける。registry は $bindState で結んだ入力欄の値だけを
// 外し、ほかは値に置き換えて props ごと parse するので、それに合わせる
const elementIssuesOf = (
  { type, props }: UIElement,
  state: unknown,
): string[] => {
  const field = isCatalogName(type) ? k8ordo[type].value : undefined;
  const reads = Object.entries(props).flatMap(([prop, written]) => {
    const path = statePathOf(written);
    return path === undefined
      ? []
      : [
          {
            prop,
            held: getByPath(state, path),
            from: `the state holds at ${JSON.stringify(path)}`,
            bound:
              prop === field?.prop &&
              typeof written === 'object' &&
              written !== null &&
              '$bindState' in written,
          },
        ];
  });
  const bound = reads.find((read) => read.bound);
  const resolved = reads.filter(
    (read) => !read.bound && read.held !== undefined && read.held !== null,
  );
  const parsed = parseCatalogProps(
    type,
    withoutNulls({
      ...props,
      ...Object.fromEntries(resolved.map(({ prop, held }) => [prop, held])),
    }),
    {
      unresolved: Object.entries(props)
        .filter(
          ([key, value]) =>
            isExpression(value) && !resolved.some(({ prop }) => prop === key),
        )
        .map(([key]) => key),
    },
  );
  const propIssues = (parsed.success ? [] : parsed.issues).map((issue) => {
    const read = resolved.find(({ prop }) => isAt(issue, type, prop));
    return read === undefined ? issue : `${issue} (the value ${read.from})`;
  });
  return bound === undefined || !isCatalogName(type)
    ? propIssues
    : [...propIssues, ...heldValueIssues(type, bound.held, bound.from)];
};

const buildRepairPrompt = (issues: GeneratedSpecIssue[]): string =>
  [
    'The generated UI spec is invalid. Fix the following issues and return the corrected spec:',
    ...issues.map((issue) =>
      issue.elementKey === undefined
        ? `- ${issue.message}`
        : `- [${issue.elementKey}] ${issue.message}`,
    ),
  ].join('\n');

/**
 * Validates a spec a model wrote: json-render's mechanical fixes and
 * structural checks, then `@k8ordo/ui`'s own check of every element's props,
 * checked as the registry parses them: a prop read from the spec's `state`
 * with `$state` (or bound with `$bindState`) as the value the state holds,
 * along with the other props, and a field's value bound with `$bindState`
 * with the field's `value.schema` alone. A broken spec comes back with a
 * repair prompt to send to the model.
 *
 * `catalog.validate()` is not used: it rejects valid specs in the current
 * json-render, and lets unknown props through.
 */
export const validateGeneratedSpec = (
  input: unknown,
): ValidateGeneratedSpecResult => {
  if (!isNonEmptySpec(input)) {
    const issues: GeneratedSpecIssue[] = [
      {
        message:
          'The spec must be an object with a `root` key and an `elements` map.',
      },
    ];
    return { ok: false, issues, repairPrompt: buildRepairPrompt(issues) };
  }

  const { spec, fixes } = autoFixSpec(input);
  const issues: GeneratedSpecIssue[] = [
    ...validateSpec(spec).issues.map((issue) => ({
      elementKey: issue.elementKey,
      message: issue.message,
    })),
    ...Object.entries(spec.elements).flatMap(([elementKey, element]) =>
      elementIssuesOf(element, spec.state).map((message) => ({
        elementKey,
        message,
      })),
    ),
  ];

  if (issues.length === 0) {
    return { ok: true, spec: spec as UISpec, fixes };
  }
  return { ok: false, issues, repairPrompt: buildRepairPrompt(issues) };
};
