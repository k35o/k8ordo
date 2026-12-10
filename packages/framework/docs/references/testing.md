# Testing

Testing an application through what the build wrote.

## The handler

Build once, then call the handler as a host would. It is the same function `serve` and every host call.

```ts
import { build } from 'vite';
import { beforeAll, expect, test } from 'vitest';

let handler: (request: Request) => Promise<Response>;

beforeAll(async () => {
  await build();
  ({ default: handler } = await import(`${process.cwd()}/dist/rsc/index.js`));
});

test('a refused id is a 404', async () => {
  const response = await handler(new Request('http://localhost/products/abc'));
  expect(response.status).toBe(404);
});
```

A static build is files: read them from `dist/client/`, or serve them.

## `serve`

```ts
const server = await serve({ dist: 'dist', port: 0 });
const response = await fetch(`${server.url}/products/1`);
await server.close();
```

Port `0` picks a free port, and `close()` stops what the test started. See [Deploy](deploy.md).

## `resetFramework`

```ts
import { resetFramework } from '@k8ordo/framework/testing';

function resetFramework(): void;
```

Forgets the two values the framework keeps on `globalThis`: the pathname a document rendered for another URL is hydrated as, and the environment `vite dev` and a static build hand the handler. Call it after stopping what the test started.

## Types

Run `k8ordo generate` before `tsc`, so the application type-checks against its generated `.k8ordo/`.
