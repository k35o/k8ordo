# CSP

Every page carries a Content-Security-Policy the framework writes. The application only adds to it.

## The framework's policy

| Directive    | `mode: 'server'`               | `mode: 'static'`                                  |
| ------------ | ------------------------------ | ------------------------------------------------- |
| `script-src` | `'nonce-<n>' 'strict-dynamic'` | `'self'` and the hashes of its own inline scripts |
| `object-src` | `'none'`                       | `'none'`                                          |
| `base-uri`   | `'none'`                       | `'none'`                                          |

- Under a server the policy is a header on every document, with a fresh nonce per answer: 128 random bits. `vite dev` sends it as a header in either mode, with `'unsafe-eval'` added for React's development build. Under static mode that header has `'nonce-<n>' 'self'`, so a page may load the scripts its file will.
- Under static mode the policy is a `<meta http-equiv>` placed first in `<head>`, right after `<meta charSet>`, naming by hash every inline script the framework wrote. A file never carries a nonce.
- Styles are not restricted. Where the application restricts style elements (`style-src-elem`, `style-src` or `default-src`), the framework's one empty `<style>` is allowed by nonce, or by hash under static mode.
- `@k8ordo/ui`'s components write no `style` attribute into the HTML, so a policy that restricts styles needs neither `'unsafe-inline'` nor `style-src-attr` for them. `Response` (`@k8ordo/ui/ai`) is the exception: streamdown, which renders it, writes `style` attributes that such a policy ignores.
- Inline classic scripts the root layout writes in `<head>` are moved ahead of the first stylesheet, so they run before the page paints.

## `csp`

```ts title="vite.config.ts"
framework({
  mode: 'server',
  csp: {
    'img-src': ["'self'", 'https://images.example.com'],
    'connect-src': ["'self'", 'https://api.example.com'],
  },
});
```

Sources added per directive to the framework's policy. Each source appears once, and `'none'` is dropped where another source joins it. A source cannot be removed.

### Errors

Under `framework() cannot add the "csp" it was given to the page's Content-Security-Policy:`, one line per problem:

- `"Script-Src" is not a directive name`
- `"'self' https:" in img-src is not one source — give each its own entry`
- Under static mode only: `frame-ancestors is ignored in a <meta> — set it as a header at the host` (also `report-uri` and `sandbox`), `report-to names an endpoint only a Reporting-Endpoints response header defines — set the policy as a header at the host`, and `'strict-dynamic' in script-src would block the framework's module script, which a file allows by where it comes from ('self'), not by a hash`.

Where `trusted-types` is among them, the framework adds the name it registers [`src/service-worker.ts`](service-worker.md) under.

`responseHeaders()` refuses `Content-Security-Policy`, and `framework({ headers })` does not reach pages, so no answer carries two policies.

## `nonce`

```ts
import { nonce } from '@k8ordo/framework/server';

function nonce(): string;
```

Server mode only. The nonce this answer's inline scripts carry, readable in every phase, the render included. A script signed with it is allowed.

## An inline script before the first paint

Keep the script's text in a module both sides import, and render it from a client component, so the text is not repeated in every page's payload.

```ts title="src/lib/density-script.ts"
export const densityScript = `document.documentElement.dataset.density =
  localStorage.getItem('density') ?? 'comfortable';`;
```

```tsx title="src/components/density-script.tsx"
'use client';

import { densityScript } from '../lib/density-script';

export function DensityScript({ nonce }: { nonce?: string }) {
  return <script nonce={nonce}>{densityScript}</script>;
}
```

Under a server, the root layout renders `<DensityScript nonce={nonce()} />` in `<head>`. Under static mode it renders `<DensityScript />`, and the config allows the text by hash:

```ts title="vite.config.ts"
import { framework, scriptHash } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

import { densityScript } from './src/lib/density-script';

export default defineConfig({
  plugins: [
    framework({
      mode: 'static',
      site: 'https://example.com',
      csp: { 'script-src': [await scriptHash(densityScript)] },
    }),
  ],
});
```

`scriptHash` hashes the text as a browser parses it, with line breaks normalized. Give it the exact string the `<script>` holds.
