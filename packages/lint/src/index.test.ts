import { describe, expect, it } from 'vite-plus/test';

import plugin, { i18n, router } from './index';

describe('presets', () => {
  it('load the plugin by the package name', () => {
    expect(router.jsPlugins).toStrictEqual(['@k8ordo/lint']);
    expect(i18n.jsPlugins).toStrictEqual(['@k8ordo/lint']);
  });

  it('turn every rule of the plugin on as an error, each in the preset of its package', () => {
    expect(Object.keys(plugin.rules)).toStrictEqual([
      'no-literal-path',
      'no-module-level-text',
    ]);
    expect(plugin.meta.name).toBe('k8ordo');
    expect(router.rules).toStrictEqual({ 'k8ordo/no-literal-path': 'error' });
    expect(i18n.rules).toStrictEqual({
      'k8ordo/no-module-level-text': 'error',
    });
  });
});
