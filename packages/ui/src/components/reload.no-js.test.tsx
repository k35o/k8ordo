import type { FC, ReactNode } from 'react';
import { useEffect } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished } from 'vite-plus/test';

import { PromptInput } from './ai/prompt-input';
import { Carousel } from './data-display/carousel';
import { ColorPicker } from './form/color-picker';
import { RangeSlider } from './form/range-slider';
import { Slider } from './form/slider';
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

const fieldsOf = (root: HTMLElement, selectors: string) =>
  Array.from(
    root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(selectors),
  );

const fieldOf = (root: HTMLElement, selectors: string, index = 0) => {
  const field = fieldsOf(root, selectors)[index];
  if (field === undefined) {
    throw new Error(`no field ${String(index)} matches ${selectors}`);
  }
  return field;
};

// userEvent はテストのページを操作し、iframe の中には届かない。hydrate した後は
// React が値の代入を覚えて onChange を出さないので、プロトタイプの setter で書く
const enter = (
  field: HTMLInputElement | HTMLTextAreaElement,
  value: string,
) => {
  const prototype =
    field.tagName === 'TEXTAREA'
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(field, value);
  field.dispatchEvent(new Event('input', { bubbles: true }));
};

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
    enter(fieldOf(page.root(), 'textarea'), 'hello');
    await expect
      .poll(() => isUnavailable(buttonOf(page.root(), 'Send')))
      .toBe(false);

    await page.reload();

    expect(page.root().innerHTML).toBe(sent);
  });

  it('ColorPicker の見本とつまみは、色を変えた後に再読み込みしても送る値の色のまま', async () => {
    const page = await servePage(
      <ColorPicker aria-label="Color" defaultValue="#ff0000" />,
    );
    await page.hydrate();
    enter(fieldOf(page.root(), 'input[type="range"]'), '120');
    await expect
      .poll(() => fieldOf(page.root(), 'input[type="text"]').value)
      .toBe('#00ff00');

    await page.reload();

    expect(
      fieldsOf(page.root(), 'input').map((field) => [field.type, field.value]),
    ).toStrictEqual([
      ['color', '#ff0000'],
      ['text', '#ff0000'],
      ['range', '0'],
      ['range', '100'],
      ['range', '50'],
    ]);
  });
});

// ほかのエンジンは再読み込みで値を戻さないので、再読み込みのテストは決まった値
// ではなく、見えている値と部品が使う値が揃っていることを確かめる
describe('hydrate の前に欄の値が変わったページ', () => {
  const prompt = (sent: string[]) => (
    <PromptInput.Root
      onSubmit={(message) => {
        sent.push(message);
      }}
    >
      <PromptInput.Textarea />
      <PromptInput.Submit />
    </PromptInput.Root>
  );

  it('PromptInput は、再読み込みで戻った文字を見えているとおりに送る', async () => {
    const sent: string[] = [];
    const page = await servePage(prompt(sent));
    await page.hydrate();
    enter(fieldOf(page.root(), 'textarea'), 'hello');
    await page.reload();
    await page.hydrate();
    const shown = fieldOf(page.root(), 'textarea').value;

    buttonOf(page.root(), 'Send').click();

    expect(sent.join('')).toBe(shown);
  });

  it('PromptInput は、hydrate の前に書かれた文字を送る', async () => {
    const sent: string[] = [];
    const page = await servePage(prompt(sent));
    enter(fieldOf(page.root(), 'textarea'), 'hello');
    await page.hydrate();

    buttonOf(page.root(), 'Send').click();

    expect(sent).toStrictEqual(['hello']);
  });

  it('Slider の aria-valuenow は、再読み込みで戻ったつまみの値を指す', async () => {
    const page = await servePage(
      <Slider aria-label="Volume" defaultValue={20} />,
    );
    await page.hydrate();
    enter(fieldOf(page.root(), 'input'), '70');
    await page.reload();
    await page.hydrate();

    const thumb = fieldOf(page.root(), 'input');

    expect(thumb.getAttribute('aria-valuenow')).toBe(thumb.value);
  });

  it('Slider の aria-valuenow は、hydrate の前に動かしたつまみの値を指す', async () => {
    const page = await servePage(
      <Slider aria-label="Volume" defaultValue={20} />,
    );
    enter(fieldOf(page.root(), 'input'), '70');

    await page.hydrate();

    expect(fieldOf(page.root(), 'input').getAttribute('aria-valuenow')).toBe(
      '70',
    );
  });

  it('RangeSlider の終わりのつまみは、再読み込みで戻った始まりのつまみまで動ける', async () => {
    const page = await servePage(
      <RangeSlider aria-label="Price" defaultValue={[20, 80]} />,
    );
    await page.hydrate();
    enter(fieldOf(page.root(), 'input'), '40');
    await page.reload();
    await page.hydrate();

    const start = fieldOf(page.root(), 'input', 0);
    const end = fieldOf(page.root(), 'input', 1);

    expect(end.getAttribute('aria-valuemin')).toBe(start.value);
  });

  it('RangeSlider の終わりのつまみは、hydrate の前に動かした始まりのつまみまで動ける', async () => {
    const page = await servePage(
      <RangeSlider aria-label="Price" defaultValue={[20, 80]} />,
    );
    enter(fieldOf(page.root(), 'input'), '40');

    await page.hydrate();

    expect(fieldOf(page.root(), 'input', 1).getAttribute('aria-valuemin')).toBe(
      '40',
    );
  });
});
