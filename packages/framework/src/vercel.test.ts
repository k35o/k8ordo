import { describe, expect, it } from 'vite-plus/test';

import { vercel } from './vercel';
import { framework } from './vite';

describe('framework({ deploy: vercel() })', () => {
  it('takes vercel() without options under either mode', () => {
    expect(() =>
      framework({
        mode: 'static',
        site: 'https://example.test',
        deploy: vercel(),
      }),
    ).not.toThrow();
    expect(() => framework({ mode: 'server', deploy: vercel() })).not.toThrow();
  });

  it("takes the routes around the files under mode: 'static'", () => {
    expect(() =>
      framework({
        mode: 'static',
        site: 'https://example.test',
        deploy: vercel({
          beforeFiles: [
            { src: '^/old$', status: 308, headers: { Location: '/new' } },
          ],
          beforeNotFound: [
            { src: '^/.*$', dest: '/not-found.md', status: 404 },
          ],
        }),
      }),
    ).not.toThrow();
  });

  it("takes maxDuration and regions under mode: 'server'", () => {
    expect(() =>
      framework({
        mode: 'server',
        deploy: vercel({ maxDuration: 'max', regions: ['hnd1'] }),
      }),
    ).not.toThrow();
  });

  it("refuses maxDuration under mode: 'static', where there is no function", () => {
    expect(() =>
      // @ts-expect-error a static build deploys no function to configure
      framework({
        mode: 'static',
        site: 'https://example.test',
        deploy: vercel({ maxDuration: 800 }),
      }),
    ).toThrow(
      new TypeError(
        "framework() under mode: 'static' takes no vercel() maxDuration — a static build deploys no function for it to configure",
      ),
    );
  });

  it("refuses maxDuration and regions under mode: 'static' at once", () => {
    expect(() =>
      // @ts-expect-error a static build deploys no function to configure
      framework({
        mode: 'static',
        site: 'https://example.test',
        deploy: vercel({ maxDuration: 800, regions: ['hnd1'] }),
      }),
    ).toThrow(
      new TypeError(
        "framework() under mode: 'static' takes no vercel() maxDuration, regions — a static build deploys no function for them to configure",
      ),
    );
  });

  it.each([
    [
      'beforeFiles',
      () =>
        vercel({
          beforeFiles: [
            { src: '^/old$', status: 308, headers: { Location: '/new' } },
          ],
        }),
    ],
    [
      'beforeNotFound',
      () =>
        vercel({
          beforeNotFound: [
            { src: '^/.*$', dest: '/not-found.md', status: 404 },
          ],
        }),
    ],
  ])(
    "refuses %s under mode: 'server', where the handler answers what no file names",
    (name, deploy) => {
      expect(() =>
        // @ts-expect-error the handler answers every URL no file names
        framework({ mode: 'server', deploy: deploy() }),
      ).toThrow(
        new TypeError(
          `framework() under mode: 'server' takes no vercel() ${name} — the handler answers every URL no file names`,
        ),
      );
    },
  );

  it.each([
    [vercel, 'a function'],
    [{ regions: ['hnd1'] }, 'an object'],
    ['vercel', 'a string'],
  ])('refuses a deploy vercel() did not return: %o', (deploy, kind) => {
    expect(() =>
      // @ts-expect-error deploy is what vercel() returns
      framework({ mode: 'server', deploy }),
    ).toThrow(
      new TypeError(
        `framework() takes deploy as what vercel() from @k8ordo/framework/vercel returns, and got ${kind}`,
      ),
    );
  });
});

describe('vercel', () => {
  it.each([0, -1, 1.5, Number.NaN])(
    'refuses a maxDuration of %s, which is not a whole number of seconds',
    (maxDuration) => {
      expect(() => vercel({ maxDuration })).toThrow(
        new TypeError(
          `vercel() takes maxDuration as a whole number of seconds or 'max', and got ${String(maxDuration)}`,
        ),
      );
    },
  );
});
