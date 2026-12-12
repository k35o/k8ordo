import { describe, expect, it } from 'vite-plus/test';

import {
  colorSchemeScriptHash,
  colorSchemeState,
  defineColorScheme,
  resolve,
  scriptFor,
} from './scheme';

describe('resolve', () => {
  it('lets a stated preference win, then the default, then the system', () => {
    expect(resolve('dark', 'system', false)).toBe('dark');
    expect(resolve('light', 'dark', true)).toBe('light');
    expect(resolve(undefined, 'dark', false)).toBe('dark');
    expect(resolve(undefined, 'light', true)).toBe('light');
    expect(resolve(undefined, 'system', true)).toBe('dark');
    expect(resolve(undefined, 'system', false)).toBe('light');
  });
});

describe('defineColorScheme', () => {
  it('defaults to following the system, as plain data a client component takes as a prop', () => {
    const scheme = defineColorScheme();
    expect(scheme).toStrictEqual({
      defaultPreference: 'system',
    });
    expect(Object.isFrozen(scheme)).toBe(true);
    expect(structuredClone(scheme)).toStrictEqual(scheme);
  });

  it('refuses a default that is no preference, and theme colours that are not both given', () => {
    expect(() =>
      // @ts-expect-error not a preference
      defineColorScheme({ defaultPreference: 'auto' }),
    ).toThrow(
      /^defineColorScheme: defaultPreference is 'light', 'dark' or 'system', not "auto"$/u,
    );
    expect(() =>
      // @ts-expect-error both colours are needed
      defineColorScheme({ themeColor: { light: '#fff' } }),
    ).toThrow(/^defineColorScheme: themeColor needs a colour for both/u);
  });
});

describe('scriptFor', () => {
  it('reads the same row the provider writes, and carries the default', () => {
    expect(scriptFor(defineColorScheme())).toContain(
      colorSchemeState.storageKey,
    );
    expect(
      scriptFor(defineColorScheme({ defaultPreference: 'dark' })),
    ).toContain('"dark"');
    expect(colorSchemeState.storageKey).toBe('k8ordo-state:color-scheme');
  });
});

describe('colorSchemeScriptHash', () => {
  it('depends on the theme colours, not on the order they are given in', async () => {
    const lightFirst = await colorSchemeScriptHash(
      defineColorScheme({ themeColor: { light: '#fafafa', dark: '#18181b' } }),
    );
    const darkFirst = await colorSchemeScriptHash(
      defineColorScheme({ themeColor: { dark: '#18181b', light: '#fafafa' } }),
    );

    expect(darkFirst).toBe(lightFirst);
    expect(lightFirst).not.toBe(
      await colorSchemeScriptHash(defineColorScheme()),
    );
  });
});
