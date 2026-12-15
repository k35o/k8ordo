import {
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
} from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Tooltip } from '.';

import '../../../styles/index.css';

const Hint = ({ label, hint }: { label: string; hint: string }) => (
  <Tooltip.Root>
    <Tooltip.Trigger
      renderItem={(props) => (
        <button type="button" {...props}>
          {label}
        </button>
      )}
    />
    <Tooltip.Content>{hint}</Tooltip.Content>
  </Tooltip.Root>
);

const ToolRow = () => (
  <>
    <p>余白</p>
    <div style={{ display: 'flex', gap: '2rem' }}>
      <Hint hint="太字にする" label="太字" />
      <Hint hint="斜体にする" label="斜体" />
    </div>
  </>
);

const popoverOf = (trigger: Element): HTMLElement => {
  const contentId = trigger.getAttribute('aria-describedby') ?? '';
  const popover = document
    .querySelector(`#${CSS.escape(contentId)}`)
    ?.closest<HTMLElement>('[popover]');
  if (popover === null || popover === undefined) {
    throw new TypeError('起動ボタンが Tooltip の中身を指していません');
  }
  return popover;
};

const millisecondsUntilOpen = (trigger: Element): Promise<number> => {
  const startedAt = performance.now();
  const listening = new AbortController();
  onTestFinished(() => {
    listening.abort();
  });
  return new Promise((resolve) => {
    popoverOf(trigger).addEventListener(
      'beforetoggle',
      (event) => {
        if (event.newState === 'open') {
          resolve(performance.now() - startedAt);
        }
      },
      { signal: listening.signal },
    );
  });
};

const isOpen = (trigger: Element) =>
  popoverOf(trigger).matches(':popover-open');

const coolDown = async () => {
  await new Promise((resolve) => {
    setTimeout(resolve, 400);
  });
};

// 本物のポインタは前の試験の位置に残り、Tooltip の出た跡はページの中で共有される。
// どの試験も、ポインタを余白に置き、前の試験の Tooltip が冷めてから始める
describe('Tooltip が開くまでの待ち', () => {
  beforeEach(async () => {
    await render(<ToolRow />);
    await userEvent.hover(page.getByText('余白'));
    await coolDown();
  });

  it('ポインタを載せると、500ms 待ってから開く', async () => {
    const bold = page.getByRole('button', { name: '太字' }).element();
    const opening = millisecondsUntilOpen(bold);

    await userEvent.hover(bold);

    // 時刻は丸めて返るので、待った時間が数 ms 短く測れることがある
    await expect(opening).resolves.toBeGreaterThanOrEqual(490);
  });

  it('フォーカスを示すときは、待たずに開く', () => {
    const bold = page.getByRole('button', { name: '太字' }).element();

    (bold as HTMLElement).focus();

    expect(bold.matches(':focus-visible')).toBe(true);
    expect(isOpen(bold)).toBe(true);
  });

  it('ほかの Tooltip が出ている間に移ると、待たずに開く', async () => {
    const bold = page.getByRole('button', { name: '太字' }).element();
    const italic = page.getByRole('button', { name: '斜体' }).element();
    await userEvent.hover(bold);
    await expect.poll(() => isOpen(bold), { timeout: 3000 }).toBe(true);

    await userEvent.hover(italic);

    expect(isOpen(italic)).toBe(true);
  });

  it('最後の Tooltip が閉じて 300ms を過ぎると、また待ってから開く', async () => {
    const bold = page.getByRole('button', { name: '太字' }).element();
    const italic = page.getByRole('button', { name: '斜体' }).element();
    await userEvent.hover(bold);
    await expect.poll(() => isOpen(bold), { timeout: 3000 }).toBe(true);
    await userEvent.hover(page.getByText('余白'));
    await expect.poll(() => isOpen(bold)).toBe(false);
    await coolDown();
    const opening = millisecondsUntilOpen(italic);

    await userEvent.hover(italic);

    await expect(opening).resolves.toBeGreaterThanOrEqual(490);
  });
});
