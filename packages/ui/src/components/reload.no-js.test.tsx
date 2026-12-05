import type { FC, ReactNode } from 'react';
import { useEffect } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished } from 'vite-plus/test';

import { PromptInput } from './ai/prompt-input';
import { Carousel } from './data-display/carousel';
import { Pagination } from './navigation/pagination';

import '../styles/index.css';

const Hydrated: FC<{ onHydrated?: () => void; children: ReactNode }> = ({
  onHydrated,
  children,
}) => {
  useEffect(() => {
    onHydrated?.();
  }, [onHydrated]);
  return children;
};

// innerHTML で置いたマークアップは再読み込みできず、Firefox もフォーム部品の
// 状態を戻さない。ブラウザが解析し直す 1 枚のページとして iframe に読み込む
const servePage = async (node: ReactNode) => {
  const styles = Array.from(
    document.querySelectorAll('style'),
    (style) => style.outerHTML,
  ).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8">${styles}</head><body><div id="root">${renderToString(<Hydrated>{node}</Hydrated>)}</div></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const frame = document.createElement('iframe');
  frame.style.inlineSize = '640px';
  frame.style.blockSize = '480px';
  const load = () =>
    new Promise<void>((resolve) => {
      frame.addEventListener(
        'load',
        () => {
          resolve();
        },
        { once: true },
      );
    });
  const loaded = load();
  frame.src = url;
  document.body.append(frame);
  await loaded;
  onTestFinished(() => {
    frame.remove();
    URL.revokeObjectURL(url);
  });

  const root = () => {
    const element = frame.contentDocument?.getElementById('root');
    if (element === null || element === undefined) {
      throw new Error('servePage: the page has no #root');
    }
    return element;
  };
  return {
    root,
    hydrate: () =>
      new Promise<void>((resolve) => {
        const reactRoot = hydrateRoot(
          root(),
          <Hydrated onHydrated={resolve}>{node}</Hydrated>,
        );
        onTestFinished(() => {
          reactRoot.unmount();
        });
      }),
    reload: async () => {
      const reloaded = load();
      frame.contentWindow?.location.reload();
      await reloaded;
    },
  };
};

const buttonOf = (root: HTMLElement, name: string) => {
  const button = Array.from(root.querySelectorAll('button')).find(
    (candidate) =>
      (candidate.getAttribute('aria-label') ?? candidate.textContent) === name,
  );
  if (button === undefined) {
    throw new Error(`no button named ${name}`);
  }
  return button;
};

const isUnavailable = (button: HTMLButtonElement) =>
  button.disabled || button.getAttribute('aria-disabled') === 'true';

describe('再読み込みしたページを hydrate する前', () => {
  it('Carousel の送りボタンは、測り直した後に再読み込みしてもサーバーが送ったまま', async () => {
    const page = await servePage(
      <Carousel.Root label="Seasons">
        {['Spring', 'Summer', 'Autumn', 'Winter'].map((season) => (
          <Carousel.Slide key={season} label={season}>
            {season}
          </Carousel.Slide>
        ))}
      </Carousel.Root>,
    );
    const sent = page.root().innerHTML;
    await page.hydrate();
    await expect
      .poll(() => isUnavailable(buttonOf(page.root(), 'Next slide')))
      .toBe(false);

    await page.reload();

    expect(page.root().innerHTML).toBe(sent);
  });

  it('Pagination の前へは、ページを送った後に再読み込みしてもサーバーが送ったまま', async () => {
    const page = await servePage(<Pagination totalPages={3} />);
    const sent = page.root().innerHTML;
    await page.hydrate();
    buttonOf(page.root(), 'Next').click();
    await expect
      .poll(() => isUnavailable(buttonOf(page.root(), 'Previous')))
      .toBe(false);

    await page.reload();

    expect(page.root().innerHTML).toBe(sent);
  });

  it('PromptInput の送信は、書いた後に再読み込みしてもサーバーが送ったまま', async () => {
    const page = await servePage(
      <PromptInput.Root>
        <PromptInput.Textarea />
        <PromptInput.Submit />
      </PromptInput.Root>,
    );
    const sent = page.root().innerHTML;
    await page.hydrate();
    const textarea = page.root().querySelector('textarea');
    // userEvent はテストのページを操作し、iframe の中には届かない
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value',
    )?.set;
    setValue?.call(textarea, 'hello');
    textarea?.dispatchEvent(new Event('input', { bubbles: true }));
    await expect
      .poll(() => isUnavailable(buttonOf(page.root(), 'Send')))
      .toBe(false);

    await page.reload();

    expect(page.root().innerHTML).toBe(sent);
  });
});
