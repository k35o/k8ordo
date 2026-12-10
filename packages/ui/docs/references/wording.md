# Wording

The words the components draw themselves, in the current locale.

The wording components own internally ("close", "required", "loading", …) is
**Japanese** until the application adds `@k8ordo/i18n`, an optional peer.
There is no provider to configure and nothing to pass, with it or without it.

- **Without `@k8ordo/i18n`, or without a locale set.** The components speak
  Japanese, whatever the URL starts with — so the server's HTML and the
  browser agree. This is a Next.js or plain Vite app that has no locales of
  its own.
- **With a locale set.** Once the application defines its set with
  `@k8ordo/i18n`'s `defineLocales`, the components speak the locale its
  `text()` calls read — the one the URL names, or the set's default. This package
  never imports `@k8ordo/i18n`: it reads the locale the set resolves, so
  adding the package is all it takes.

To speak anything but Japanese, install `@k8ordo/i18n` and define a set. An
English-only app defines a set of one:

```ts
// src/i18n.ts
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: { en: { timeZone: 'UTC', dir: 'ltr' } },
});
```

The module that defines the set has to be loaded in the browser too, not
only by the server render: where no set is defined the components speak
Japanese, and would disagree with the HTML. `@k8ordo/framework` loads
`src/i18n.ts` in the browser before anything renders; elsewhere, import it
from a client module the root renders (under Next.js, the client providers
beside `@k8ordo/i18n/next`'s `LocaleProvider`).

`ja` and `en` ship with the library. Any other locale is registered next to
the set, and a regional tag without a dictionary of its own (`en-US`) reads
its language's (`en`); a locale nothing has text for throws, naming how to
register it. Without a set the components read `ja`, so registering `ja` is
how such an app replaces a word. `registerMessages` takes the tag as the set
spells it: its type is `@k8ordo/i18n`'s `RegisteredLocale`, so a locale the
application does not serve is a type error (without `@k8ordo/i18n`, any tag
type-checks). A tag that is not BCP 47 is refused:

```ts
import { en, ja, registerMessages } from '@k8ordo/ui/i18n';
import type { Messages } from '@k8ordo/ui/i18n';

const fr: Messages = { close: 'Fermer' /* …every key */ };
registerMessages('fr', fr);

// A registered dictionary wins over a built-in one
registerMessages('en', { ...en, close: 'Dismiss' });
```

Resolution order is **component prop > registered dictionary > built-in
dictionary**. For a component with a wording prop of its own, such as
`Spinner`'s `label`, that prop wins.

The components read the dictionary with a plain function, not a hook, so
their wording never makes them Client Components: `Spinner`, `Anchor`, `Card`,
`Breadcrumb`, `Code`, `Alert`, `Callout`, `Reasoning`, and `ToolInvocation`
are Server Components.

The key list, and which component draws each key, is in [Components](components.md#key-list).
