import { RuleTester } from 'vite-plus/lint/plugins-dev';
import { describe, expect, it } from 'vite-plus/test';

import {
  indexWebFeatures,
  noLimitedAvailability,
} from './no-limited-availability';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { sourceType: 'module', parserOptions: { lang: 'tsx' } },
});

const feature = (keys: Record<string, false | 'high' | 'low'>) => ({
  kind: 'feature',
  status: {
    by_compat_key: Object.fromEntries(
      Object.entries(keys).map(([key, baseline]) => [key, { baseline }]),
    ),
  },
});

const webFeatures = {
  features: {
    'close-watcher': feature({ 'api.CloseWatcher': false }),
    dialog: feature({
      'html.elements.dialog': 'high',
      'html.elements.dialog.open': 'high',
    }),
    'dialog-closedby': feature({ 'html.elements.dialog.closedby': false }),
    'explicit-resource-management': feature({
      'javascript.builtins.Symbol.dispose': false,
      'javascript.statements.await_using': false,
      'javascript.statements.using': false,
    }),
    fencedframe: feature({ 'html.elements.fencedframe': false }),
    fetch: feature({ 'api.fetch': 'high' }),
    'input-week': feature({ 'html.elements.input.type_week': false }),
    'is-error': feature({ 'javascript.builtins.Error.isError': false }),
    label: feature({ 'html.elements.label.for': false }),
    'moved-feature': { kind: 'moved', redirect_target: 'fetch' },
    navigator: feature({
      'api.Navigator': 'high',
      'api.Window.navigator': 'high',
    }),
    popover: feature({ 'html.global_attributes.popover': 'low' }),
    'popover-hint': feature({ 'html.global_attributes.popover.hint': false }),
    'select-size': feature({ 'html.elements.select.size': false }),
    svg: feature({
      'svg.elements.circle': 'high',
      'svg.elements.svg': 'high',
      'svg.global_attributes.class': 'high',
    }),
    'svg-discard': feature({ 'svg.elements.discard': false }),
    'svg-transform-origin': feature({
      'svg.global_attributes.transform-origin': false,
    }),
    temporal: feature({
      'javascript.builtins.Temporal': false,
      'javascript.builtins.Temporal.Now': false,
    }),
    'ua-client-hints': feature({ 'api.Navigator.userAgentData': false }),
    url: feature({ 'api.URL.parse_static': 'low' }),
  },
};

const limited = (name: string, key: string, id: string) => ({
  messageId: 'limited',
  data: { name, key, feature: id },
});

