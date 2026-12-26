# Service worker

A script the browser keeps between visits, for push notifications or answers of its own. Write `src/service-worker.ts`, and the framework bundles it, serves it and registers it.

## `src/service-worker.ts`

```ts title="src/service-worker.ts"
/// <reference lib="webworker" />
import { titleOf } from './lib/notification';

declare const self: ServiceWorkerGlobalScope;

self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification(titleOf(event.data?.json())),
  );
});
```

The first line and the `declare` give the file the types of a service worker. A file that imports nothing needs `export {};` too: without either, TypeScript reads it as a script, whose `self` is the page's. TypeScript's own declarations of the two scopes conflict, so the application's tsconfig needs `skipLibCheck: true`, or the file a tsconfig of its own with `lib: ["ESNext", "WebWorker"]`.

### Behavior

- It is served as `service-worker.js` under Vite's `base`, at the same URL in every deployment, so its scope is every page. It answers `no-cache`, and the browser takes a new version when a byte of it differs.
- Everything it imports is in the one file. An import Vite serves as a file, such as an image, is refused: name a file in `public/` by its URL.
- It is a build of its own. The aliases and `import.meta.env` are the application's; its Vite plugins, and so `@k8ordo/framework/env`, are not there.
- `vite dev` serves the same bundle, made again for each request.
- It is registered once the page's `load` event has fired, as a module. Where the browser has no service worker, as over plain `http` to another machine, nothing happens. A registration that fails is an unhandled rejection in the page.
- The rest of the page reaches it as usual, through `navigator.serviceWorker.ready`.
- It is told nothing of the build's files. One that keeps files for offline use stores them as they are asked for.

### Trusted Types

The registration makes a policy named `k8ordo-service-worker`. Where `framework({ csp })` has a `trusted-types`, the framework adds the name to it. Add it by hand to a policy the host sends.

### Taking it away

Deleting the file stops the registration and leaves the worker in the browsers that have it. Deploy one that removes itself first, and keep it for as long as visitors may come back:

```ts title="src/service-worker.ts"
/// <reference lib="webworker" />
export {};
declare const self: ServiceWorkerGlobalScope;

self.addEventListener('install', () => {
  void self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.registration.unregister());
});
```

### Errors

- `framework: public/service-worker.js and src/service-worker.ts are both served at /service-worker.js — keep src/service-worker.ts`
- `framework: src/service-worker.ts is served as one file, and it imports a file served beside it (src/icon.png) — put the file in public/ and name its URL, which stays the same from one deployment to the next`
