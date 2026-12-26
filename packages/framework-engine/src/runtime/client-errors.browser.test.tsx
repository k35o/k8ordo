import { notFound } from '@k8ordo/router';
import { Component } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { rootErrorOptions } from './client-errors';
import { DocumentBoundary } from './document-boundary';
import { FallbackBoundary, ShowNotFound } from './fallback-boundary';
import type { ClientErrorHandler } from './route-files';

const failure = new Error('the component failed');

const Broken = (): never => {
  throw failure;
};

const SaysNotFound = (): never => notFound();

type BoundaryProps = {
  readonly children: ReactNode;
  readonly fallback: ComponentType<{ error: unknown }>;
};

class ErrorBoundary extends Component<BoundaryProps, { failed: unknown[] }> {
  override state: { failed: unknown[] } = { failed: [] };

  static getDerivedStateFromError(error: unknown): { failed: unknown[] } {
    return { failed: [error] };
  }

  override render(): ReactNode {
    const { children, fallback: Fallback } = this.props;
    const { failed } = this.state;
    return failed.length === 0 ? children : <Fallback error={failed[0]} />;
  }
}

const Screen = (): ReactNode => <p>something failed</p>;
const Rethrows = ({ error }: { error: unknown }): never => {
  throw error;
};

let container: HTMLElement;
let root: Root | undefined;
let logged: ReturnType<typeof vi.spyOn>;
// 既定どおり window へ渡したもの。止めないと、テストの未処理のエラーになる
const reported: unknown[] = [];
const onWindowError = (event: ErrorEvent): void => {
  event.preventDefault();
  reported.push(event.error);
};

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  reported.length = 0;
  window.addEventListener('error', onWindowError);
  logged = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  root?.unmount();
  root = undefined;
  container.remove();
  window.removeEventListener('error', onWindowError);
  vi.restoreAllMocks();
});

const shown = (tree: ReactNode, handler: ClientErrorHandler | null): void => {
  root = createRoot(container, rootErrorOptions(handler));
  root.render(tree);
};

describe('rootErrorOptions', () => {
  it('tells the application of an error an error.tsx caught, with where in the tree', async () => {
    const handler = vi.fn<ClientErrorHandler>();

    shown(
      <ErrorBoundary fallback={Screen}>
        <Broken />
      </ErrorBoundary>,
      handler,
    );

    await vi.waitFor(() => {
      expect(container.textContent).toBe('something failed');
    });
    expect(handler).toHaveBeenCalledExactlyOnceWith(failure, {
      componentStack: expect.any(String),
      recovered: false,
    });
    expect(logged).toHaveBeenCalled();
  });

  it('tells it once of an error one error.tsx passed on to the next', async () => {
    const handler = vi.fn<ClientErrorHandler>();

    shown(
      <ErrorBoundary fallback={Screen}>
        <ErrorBoundary fallback={Rethrows}>
          <Broken />
        </ErrorBoundary>
      </ErrorBoundary>,
      handler,
    );

    await vi.waitFor(() => {
      expect(container.textContent).toBe('something failed');
    });
    expect(handler).toHaveBeenCalledOnce();
  });

  it('tells it of an error nothing caught, and still reports it to the window', async () => {
    const handler = vi.fn<ClientErrorHandler>();

    shown(<Broken />, handler);

    await vi.waitFor(() => {
      expect(reported).toStrictEqual([failure]);
    });
    expect(handler).toHaveBeenCalledExactlyOnceWith(
      failure,
      expect.objectContaining({ recovered: false }),
    );
  });

  it('tells it what React recovered from by rendering again', async () => {
    const handler = vi.fn<ClientErrorHandler>();
    container.innerHTML = '<p>from the server</p>';

    root = hydrateRoot(
      container,
      <p>from the browser</p>,
      rootErrorOptions(handler),
    );

    await vi.waitFor(() => {
      expect(container.textContent).toBe('from the browser');
    });
    expect(handler).toHaveBeenCalledExactlyOnceWith(
      expect.any(Error),
      expect.objectContaining({ recovered: true }),
    );
    expect(reported).toHaveLength(1);
  });

  it('tells it nothing of a notFound() a shell answers in place, which is no failure', async () => {
    const handler = vi.fn<ClientErrorHandler>();

    shown(
      <>
        <p>the frame</p>
        <ShowNotFound value={() => true}>
          <FallbackBoundary>
            <SaysNotFound />
          </FallbackBoundary>
        </ShowNotFound>
      </>,
      handler,
    );

    await vi.waitFor(() => {
      expect(container.textContent).toBe('the frame');
    });
    expect(handler).not.toHaveBeenCalled();
    expect(logged).not.toHaveBeenCalled();
  });

  it('logs what the application’s own handler throws, and leaves the page as it was', async () => {
    const broken = new Error('the reporter is down');

    shown(
      <ErrorBoundary fallback={Screen}>
        <Broken />
      </ErrorBoundary>,
      () => {
        throw broken;
      },
    );

    await vi.waitFor(() => {
      expect(container.textContent).toBe('something failed');
    });
    expect(logged).toHaveBeenLastCalledWith(
      'k8ordo: src/on-error.client.ts threw',
      broken,
    );
  });
});

describe('DocumentBoundary', () => {
  it('shows its screen in place of a tree no other boundary caught', async () => {
    shown(
      <DocumentBoundary
        screen={({ error }) => <p>{(error as Error).message}</p>}
      >
        <Broken />
      </DocumentBoundary>,
      null,
    );

    await vi.waitFor(() => {
      expect(container.textContent).toBe('the component failed');
    });
    expect(reported).toStrictEqual([]);
  });
});
