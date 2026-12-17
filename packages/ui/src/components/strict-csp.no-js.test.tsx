import type { FC, ReactNode } from 'react';
import { useEffect } from 'react';
import { hydrateRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vite-plus/test';

import { Button } from './buttons/button';
import { Code } from './data-display/code';
import { CodeBlock } from './data-display/code-block';
import { Tree } from './data-display/tree';
import { Progress } from './feedback/progress';
import { ColorPicker } from './form/color-picker';
import { Combobox } from './form/combobox';
import { RangeSlider } from './form/range-slider';
import { Slider } from './form/slider';
import { ResizablePanels } from './layout/resizable-panels';
import { Tabs } from './navigation/tabs';
import { ContextMenu } from './overlays/context-menu';
import { Popover } from './overlays/popover';

import '../styles/index.css';

// CodeBlock は server-only を import して、ブラウザでは読めなくしている
vi.mock('server-only', () => ({}));

const NONCE = 'strict-csp-test';

// テストのページの寸法も style 属性では書けない。厳しい CSP のページでだけ
// 効かず、比べる前から食い違う
const LAYOUT = `
body { margin: 0; }
.frame { block-size: 10rem; }
.area { inline-size: 20rem; block-size: 10rem; }
`;

const Hydrated: FC<{ onHydrated?: () => void; children: ReactNode }> = ({
  onHydrated,
  children,
}) => {
  useEffect(() => {
    onHydrated?.();
  }, [onHydrated]);
  return children;
};

type Look = {
  element: string;
  box: number[];
  background: string;
  backgroundImage: string;
  color: string;
};

const lookOf = (root: HTMLElement): Look[] => {
  const view = root.ownerDocument.defaultView;
  if (view === null) {
    throw new Error('lookOf: the page has no window');
  }
  return [root, ...root.querySelectorAll('*')].map((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    const style = view.getComputedStyle(element);
    return {
      element: `${element.tagName.toLowerCase()}.${element.getAttribute('class') ?? ''}`,
      box: [x, y, width, height].map((value) => Math.round(value)),
      background: style.backgroundColor,
      backgroundImage: style.backgroundImage,
      color: style.color,
    };
  });
};

// 2 枚を並べて開くと、フォーカスを取り合って開いた一覧が閉じる。1 枚ずつ開いて読む
const lookAfterHydrating = async (
  node: ReactNode,
  { csp, act }: { csp: boolean; act?: (root: HTMLElement) => Promise<void> },
) => {
  const styles = Array.from(
    document.querySelectorAll('style'),
    (style) => `<style nonce="${NONCE}">${style.textContent}</style>`,
  ).join('');
  const policy = csp
    ? `<meta http-equiv="Content-Security-Policy" content="style-src 'nonce-${NONCE}'">`
    : '';
  const html = `<!doctype html><html><head><meta charset="utf-8">${policy}${styles}<style nonce="${NONCE}">${LAYOUT}</style></head><body><div id="root">${renderToString(<Hydrated>{node}</Hydrated>)}</div></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const frame = document.createElement('iframe');
  frame.style.inlineSize = '640px';
  frame.style.blockSize = '480px';
  const loaded = new Promise((resolve) => {
    frame.addEventListener('load', resolve, { once: true });
  });
  frame.src = url;
  document.body.append(frame);
  await loaded;
  const root = frame.contentDocument?.getElementById('root');
  if (root === null || root === undefined) {
    throw new Error('lookAfterHydrating: the page has no #root');
  }
  let reactRoot: Root | undefined;
  await new Promise<void>((resolve) => {
    reactRoot = hydrateRoot(
      root,
      <Hydrated onHydrated={resolve}>{node}</Hydrated>,
    );
  });
  await act?.(root);
  const look = lookOf(root);
  reactRoot?.unmount();
  frame.remove();
  URL.revokeObjectURL(url);
  return look;
};

const looksUnderEachPolicy = async (
  node: ReactNode,
  act?: (root: HTMLElement) => Promise<void>,
) => ({
  strict: await lookAfterHydrating(node, { csp: true, act }),
  open: await lookAfterHydrating(node, { csp: false, act }),
});

const popoverOpenIn = async (root: HTMLElement) => {
  await expect.poll(() => root.querySelector(':popover-open')).not.toBeNull();
};

describe('厳しい CSP（style-src に nonce だけ）のページで hydrate した部品は、CSP の無いページと同じに見える', () => {
  it('Progress の塗り', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Progress label="進み具合" value={40} />,
    );
    expect(strict).toStrictEqual(open);
  });

  it('Slider の塗り', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Slider aria-label="音量" defaultValue={30} />,
    );
    expect(strict).toStrictEqual(open);
  });

  it('RangeSlider の塗りとつまみの押せる範囲', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <RangeSlider aria-label="価格" defaultValue={[20, 70]} />,
    );
    expect(strict).toStrictEqual(open);
  });

  it('ColorPicker の見本と溝', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <ColorPicker
        aria-label="色"
        defaultValue="#0d9488"
        swatches={[
          { value: '#0d9488', label: 'Teal' },
          { value: '#f97316', label: 'Orange' },
        ]}
      />,
    );
    expect(strict).toStrictEqual(open);
  });

  it('Tree の字下げ', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Tree
        defaultExpandedIds={['src', 'components']}
        items={[
          {
            id: 'src',
            label: 'src',
            children: [
              {
                id: 'components',
                label: 'components',
                children: [{ id: 'button', label: 'button.tsx' }],
              },
            ],
          },
        ]}
        label="ファイル"
      />,
    );
    expect(strict).toStrictEqual(open);
  });

  it('Code の色の見本', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Code previewColors>color: #f97316; background: oklch(70% 0.1 200)</Code>,
    );
    expect(strict).toStrictEqual(open);
  });

  it('CodeBlock のトークンの色と注記の字下げ', async () => {
    const codeBlock = await CodeBlock({
      code: 'const a = 1;\n  call(a);',
      lang: 'ts',
      callouts: { 2: '字下げに揃う' },
    });
    const { strict, open } = await looksUnderEachPolicy(codeBlock);
    expect(strict).toStrictEqual(open);
  });

  it('Tabs の選択の印', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Tabs.Root defaultSelectedId="b">
        <Tabs.List label="タブ">
          <Tabs.Tab id="a">一つ目</Tabs.Tab>
          <Tabs.Tab id="b">二つ目</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="a">一つ目のパネル</Tabs.Panel>
        <Tabs.Panel id="b">二つ目のパネル</Tabs.Panel>
      </Tabs.Root>,
    );
    expect(strict).toStrictEqual(open);
  });

  it('ResizablePanels の 1 枚目の大きさ', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <div className="frame">
        <ResizablePanels.Root defaultValue={30}>
          <ResizablePanels.Panel>一枚目</ResizablePanels.Panel>
          <ResizablePanels.Handle aria-label="パネルの大きさ" />
          <ResizablePanels.Panel>二枚目</ResizablePanels.Panel>
        </ResizablePanels.Root>
      </div>,
    );
    expect(strict).toStrictEqual(open);
  });

  it('開いた Combobox の一覧の位置と幅', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Combobox
        aria-label="都道府県"
        options={[
          { value: 'tokyo', label: '東京都' },
          { value: 'osaka', label: '大阪府' },
        ]}
      />,
      async (root) => {
        const toggle = root.querySelector<HTMLButtonElement>(
          'button[aria-expanded]',
        );
        toggle?.click();
        await expect
          .poll(() => toggle?.getAttribute('aria-expanded'))
          .toBe('true');
      },
    );
    expect(strict).toStrictEqual(open);
  });

  it('開いた Popover の位置', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <Popover.Root placement="bottom-start">
        <Popover.Trigger
          renderItem={(props) => <Button {...props}>共有</Button>}
        />
        <Popover.Content label="共有の設定">
          <a href="/share">リンクをコピーする</a>
        </Popover.Content>
      </Popover.Root>,
      async (root) => {
        root.querySelector('button')?.click();
        await popoverOpenIn(root);
      },
    );
    expect(strict).toStrictEqual(open);
  });

  it('右クリックで開いた ContextMenu の位置', async () => {
    const { strict, open } = await looksUnderEachPolicy(
      <ContextMenu.Root>
        <ContextMenu.Trigger
          renderItem={(props) => (
            <div {...props} className="area">
              ここで右クリック
            </div>
          )}
        />
        <ContextMenu.Content>
          <ContextMenu.Item label="コピー" onAction={() => {}} />
        </ContextMenu.Content>
      </ContextMenu.Root>,
      async (root) => {
        root.querySelector('.area')?.dispatchEvent(
          new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            clientX: 120,
            clientY: 80,
          }),
        );
        await popoverOpenIn(root);
      },
    );
    expect(strict).toStrictEqual(open);
  });
});
