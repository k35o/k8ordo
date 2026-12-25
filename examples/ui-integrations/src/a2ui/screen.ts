import { Catalog, MessageProcessor } from '@a2ui/web_core';
import type { ComponentModel, SurfaceComponentsModel } from '@a2ui/web_core';
import { catalog, isCatalogName, parseCatalogProps } from '@k8ordo/ui/catalog';
import type { AnyCatalogEntry } from '@k8ordo/ui/catalog';
import { z } from 'zod';

import { heldValueIssues } from '../catalog-checks.ts';
import { CATALOG_ID, catalogDocument } from './catalog.ts';

const components = z.array(
  z.looseObject({ id: z.string(), component: z.string() }),
);

/** The input of a tool that shows a screen: A2UI 1.0 components, and the data model they start from. */
export const screenInput = z.object({
  components: components.describe(
    'The A2UI 1.0 components of the screen, as one flat list: parents before their children, and exactly one with the id "root".',
  ),
  dataModel: z
    .record(z.string(), z.unknown())
    .optional()
    .describe(
      'The A2UI data model the screen starts from: the values its fields show, at the paths they are bound to.',
    ),
});

export type ScreenInput = z.infer<typeof screenInput>;

/** The input of a tool that changes a screen shown before, in place. */
export const screenUpdate = z.object({
  components: components
    .optional()
    .describe(
      'The components to add or replace, matched by id. To remove one, leave its id out of the children of its parent.',
    ),
  values: z
    .record(z.string(), z.unknown())
    .optional()
    .describe(
      'Values to set in the data model, keyed by JSON pointer, such as {"/status": "sent"}. The values you leave out keep what the user entered.',
    ),
});

export type ScreenUpdate = z.infer<typeof screenUpdate>;

/** A call that shows a screen as the A2UI surface `screen`, or changes that surface. */
export type ScreenStep =
  | { kind: 'show'; screen: string; input: ScreenInput }
  | { kind: 'update'; screen: string; input: ScreenUpdate };

/** How to write a screen, for the description of a tool that shows one. */
export const screenRules: readonly string[] = [
  'Write the screen as A2UI 1.0 components:',
  '- components is a flat list. Each component is {"id": "...", "component": "<name>", ...its properties}. Exactly one has the id "root". A component that lays out children lists their ids in "children".',
  '- An id is an identifier: letters, digits, and underscores, starting with a letter (nameField, not name-field).',
  '- dataModel holds the values the fields start from. Bind the value of every field to it with {"@path": "/json/pointer"}, and read values from it the same way.',
  '- To let the user act, set the event property of a component (press) to {"event": {"name": "...", "context": {...}}}. name says what the user did, such as "submitSignup"; put in context what you need to know, reading what the user entered with {"@path": "/..."}.',
];

/** The components a screen is written with, for the description of a tool that shows one. */
export const catalogLines: readonly string[] = [
  'Use only the components and properties of this catalog (JSON Schema):',
  JSON.stringify(catalogDocument),
];

const VERSION = '1.0';

/** The A2UI messages that carry out a step. */
export const screenMessages = (
  step: ScreenStep,
): Array<Record<string, unknown>> => {
  const surfaceId = step.screen;
  if (step.kind === 'show') {
    return [
      { version: VERSION, createSurface: { surfaceId, catalogId: CATALOG_ID } },
      {
        version: VERSION,
        updateDataModel: {
          surfaceId,
          path: '/',
          value: step.input.dataModel ?? {},
        },
      },
      {
        version: VERSION,
        updateComponents: { surfaceId, components: step.input.components },
      },
    ];
  }
  const { components: changed, values = {} } = step.input;
  return [
    ...(changed === undefined
      ? []
      : [
          {
            version: VERSION,
            updateComponents: { surfaceId, components: changed },
          },
        ]),
    ...Object.entries(values).map(([path, value]) => ({
      version: VERSION,
      updateDataModel: { surfaceId, path, value },
    })),
  ];
};

const schemas = Catalog.fromJson(catalogDocument);

/**
 * What A2UI refuses in `step`, carried out after the steps `before`, checked
 * against the catalog's schemas; once A2UI accepts it, what the catalog's own
 * checks refuse, which the glue would leave undrawn: the props of the step's
 * components, and what the data model then holds for every field of the
 * screen bound to it.
 */