tester.run(
  'no-limited-availability',
  noLimitedAvailability(() => webFeatures),
  {
    valid: [
      {
        name: 'leaves the globals, members, elements and attributes that are Baseline',
        code: `
          await fetch(URL.parse('/a'));
          export const view = <dialog open popover="auto" />;
        `,
      },
      {
        name: 'leaves what web-features does not know',
        code: `
          navigator.language;
          process.env.MODE;
          export const view = <my-element mode="hint" />;
        `,
      },
      {
        name: 'leaves a name that a binding in the file declares',
        code: `
          import { Temporal } from 'temporal-polyfill';
          const navigator = { userAgentData: null };
          Temporal.Now.instant();
          navigator.userAgentData;
        `,
      },
      {
        name: 'leaves a member reached with brackets, whose name is a value, not the identifier inside',
        code: `
          const userAgentData = 'platform';
          const CloseWatcher = 'Navigator';
          navigator[userAgentData];
          window[CloseWatcher];
        `,
      },
      {
        name: 'leaves a global in a type position',
        code: `
          let day: Temporal.PlainDate;
          type Watcher = typeof CloseWatcher;
          declare function parse<T extends Temporal.Instant>(): T;
        `,
      },
      {
        name: 'leaves the props of a component',
        code: `
          export const view = <Dialog closedby="any" popover="hint" />;
        `,
      },
      {
        name: 'leaves an SVG element outside <svg>, which it reads as HTML',
        code: `
          export const view = <discard />;
        `,
      },
      {
        name: 'leaves a module that imports server-only, which never reaches the browser',
        code: `
          import 'server-only';
          export const now = () => Temporal.Now.instant();
        `,
      },
    ],
    invalid: [
      {
        name: 'reports a global that is not Baseline, once for its whole member chain',
        code: `
          Temporal.Now.instant();
          new CloseWatcher();
        `,
        errors: [
          limited('Temporal', 'javascript.builtins.Temporal', 'temporal'),
          limited('CloseWatcher', 'api.CloseWatcher', 'close-watcher'),
        ],
      },
      {
        name: 'reports a global reached through window, self or globalThis',
        code: `
          window.Temporal;
          self.CloseWatcher;
          globalThis.Temporal;
        `,
        errors: [
          limited('Temporal', 'javascript.builtins.Temporal', 'temporal'),
          limited('CloseWatcher', 'api.CloseWatcher', 'close-watcher'),
          limited('Temporal', 'javascript.builtins.Temporal', 'temporal'),
        ],
      },
      {
        name: 'reports a static member of a global that is Baseline',
        code: `
          Error.isError(error);
          Symbol.dispose;
        `,
        errors: [
          limited(
            'Error.isError',
            'javascript.builtins.Error.isError',
            'is-error',
          ),
          limited(
            'Symbol.dispose',
            'javascript.builtins.Symbol.dispose',
            'explicit-resource-management',
          ),
        ],
      },
      {
        name: 'reports a member of a built-in that the configuration declares as a global',
        code: `
          Error.isError(error);
        `,
        languageOptions: {
          sourceType: 'module',
          parserOptions: { lang: 'tsx' },
          globals: { Error: 'readonly' },
        },
        errors: [
          limited(
            'Error.isError',
            'javascript.builtins.Error.isError',
            'is-error',
          ),
        ],
      },
      {
        name: 'reports a member of a global that holds the one instance of an interface',
        code: `
          navigator.userAgentData;
          window.navigator.userAgentData;
        `,
        errors: [
          limited(
            'navigator.userAgentData',
            'api.Navigator.userAgentData',
            'ua-client-hints',
          ),
          limited(
            'navigator.userAgentData',
            'api.Navigator.userAgentData',
            'ua-client-hints',
          ),
        ],
      },
      {
        name: 'reports a global even behind a check that it exists',
        code: `
          if ('CloseWatcher' in window) new CloseWatcher();
        `,
        errors: [limited('CloseWatcher', 'api.CloseWatcher', 'close-watcher')],
      },
      {
        name: 'reports an HTML element, attribute and attribute value that are not Baseline',
        code: `
          export const view = (
            <>
              <fencedframe />
              <dialog closedby="any" />
              <div popover="hint" />
              <select size={2} />
              <input type="week" />
            </>
          );
        `,
        errors: [
          limited('<fencedframe>', 'html.elements.fencedframe', 'fencedframe'),
          limited(
            '<dialog closedby="any">',
            'html.elements.dialog.closedby',
            'dialog-closedby',
          ),
          limited(
            '<div popover="hint">',
            'html.global_attributes.popover.hint',
            'popover-hint',
          ),
          limited('<select size>', 'html.elements.select.size', 'select-size'),
          limited(
            '<input type="week">',
            'html.elements.input.type_week',
            'input-week',
          ),
        ],
      },
      {
        name: 'reads a prop React renames as the HTML attribute it writes',
        code: `
          export const view = <label htmlFor="name" />;
        `,
        errors: [
          limited('<label htmlFor="name">', 'html.elements.label.for', 'label'),
        ],
      },
      {
        name: 'reads the elements inside <svg> as SVG, and a camel-cased prop as its attribute',
        code: `
          export const view = (
            <svg className="icon">
              <discard />
              <circle transformOrigin="center" />
            </svg>
          );
        `,
        errors: [
          limited('<discard>', 'svg.elements.discard', 'svg-discard'),
          limited(
            '<circle transformOrigin="center">',
            'svg.global_attributes.transform-origin',
            'svg-transform-origin',
          ),
        ],
      },
      {
        name: 'reads the children of <foreignObject> as HTML',
        code: `
          export const view = (
            <svg>
              <foreignObject>
                <select size={2} />
              </foreignObject>
            </svg>
          );
        `,
        errors: [
          limited('<select size>', 'html.elements.select.size', 'select-size'),
        ],
      },
      {
        name: 'reports using and await using',
        code: `
          {
            using lock = acquire();
          }
          export async function run() {
            await using connection = connect();
          }
        `,
        errors: [
          limited(
            'using',
            'javascript.statements.using',
            'explicit-resource-management',
          ),
          limited(
            'await using',
            'javascript.statements.await_using',
            'explicit-resource-management',
          ),
        ],
      },
      {
        name: 'says what is not Baseline, where web-features counts it, and how to fix it',
        code: `
          new CloseWatcher();
        `,
        errors: [
          {
            message:
              '`CloseWatcher` is not Baseline newly available: web-features counts it as `api.CloseWatcher` of `close-watcher`, which not every core browser ships. Write what they all ship, or, if they all ship this already, update `web-features`.',
          },
        ],
      },
    ],
  },
);

describe('indexWebFeatures', () => {
  it('refuses data that holds no Baseline status by compat key, naming the version to install', () => {
    expect(() => indexWebFeatures({ features: {} })).toThrow(
      new TypeError(
        'k8ordo/no-limited-availability: `web-features` holds no Baseline status by compat key. Install `web-features` 3.50.0 or a later 3.x.',
      ),
    );
  });
});
