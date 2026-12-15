import { useDeferredValue, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { renderToReadableStream } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import {
  HostProvider,
  useInterceptedNavigation,
  useNavigationGeneration,
} from './host';
import { usePathname } from './location';
import { useMatch } from './match';

const Host: FC<{ pathname: string; children: ReactNode }> = ({
  pathname,
  children,
}) => {
  const [latest, setLatest] = useState(pathname);
  const current = useDeferredValue(latest);
  const intercepted = useInterceptedNavigation<string>({
    claim: () => true,
    load: (url) => url.pathname,
    apply: setLatest,
  });
  return (
    <HostProvider
      navigation={intercepted}
      pathname={pathname}
      treePathname={current}
    >
      {children}
    </HostProvider>
  );
};

const serverRender = async (node: ReactNode): Promise<string> => {
  const stream = await renderToReadableStream(node);
  await stream.allReady;
  return new Response(stream).text();
};

let home: string;

// ホストを外したあとの戻りは文書の読み込みになり、テストの iframe ごと消える
const interceptEverything = (event: NavigateEvent) => {
  if (event.canIntercept) event.intercept();
};

beforeEach(() => {
  home = location.href;
});

afterEach(async () => {
  navigation.addEventListener('navigate', interceptEverything);
  try {
    await navigation.navigate(home, { history: 'replace' }).finished;
  } finally {
    navigation.removeEventListener('navigate', interceptEverything);
  }
});

describe('HostProvider', () => {
  const PathnameProbe: FC = () => <p data-testid="pathname">{usePathname()}</p>;
  const AboutProbe: FC = () => (
    <p data-testid="about">{useMatch('/about') === null ? 'out' : 'in'}</p>
  );

  it('gives a server render below it the pathname the render is for', async () => {
    const html = await serverRender(
      <Host pathname="/about">
        <PathnameProbe />
        <AboutProbe />
      </Host>,
    );

    expect(html).toContain('<p data-testid="pathname">/about</p>');
    expect(html).toContain('<p data-testid="about">in</p>');
  });

  it('answers the hooks below it for the page on screen rather than for the URL', async () => {
    const screen = await render(
      <Host pathname="/about">
        <AboutProbe />
      </Host>,
    );

    await expect.element(screen.getByTestId('about')).toHaveTextContent('in');
  });
});

describe('useNavigationGeneration', () => {
  const Probe: FC = () => (
    <p data-testid="generation">{useNavigationGeneration()}</p>
  );

  it('is -1 with no host above it', async () => {
    const screen = await render(<Probe />);

    await expect
      .element(screen.getByTestId('generation'))
      .toHaveTextContent('-1');
  });

  it('moves when the host puts a new page on screen, and not when only the search moves', async () => {
    const screen = await render(
      <Host pathname={location.pathname}>
        <Probe />
      </Host>,
    );
    const generation = screen.getByTestId('generation');
    await expect.element(generation).toHaveTextContent('-1');

    await navigation.navigate(`${location.pathname}?q=shoes`).finished;
    await expect.element(generation).toHaveTextContent('-1');

    await navigation.navigate('/elsewhere').finished;
    await expect.element(generation).toHaveTextContent('0');
  });
});