export const screenIssues = (
  step: ScreenStep,
  before: readonly ScreenStep[] = [],
): string[] => {
  if (
    step.kind === 'update' &&
    !before.some(
      ({ kind, screen }) => kind === 'show' && screen === step.screen,
    )
  ) {
    return [`There is no screen "${step.screen}".`];
  }
  // A2UI の処理系は、カタログに無い部品も root の無い画面も咎めないので、ここで見る
  const unknown = (step.input.components ?? [])
    .filter(
      ({ component }) => !Object.hasOwn(catalogDocument.components, component),
    )
    .map(({ id, component }) => `[${id}] ${component} is not in the catalog.`);
  const rootless =
    step.kind === 'show' &&
    !step.input.components.some(({ id }) => id === 'root')
      ? ['No component has the id "root".']
      : [];
  const processor = new MessageProcessor([schemas]);
  for (const message of before.flatMap(screenMessages)) {
    processor.processMessagesWithErrors(message);
  }
  const refused = [
    ...unknown,
    ...rootless,
    ...screenMessages(step).flatMap((message) =>
      processor
        .processMessagesWithErrors(message)
        .map(({ error }) => `${error.code}: ${error.message}`),
    ),
  ];
  if (refused.length > 0) {
    return refused;
  }
  // JSON Schema は zod の検査（Table の行と列、options に無い defaultValue）を
  // 持たず、A2UI はデータモデルの値の型も見ない。描くときに外す部品を、ここで
  // モデルに返す
  return [
    ...(step.input.components ?? []).flatMap(propIssuesOf),
    ...heldIssuesOf(processor, step.screen),
  ];
};

const isBound = (value: unknown): boolean =>
  typeof value === 'object' && value !== null && '@path' in value;

// テンプレートの中の相対の path は、描くときの位置で指す先が決まる。データ
// モデルだけからは読めないので、/ で始まる path だけを読む
const absolutePathOf = (value: unknown): string | undefined => {
  if (typeof value !== 'object' || value === null || !('@path' in value)) {
    return undefined;
  }
  const path = value['@path'];
  return typeof path === 'string' && path.startsWith('/') ? path : undefined;
};

const heldIssuesOf = (
  processor: MessageProcessor,
  screen: string,
): string[] => {
  const surface = processor.model.getSurface(screen);
  if (surface === undefined) {
    return [];
  }
  return shownOf(surface.componentsModel).flatMap(
    ({ id, type, properties }) => {
      if (!isCatalogName(type)) {
        return [];
      }
      const { value }: AnyCatalogEntry = catalog[type];
      if (value === undefined) {
        return [];
      }
      const path = absolutePathOf(properties[value.prop]);
      return path === undefined
        ? []
        : heldValueIssues(
            type,
            surface.dataModel.get(path),
            `the data model holds at ${JSON.stringify(path)}`,
          ).map((issue) => `[${id}] ${issue}`);
    },
  );
};

// A2UI は親の children から外した部品も持ち続けるので、root から辿れる部品だけを
// 画面にあるものとして扱う
const shownOf = (model: SurfaceComponentsModel): ComponentModel[] => {
  const shown = new Map<string, ComponentModel>();
  const visit = (id: string): void => {
    const component = model.get(id);
    if (component === undefined || shown.has(id)) {
      return;
    }
    shown.set(id, component);
    for (const child of model.getChildIds(id)) {
      visit(child);
    }
  };
  visit('root');
  return [...shown.values()];
};

const propIssuesOf = ({
  id,
  component,
  ...rest
}: z.infer<typeof components>[number]): string[] => {
  if (!isCatalogName(component)) {
    return [];
  }
  const own = Object.fromEntries(
    Object.keys(catalog[component].props.fields)
      .filter((key) => key in rest)
      .map((key) => [key, rest[key]]),
  );
  const parsed = parseCatalogProps(component, own, {
    unresolved: Object.keys(own).filter((key) => isBound(own[key])),
  });
  return parsed.success ? [] : parsed.issues.map((issue) => `[${id}] ${issue}`);
};
