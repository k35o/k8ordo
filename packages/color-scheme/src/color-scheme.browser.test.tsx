import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vite-plus/test';
import { renderHook } from 'vitest-browser-react';
import { commands } from 'vitest/browser';

import * as main from './index';
import { ColorSchemeProvider, useColorScheme } from './provider';
import {
  colorSchemeScriptHash,
  colorSchemeState,
  defineColorScheme,
  scriptFor,
} from './scheme';
import type { ColorSchemePreference } from './scheme';
import { ColorSchemeScript } from './script';
import { resetColorScheme } from './testing';

declare module 'vitest/browser' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- augmentation needs a merge-open interface
  interface BrowserCommands {
    emulateMedia: (options: { colorScheme: 'light' | 'dark' }) => Promise<void>;
  }
}

type Options = Parameters<typeof defineColorScheme>[0];

const root = document.documentElement;

const pinned = (): string | undefined => root.dataset.colorScheme;

// Firefox は emulateMedia が返った後で、ページの配色を 1 フレームほど遅れて
// 変える。返っただけで先へ進むと、片付けで light に戻したはずのダークが次の
// テストに残るので、ページの prefers-color-scheme が変わったのを見届ける
const emulateScheme = async (scheme: 'light' | 'dark'): Promise<void> => {
  const query = matchMedia(`(prefers-color-scheme: ${scheme})`);
  const applied = query.matches
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        query.addEventListener(
          'change',
          () => {
            resolve();
          },
          { once: true },
        );
      });
  await commands.emulateMedia({ colorScheme: scheme });
  await applied;
};

const preferDark = async (): Promise<void> => {
  await emulateScheme('dark');
  onTestFinished(async () => {
    // null はエミュレートをやめ、WebKit は手元の OS の配色に戻る。Playwright の
    // コンテキストの既定の light に戻す
    await emulateScheme('light');
  });
};

const themeColor = { light: '#fafafa', dark: '#18181b' } as const;

// What the browser paints its own UI in: the first theme-color <meta>, in
// tree order, whose media matches.
const themeColorOf = (doc: Document): string | undefined =>
  [...doc.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].find(
    (meta) =>
      meta.media === '' || doc.defaultView?.matchMedia(meta.media).matches,
  )?.content;

const mediaOf = (scheme: 'light' | 'dark'): string | undefined =>
  document.querySelector<HTMLMetaElement>(
    `meta[name="theme-color"][content="${themeColor[scheme]}"]`,
  )?.media;

// The way it runs in production: an inline script in the document.
const run = (options: Options = {}): void => {
  const script = document.createElement('script');
  script.textContent = scriptFor(defineColorScheme(options));
  document.head.append(script);
  script.remove();
};

const SystemByDefault = ({ children }: { children: ReactNode }) => (
  <ColorSchemeProvider scheme={defineColorScheme()}>
    {children}
  </ColorSchemeProvider>
);

const DarkByDefault = ({ children }: { children: ReactNode }) => (
  <ColorSchemeProvider
    scheme={defineColorScheme({ defaultPreference: 'dark' })}
  >
    {children}
  </ColorSchemeProvider>
);

// 配色を切り替える部品の書き方そのもの
const useChoice = () => {
  const [{ scheme, preference }, update] = useColorScheme();
  return {
    scheme,
    preference: preference ?? 'system',
    setPreference: (next: ColorSchemePreference) => {
      update({ preference: next === 'system' ? undefined : next });
    },
  };
};

beforeEach(() => {
  resetColorScheme();
});

it('offers resetColorScheme from the testing entry, and keeps the preference’s state definition to itself', () => {
  expect(resetColorScheme).toBeTypeOf('function');
  expect(Object.keys(main).toSorted()).toStrictEqual([
    'ColorSchemeProvider',
    'ColorSchemeScript',
    'colorSchemeScriptHash',
    'defineColorScheme',
    'useColorScheme',
  ]);
});

