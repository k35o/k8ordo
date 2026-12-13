import { TreePathname } from '@k8ordo/contracts';
import { Suspense } from 'react';
import type { FC, ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import {
  appPathname,
  BrowserPathname,
  PathnameProvider,
  usePathname,
} from './location';
import { useMatch } from './match';

const Probe: FC = () => <span data-testid="pathname">{usePathname()}</span>;

const serverRender = async (
  node: ReactNode,
): Promise<{ html: string; errors: unknown[] }> => {
  const errors: unknown[] = [];
  const stream = await renderToReadableStream(node, {
    onError: (error) => {
      errors.push(error);
    },
  });
  await stream.allReady;
  return { html: await new Response(stream).text(), errors };
};

describe('BrowserPathname', () => {
  it('leaves a pathname read below it to the browser in a server render, and reports no error', async () => {
    const { html, errors } = await serverRender(
      <PathnameProvider pathname="/ja/posts/!fallback">
        <BrowserPathname>
          <Suspense fallback="waiting">
            <Probe />
          </Suspense>
        </BrowserPathname>
      </PathnameProvider>,
    );

    expect(html).toContain('waiting');
    expect(html).not.toContain('/ja/posts');
    expect(errors).toStrictEqual([]);
  });

  it('answers with the pathname the server rendered for outside it', async () => {
    const { html } = await serverRender(
      <PathnameProvider pathname="/ja/posts/!fallback">
        <Suspense fallback="waiting">
          <Probe />
        </Suspense>
      </PathnameProvider>,
    );

    expect(html).toContain('/ja/posts/!fallback');
    expect(html).not.toContain('waiting');
  });

  it('answers with where the browser is in a client render', async () => {
    const screen = await render(
      <PathnameProvider pathname="/ja/posts/!fallback">
        <BrowserPathname>
          <Suspense fallback="waiting">
            <Probe />
          </Suspense>
        </BrowserPathname>
      </PathnameProvider>,
    );

    await expect
      .element(screen.getByTestId('pathname'))
      .toHaveTextContent(appPathname());
  });
});

describe('useMatch', () => {
  const MatchProbe: FC = () => (
    <span>{useMatch('/about') === null ? 'out' : 'in'}</span>
  );
  const page = (tree: string | null): ReactNode => (
    <PathnameProvider pathname="/about">
      <TreePathname value={tree}>
        <MatchProbe />
      </TreePathname>
    </PathnameProvider>
  );

  it('hydrates HTML rendered for another pathname as rendered, then answers for the page on screen', async () => {
    const { html } = await serverRender(page(null));
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.append(container);
    const recovered: unknown[] = [];

    const root = hydrateRoot(container, page('/elsewhere'), {
      onRecoverableError: (error) => {
        recovered.push(error);
      },
    });
    try {
      expect(container.textContent).toBe('in');
      await expect.poll(() => container.textContent).toBe('out');
      expect(recovered).toStrictEqual([]);
    } finally {
      root.unmount();
      container.remove();
    }
  });
});
