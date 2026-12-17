import type { Plugin, Rule } from 'vite-plus/lint/plugins';

import {
  noLimitedAvailability,
  readWebFeatures,
} from './no-limited-availability';
import { noLiteralPath } from './no-literal-path';
import { noModuleLevelText } from './no-module-level-text';

type RuleName =
  | 'no-limited-availability'
  | 'no-literal-path'
  | 'no-module-level-text';

/** A set of rules for `extends` in the `lint` field of `vite.config.ts`. */
export type Preset = {
  jsPlugins: string[];
  rules: Record<string, 'error'>;
};

const definition = {
  meta: { name: 'k8ordo' },
  rules: {
    'no-limited-availability': noLimitedAvailability(readWebFeatures),
    'no-literal-path': noLiteralPath,
    'no-module-level-text': noModuleLevelText,
  } satisfies Record<RuleName, Rule>,
} satisfies Plugin;

/**
 * The oxlint plugin `jsPlugins: ['@k8ordo/lint']` loads. Its rules are named
 * `k8ordo/<rule>`. An application turns them on through `baseline`,
 * `router` and `i18n` rather than by name.
 */
// 公開する型に vite-plus の型を持ち込まないよう、利用者が読む形だけに狭める
const plugin: {
  meta: { name: string };
  rules: Record<RuleName, { meta: { messages: Record<string, string> } }>;
} = definition;

export default plugin;

/**
 * The family's rule that the browser build holds Baseline newly available:
 * `k8ordo/no-limited-availability`. It reads Baseline from `web-features`,
 * which the application installs.
 */
export const baseline: Preset = {
  jsPlugins: ['@k8ordo/lint'],
  rules: { 'k8ordo/no-limited-availability': 'error' },
};

/** `@k8ordo/router`'s rules: `k8ordo/no-literal-path`. */
export const router: Preset = {
  jsPlugins: ['@k8ordo/lint'],
  rules: { 'k8ordo/no-literal-path': 'error' },
};

/** `@k8ordo/i18n`'s rules: `k8ordo/no-module-level-text`. */
export const i18n: Preset = {
  jsPlugins: ['@k8ordo/lint'],
  rules: { 'k8ordo/no-module-level-text': 'error' },
};