describe('resetColorScheme', () => {
  it('puts back what a visit left: the stored choice, the attribute, the theme colour and the store', async () => {
    run({ themeColor });
    const first = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });
    first.result.current.setPreference('dark');
    await vi.waitFor(() => {
      expect(pinned()).toBe('dark');
    });
    await first.unmount();

    resetColorScheme();

    expect(localStorage.getItem(colorSchemeState.storageKey)).toBeNull();
    expect(pinned()).toBeUndefined();
    expect(document.querySelector('meta[name="theme-color"]')).toBeNull();
    const next = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });
    expect(next.result.current.preference).toBe('system');
    expect(next.result.current.scheme).toBe('light');
  });
});

describe('useColorScheme', () => {
  it('names the provider it needs and where it goes when there is none above it', () => {
    const Reader = () => {
      useColorScheme();
      return null;
    };
    expect(() => renderToString(<Reader />)).toThrow(
      'useColorScheme: no <ColorSchemeProvider> above it — put one in the root layout, inside <body>',
    );
  });

  it('still renders when the browser refuses localStorage, and a choice holds until the next load', async () => {
    // サイトのデータを止めたブラウザは、localStorage を読むだけで投げる
    const spy = vi
      .spyOn(window, 'localStorage', 'get')
      .mockImplementation(() => {
        throw new DOMException('denied', 'SecurityError');
      });
    onTestFinished(() => {
      spy.mockRestore();
    });

    const { result, act } = await renderHook(() => useChoice(), {
      wrapper: DarkByDefault,
    });
    expect(result.current.preference).toBe('system');
    expect(result.current.scheme).toBe('dark');

    await act(() => {
      result.current.setPreference('light');
    });

    expect(result.current.scheme).toBe('light');
    expect(pinned()).toBe('light');
  });

  it('follows the system when nothing is stored, and pins nothing on <html>', async () => {
    const { result } = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });

    // The test browser prefers light, which is what "system" resolves to.
    expect(result.current.preference).toBe('system');
    expect(result.current.scheme).toBe('light');
    expect(pinned()).toBeUndefined();
  });

  it('pins the default the provider was given, until the visitor chooses', async () => {
    const { result } = await renderHook(() => useChoice(), {
      wrapper: DarkByDefault,
    });

    expect(result.current.preference).toBe('system');
    expect(result.current.scheme).toBe('dark');
    expect(pinned()).toBe('dark');

    result.current.setPreference('light');
    await vi.waitFor(() => {
      expect(result.current.scheme).toBe('light');
    });
    expect(pinned()).toBe('light');
  });

  it('stores a preference, pins it on <html>, and takes the pin off again for the system', async () => {
    const { result } = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });

    result.current.setPreference('dark');
    await vi.waitFor(() => {
      expect(result.current.scheme).toBe('dark');
    });
    expect(result.current.preference).toBe('dark');
    expect(pinned()).toBe('dark');
    expect(localStorage.getItem(colorSchemeState.storageKey)).toContain(
      '"preference":"dark"',
    );

    result.current.setPreference('light');
    await vi.waitFor(() => {
      expect(pinned()).toBe('light');
    });
    expect(result.current.scheme).toBe('light');

    result.current.setPreference('system');
    await vi.waitFor(() => {
      expect(pinned()).toBeUndefined();
    });
    expect(result.current.preference).toBe('system');
    expect(result.current.scheme).toBe('light');
    expect(localStorage.getItem(colorSchemeState.storageKey)).not.toContain(
      'preference',
    );
  });

  it('leaves <html> alone when the system changes, and still names the scheme the system now gives', async () => {
    const { result } = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((each) => {
      records.push(...each);
    });
    observer.observe(root, { attributes: true });
    onTestFinished(() => {
      observer.disconnect();
    });

    await preferDark();
    await vi.waitFor(() => {
      expect(result.current.scheme).toBe('dark');
    });
    records.push(...observer.takeRecords());

    expect(records).toStrictEqual([]);
    expect(pinned()).toBeUndefined();
  });

  it('keeps a pinned scheme on <html> whatever the system says', async () => {
    const { result } = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });
    result.current.setPreference('light');
    await vi.waitFor(() => {
      expect(pinned()).toBe('light');
    });

    await preferDark();

    expect(result.current.scheme).toBe('light');
    expect(pinned()).toBe('light');
  });

  it('hands out @k8ordo/state’s update: a patch from the current choice, and a handle that settles once it is stored', async () => {
    const { result } = await renderHook(() => useColorScheme(), {
      wrapper: SystemByDefault,
    });

    const [, update] = result.current;
    const seen: unknown[] = [];
    const handle = update((current) => {
      seen.push(current);
      return { preference: 'dark' };
    });
    await handle.committed;

    expect(seen).toStrictEqual([{ preference: undefined }]);
    expect(localStorage.getItem(colorSchemeState.storageKey)).toBe(
      '{"preference":"dark"}',
    );
    await vi.waitFor(() => {
      expect(result.current[0]).toStrictEqual({
        scheme: 'dark',
        preference: 'dark',
      });
    });
  });

  it('follows a choice made in another tab', async () => {
    const { result } = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });

    // storage イベントは書いたタブには届かないので、ほかのタブの書き込みを再現する
    const row = JSON.stringify({ preference: 'dark' });
    localStorage.setItem(colorSchemeState.storageKey, row);
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: colorSchemeState.storageKey,
        newValue: row,
        storageArea: localStorage,
      }),
    );

    await vi.waitFor(() => {
      expect(result.current.scheme).toBe('dark');
    });
    expect(result.current.preference).toBe('dark');
    expect(pinned()).toBe('dark');
  });

  it('keeps the theme colour with what the visitor picks, and hands it back to the system on system', async () => {
    run({ themeColor });
    const { result } = await renderHook(() => useChoice(), {
      wrapper: SystemByDefault,
    });

    result.current.setPreference('dark');
    await vi.waitFor(() => {
      expect(themeColorOf(document)).toBe(themeColor.dark);
    });

    result.current.setPreference('light');
    await vi.waitFor(() => {
      expect(mediaOf('dark')).toBe('not all');
    });
    expect(themeColorOf(document)).toBe(themeColor.light);

    result.current.setPreference('system');
    await vi.waitFor(() => {
      expect(mediaOf('dark')).toBe('(prefers-color-scheme: dark)');
    });
    expect(mediaOf('light')).toBe('(prefers-color-scheme: light)');
  });
});

