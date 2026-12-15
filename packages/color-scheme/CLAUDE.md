# Agent guide — packages/color-scheme

`@k8ordo/color-scheme` owns the colour scheme on screen: the visitor's choice between light and dark, the rule that resolves it, the `data-color-scheme` attribute that pins it on `<html>` and the theme-color `<meta>`. Its API and behaviour are documented in [`docs/`](docs/GUIDE.md), shipped in the package; this file holds what the code cannot say. The family's shared rules are in the root [`CLAUDE.md`](../../CLAUDE.md).

It does not own where the choice is stored (`@k8ordo/state`), the field it is declared with (`@k8ordo/field`), the colours themselves (the stylesheet; `@k8ordo/ui`'s tokens read `data-color-scheme` and `prefers-color-scheme`), contrast and forced colors (OS settings), or placing the script and the provider (`@k8ordo/framework`, or the application's root layout).

## Commands

```bash
pnpm test        # unit (node) + browser (chromium, firefox, webkit)
pnpm build
pnpm typecheck
pnpm check       # check:write to auto-fix
```

## Why it is built this way

- **One definition, plain data.** The script, the provider and the hash all take the frozen object `defineColorScheme` returns, so the pre-paint script and the provider can never be given different defaults or colours. It is plain data because a Server Component root layout hands it to two Client Components.
- **The preference's state definition stays private.** `colorSchemeState` is not exported (the export test lists the five runtime names). Public, the same preference could be read and changed two ways. `useColorScheme` hands out `@k8ordo/state`'s own `update`, so there is no setter of this package's own.
- **No choice is spelled `undefined`.** The field has no default, and returning to the system is `update({ preference: undefined })`. The default is never stored, so a visitor is never pinned to what the system said on the first visit.
- **The attribute is written only for a pinned scheme.** The visitor's choice, or a `defaultPreference` that is a scheme, is written as `data-color-scheme` on `<html>`; `system` writes nothing, and the stylesheet follows `prefers-color-scheme` on its own. So a visitor without JavaScript follows the system, and neither the script nor the provider writes the DOM when the system changes: the provider reads `matchMedia` only for the `scheme` it hands out. The name is `COLOR_SCHEME_ATTRIBUTE` in `@k8ordo/contracts`, because `@k8ordo/ui`'s stylesheet reads it. The User Preferences API (`navigator.preferences.colorScheme`) would let the browser carry the choice itself; once it is Baseline in all four core engines, it is the candidate to replace the attribute.
- **One rule, two readers.** `resolve`, `pinnedScheme` and `themeColorMedia` are the rule for the provider. `scriptFor` restates it in inline JavaScript, because the fields cannot run before paint; the script checks the value by hand and salvages anything else to no choice. Change the two together.
- **The script is a Client Component.** As a Server Component its text went into every page's RSC payload, where a navigation never runs it (measured on k8o.me: 839 bytes on each of 306 payloads). `scriptFor` must stay deterministic: the server render and hydration compute it separately, and a mismatch makes React replace the node.
- **The script goes in `<head>` ahead of the stylesheets.** Measured on k8o.me in Chromium: with the script at the top of `<body>`, 12 of 32 dark loads painted light first.
- **The script creates the theme-color `<meta>`; the provider only moves `media`.** React writes the `<meta>` it renders after the stylesheets, where a script placed ahead of them cannot reach. The colours are written in a fixed order so `themeColor`'s key order never changes the hash.
- **The hydration render writes nothing.** The server has no storage and no system preference, so it renders the default; the hydration render sees the same guesses and must not put them on a document the script already set. No cookie or header guess is made.
- **Allowed by nonce or by hash, never `'unsafe-inline'`.** The hash is computed from `scriptFor`, exactly what React writes, and is never written down, because any change to the text changes it.
- **`@k8ordo/field` is a required peer** because the stored field is declared with `field.enum`, and `@k8ordo/state` exports no field builder.

## Tests

- `TEST_BROWSER=<engine>` narrows the browser project to one engine. The test browser prefers light, which is what `'system'` resolves to there.
- `@k8ordo/state`, `@k8ordo/field` and `@k8ordo/contracts` resolve to their `dist/`, so build them first on a fresh checkout.
- A client-only mount renders no working script, since React does not run an inline `<script>` it creates. The tests run the script by appending `scriptFor(...)` to the document, and check the server-rendered script under a policy `<meta>` in an `iframe srcdoc`.
- Hydration tests use `renderToString`, `hydrateRoot` and a `MutationObserver` with `attributeOldValue` to prove the attribute and `media` never flip.
- The browser project defines an `emulateMedia` command (`page.emulateMedia` on the Playwright side) so a test can turn the system dark; a test that does sets it back to `light`, the context's default, with `onTestFinished`. `null` would end the emulation, and WebKit would then read the host's own setting. Either way the test waits for the page's `prefers-color-scheme` query to fire `change`: Firefox applies the emulation about a frame after the command returns, so a test that moved on at once would still read the old scheme, and under load a dark one leaked into the next tests.
- The `storage` event fires only in other tabs, so a test simulates a foreign write with `setItem` and a dispatched `StorageEvent`. Blocked storage is simulated by making the `window.localStorage` getter throw `SecurityError`.
- Test names state a guarantee, in English. Comments and commits are Japanese, except `docs/` and this file.
