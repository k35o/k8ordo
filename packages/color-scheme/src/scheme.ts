import { field } from '@k8ordo/field';
import { defineLocalState } from '@k8ordo/state';

export type ColorScheme = 'light' | 'dark';

/**
 * A scheme, or `'system'`, which follows the system: what a definition's
 * `defaultPreference` takes. The visitor's stored preference is a scheme or
 * nothing, and nothing applies the default.
 */
export type ColorSchemePreference = ColorScheme | 'system';

export const colorSchemeState = defineLocalState('color-scheme', {
  fields: { preference: field.enum(['light', 'dark']) },
});

const systemQuery = (scheme: ColorScheme): string =>
  `(prefers-color-scheme: ${scheme})`;

/** The media query the system answers through. */
export const DARK_QUERY = systemQuery('dark');

/**
 * The class `@k8ordo/ui` reads on `<html>` (and Tailwind's `dark:` under a
 * class-based `@custom-variant dark`).
 */
export const DARK_CLASS = 'dark';

/**
 * The attribute that marks the theme-color `<meta>` the inline script
 * writes, naming the scheme its colour is for.
 */
export const THEME_COLOR_ATTRIBUTE = 'data-color-scheme';

/**
 * The scheme the system has no say in: what the visitor chose, else the
 * definition's default — `undefined` while that default is `system`, the
 * default's default, and the visitor never chose.
 */
export const pinnedScheme = (
  preference: ColorScheme | undefined,
  defaultPreference: ColorSchemePreference,
): ColorScheme | undefined =>
  preference ??
  (defaultPreference === 'system' ? undefined : defaultPreference);

/** The one rule: the pinned scheme wins, and nothing pinned asks the system. */
export const resolve = (
  preference: ColorScheme | undefined,
  defaultPreference: ColorSchemePreference,
  systemDark: boolean,
): ColorScheme =>
  pinnedScheme(preference, defaultPreference) ??
  (systemDark ? 'dark' : 'light');

/**
 * The `media` of the theme-color `<meta>` for `scheme`. While nothing is
 * pinned it is that scheme's `prefers-color-scheme`, so the browser follows
 * the system on its own, as it changes; once a scheme is pinned, the pinned
 * one applies everywhere and the other nowhere.
 */
export const themeColorMedia = (
  scheme: ColorScheme,
  pinned: ColorScheme | undefined,
): string => {
  if (pinned === undefined) return systemQuery(scheme);
  return pinned === scheme ? 'all' : 'not all';
};

/**
 * An application's colour scheme, as `defineColorScheme` returns it. Plain
 * data: `ColorSchemeScript` and `ColorSchemeProvider` are client
 * components, and the root layout hands both the same definition as a prop.
 */
export type ColorSchemeDefinition = {
  /**
   * What applies while the visitor has chosen nothing. `'system'` follows
   * `prefers-color-scheme`; a scheme starts every visitor there until they
   * choose.
   */
  readonly defaultPreference: ColorSchemePreference;
  /**
   * The colour the browser paints its own UI in — the address bar, the
   * status bar — for each scheme; the page's background, usually. The
   * script writes it as `<meta name="theme-color">`, one for each scheme,
   * and the provider keeps them in step with the scheme on screen.
   */
  readonly themeColor?: { readonly light: string; readonly dark: string };
};

const PREFERENCES: ReadonlySet<unknown> = new Set(['light', 'dark', 'system']);

/**
 * Defines the application's colour scheme once, in a module the root layout
 * (and a CSP config) imports: `ColorSchemeScript`, `ColorSchemeProvider`
 * and `colorSchemeScriptHash` all take this one definition, so the script
 * that paints first and the provider that decides afterwards cannot say
 * different things. A definition per call is fine where the default has to
 * vary, as in a Storybook decorator.
 */
export const defineColorScheme = (
  options: {
    readonly defaultPreference?: ColorSchemePreference;
    readonly themeColor?: { readonly light: string; readonly dark: string };
  } = {},
): ColorSchemeDefinition => {
  const { defaultPreference = 'system', themeColor } = options;
  if (!PREFERENCES.has(defaultPreference)) {
    throw new TypeError(
      `defineColorScheme: defaultPreference is 'light', 'dark' or 'system', not ${JSON.stringify(defaultPreference)}`,
    );
  }
  if (
    themeColor !== undefined &&
    !(
      typeof themeColor.light === 'string' &&
      themeColor.light !== '' &&
      typeof themeColor.dark === 'string' &&
      themeColor.dark !== ''
    )
  ) {
    throw new TypeError(
      'defineColorScheme: themeColor needs a colour for both light and dark',
    );
  }
  return Object.freeze({
    defaultPreference,
    ...(themeColor === undefined
      ? {}
      : { themeColor: { light: themeColor.light, dark: themeColor.dark } }),
  });
};

/**
 * The inline script `ColorSchemeScript` renders: the rule above, run before
 * the first paint. The state's fields do not run there, so the stored value is
 * checked by hand and anything else reads as nothing chosen — the same
 * salvage the store applies.
 */
export const scriptFor = ({
  defaultPreference,
  themeColor,
}: ColorSchemeDefinition): string => {
  const scheme = `const s=${colorSchemeState.inlineRead()};const v=s&&s.preference;const p=v==="dark"||v==="light"?v:${JSON.stringify(defaultPreference)};if(p==="dark"||(p!=="light"&&matchMedia(${JSON.stringify(DARK_QUERY)}).matches))document.documentElement.classList.add(${JSON.stringify(DARK_CLASS)})`;
  if (themeColor === undefined) return `(()=>{${scheme}})()`;
  // React は <meta> をスタイルシートの後ろに書き、スクリプトはその前で動くので、
  // meta はスクリプトが作る。並びを固定して、渡したオブジェクトのキーの順で
  // ハッシュが変わらないようにする
  const metas = JSON.stringify(
    (['light', 'dark'] as const).map((each) => [
      each,
      themeColor[each],
      systemQuery(each),
    ]),
  );
  return `(()=>{${scheme};for(const[k,c,q]of ${metas}){const m=document.createElement("meta");m.name="theme-color";m.content=c;m.setAttribute(${JSON.stringify(THEME_COLOR_ATTRIBUTE)},k);m.media=p==="system"?q:p===k?"all":"not all";document.head.append(m)}})()`;
};

/**
 * The inline script's hash as a CSP source, `'sha256-…'`, for a policy that
 * allows it by what it is rather than by a nonce — the static mode's `csp`
 * option, or a header that names no nonce. Give it the definition
 * `ColorSchemeScript` is given: the script carries it.
 */
export const colorSchemeScriptHash = async (
  scheme: ColorSchemeDefinition,
): Promise<string> => {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(scriptFor(scheme)),
  );
  return `'sha256-${btoa(String.fromCodePoint(...new Uint8Array(digest)))}'`;
};