const Probe = ({ onCommit }: { onCommit?: (scheme: string) => void }) => {
  const [{ scheme }] = useColorScheme();
  useEffect(() => {
    onCommit?.(scheme);
  }, [onCommit, scheme]);
  return <span>{scheme}</span>;
};

// The provider's server render, hydrated over, for a visitor who stored
// dark — resolved once the provider's effects for the stored scheme have run.
const hydrateStoredDark = async (): Promise<string> => {
  const committed: string[] = [];
  const app = (
    <ColorSchemeProvider scheme={defineColorScheme()}>
      <Probe
        onCommit={(scheme) => {
          committed.push(scheme);
        }}
      />
    </ColorSchemeProvider>
  );
  const container = document.createElement('div');
  // The server's answer: it has no store to read, so it says light.
  const html = renderToString(app);
  container.innerHTML = html;
  document.body.append(container);
  const hydrated = hydrateRoot(container, app);
  onTestFinished(() => {
    hydrated.unmount();
    container.remove();
  });
  // 子の effect は親の effect と同じ流れで先に走るので、子が dark を見た時点で
  // Provider の effect も済んでいる
  await vi.waitFor(() => {
    expect(committed).toContain('dark');
  });
  return html;
};

describe('ColorSchemeProvider under hydration', () => {
  it('writes nothing around its children, and never moves the pin off the one the script wrote', async () => {
    localStorage.setItem(
      colorSchemeState.storageKey,
      JSON.stringify({ preference: 'dark' }),
    );
    // What the inline script did before React loaded.
    root.dataset.colorScheme = 'dark';
    const seen: Array<string | null> = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) seen.push(record.oldValue);
    });
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-color-scheme'],
      attributeOldValue: true,
    });

    const html = await hydrateStoredDark();
    for (const record of observer.takeRecords()) seen.push(record.oldValue);
    observer.disconnect();

    expect(html).toBe('<span>light</span>');
    expect(seen.filter((value) => value !== 'dark')).toStrictEqual([]);
    expect(pinned()).toBe('dark');
  });

  it('pins nothing on <html> for a visitor who follows a dark system', async () => {
    await preferDark();
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((each) => {
      records.push(...each);
    });
    observer.observe(root, { attributes: true });
    const committed: string[] = [];
    const app = (
      <ColorSchemeProvider scheme={defineColorScheme()}>
        <Probe
          onCommit={(scheme) => {
            committed.push(scheme);
          }}
        />
      </ColorSchemeProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(app);
    document.body.append(container);
    const hydrated = hydrateRoot(container, app);
    onTestFinished(() => {
      hydrated.unmount();
      container.remove();
    });

    await vi.waitFor(() => {
      expect(committed).toContain('dark');
    });
    records.push(...observer.takeRecords());
    observer.disconnect();

    expect(records).toStrictEqual([]);
    expect(pinned()).toBeUndefined();
  });

  it('never moves the theme colour off the one the script chose', async () => {
    localStorage.setItem(
      colorSchemeState.storageKey,
      JSON.stringify({ preference: 'dark' }),
    );
    run({ themeColor });
    const changed: MutationRecord[] = [];
    const observer = new MutationObserver((records) => {
      changed.push(...records);
    });
    observer.observe(document.head, {
      subtree: true,
      attributes: true,
      attributeFilter: ['media'],
      attributeOldValue: true,
    });

    await hydrateStoredDark();
    changed.push(...observer.takeRecords());
    observer.disconnect();

    // 同じ値を書き直すのは構わない。別の値を経て戻ってくると、その次の記録の
    // 古い値が今の値と食い違う
    expect(
      changed.filter(
        ({ target, oldValue }) =>
          (target as HTMLMetaElement).media !== oldValue,
      ),
    ).toStrictEqual([]);
    expect(themeColorOf(document)).toBe(themeColor.dark);
  });
});

// Calls back once the tree it sits in has committed.
const Committed = ({ onCommit }: { onCommit: () => void }) => {
  useEffect(onCommit, [onCommit]);
  return null;
};

describe('ColorSchemeScript', () => {
  it.each([
    ['without', { defaultPreference: 'dark' }],
    ['with', { defaultPreference: 'dark', themeColor }],
  ] as const)(
    'signs the script with the nonce it is given, and hydrates over it %s the colours: the same node, not run again',
    async (_, options) => {
      const app = (onCommit: () => void) => (
        <>
          <ColorSchemeScript
            nonce="bm9uY2U="
            scheme={defineColorScheme(options)}
          />
          <Committed onCommit={onCommit} />
        </>
      );
      const container = document.createElement('div');
      container.innerHTML = renderToString(
        app(() => {
          // the server commits nothing
        }),
      );
      const script = container.querySelector('script');
      expect(script?.nonce).toBe('bm9uY2U=');
      expect(script?.textContent).toBe(scriptFor(defineColorScheme(options)));
      document.body.append(container);
      const hydrated = Promise.withResolvers<undefined>();
      const recoverable: unknown[] = [];
      const mounted = hydrateRoot(
        container,
        app(() => {
          hydrated.resolve(undefined);
        }),
        {
          onRecoverableError: (error) => {
            recoverable.push(error);
          },
        },
      );
      onTestFinished(() => {
        mounted.unmount();
        container.remove();
      });
      await hydrated.promise;

      // 本文が食い違えば、React は回復できるエラーを報告して描き直す
      expect(recoverable).toStrictEqual([]);
      expect(container.querySelector('script')).toBe(script);
      // innerHTML の script は動かず、hydrate も動かさない
      expect(pinned()).toBeUndefined();
      expect(themeColorOf(document)).toBeUndefined();
    },
  );
});

// A document of its own, under the policy its <meta> states, with the
// script's server render in its <head> — the script as React writes it.
const underPolicy = async (
  policy: string,
  options: Options,
): Promise<Document> => {
  const frame = document.createElement('iframe');
  frame.srcdoc = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${policy}">${renderToString(
    <ColorSchemeScript scheme={defineColorScheme(options)} />,
  )}</head><body></body></html>`;
  const loaded = new Promise((resolve) => {
    frame.addEventListener('load', resolve, { once: true });
  });
  document.body.append(frame);
  await loaded;
  onTestFinished(() => {
    frame.remove();
  });
  return frame.contentDocument as Document;
};

describe('colorSchemeScriptHash', () => {
  it('lets the inline script run under a policy that names it', async () => {
    const hash = await colorSchemeScriptHash(
      defineColorScheme({ defaultPreference: 'dark' }),
    );
    const framed = await underPolicy(`script-src ${hash}`, {
      defaultPreference: 'dark',
    });
    expect(framed.documentElement.dataset.colorScheme).toBe('dark');
  });

  it('is what a policy has to name: without it the script is refused', async () => {
    const framed = await underPolicy(
      `script-src ${await colorSchemeScriptHash(defineColorScheme({ defaultPreference: 'light' }))}`,
      { defaultPreference: 'dark' },
    );
    expect(framed.documentElement.dataset.colorScheme).toBeUndefined();
  });

  it('carries the theme colour, so the hash of a script without it is refused', async () => {
    const options = { defaultPreference: 'dark', themeColor } as const;
    const allowed = await underPolicy(
      `script-src ${await colorSchemeScriptHash(defineColorScheme(options))}`,
      options,
    );
    expect(themeColorOf(allowed)).toBe(themeColor.dark);

    const refused = await underPolicy(
      `script-src ${await colorSchemeScriptHash(defineColorScheme({ defaultPreference: 'dark' }))}`,
      options,
    );
    expect(refused.documentElement.dataset.colorScheme).toBeUndefined();
    expect(themeColorOf(refused)).toBeUndefined();
  });
});

describe('the inline script', () => {
  it('pins the stored choice before hydration', () => {
    localStorage.setItem(
      colorSchemeState.storageKey,
      JSON.stringify({ preference: 'dark' }),
    );
    run();
    expect(pinned()).toBe('dark');
  });

  it('pins the default when nothing is stored, and the stored choice over it', () => {
    run({ defaultPreference: 'dark' });
    expect(pinned()).toBe('dark');

    localStorage.setItem(
      colorSchemeState.storageKey,
      JSON.stringify({ preference: 'light' }),
    );
    run({ defaultPreference: 'dark' });
    expect(pinned()).toBe('light');
  });

  it('pins nothing while nothing is chosen and the default is the system, even when the system is dark', async () => {
    await preferDark();

    run();

    expect(pinned()).toBeUndefined();
  });

  it('reads a row the fields would refuse as nothing chosen', () => {
    localStorage.setItem(colorSchemeState.storageKey, '{"preference":"sepia"}');
    run({ defaultPreference: 'dark' });
    expect(pinned()).toBe('dark');

    delete root.dataset.colorScheme;
    localStorage.setItem(colorSchemeState.storageKey, 'not json');
    run();
    expect(pinned()).toBeUndefined();
  });
});

describe('the theme colour the inline script writes', () => {
  it('is the colour of the scheme the visitor chose, whatever the system says', () => {
    localStorage.setItem(
      colorSchemeState.storageKey,
      JSON.stringify({ preference: 'dark' }),
    );
    run({ themeColor });
    // The test browser prefers light.
    expect(themeColorOf(document)).toBe(themeColor.dark);
  });

  it('is the default’s colour when nothing is stored, and the choice’s over it', () => {
    run({ defaultPreference: 'dark', themeColor });
    expect(themeColorOf(document)).toBe(themeColor.dark);

    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.remove();
    }
    localStorage.setItem(
      colorSchemeState.storageKey,
      JSON.stringify({ preference: 'light' }),
    );
    run({ defaultPreference: 'dark', themeColor });
    expect(themeColorOf(document)).toBe(themeColor.light);
  });

  it('is left to the system while nothing is chosen: each colour under its own prefers-color-scheme', () => {
    run({ themeColor });
    expect(mediaOf('light')).toBe('(prefers-color-scheme: light)');
    expect(mediaOf('dark')).toBe('(prefers-color-scheme: dark)');
    expect(themeColorOf(document)).toBe(themeColor.light);
  });

  it('is not written without the colours', () => {
    run({ defaultPreference: 'dark' });
    expect(document.querySelector('meta[name="theme-color"]')).toBeNull();
  });
});
