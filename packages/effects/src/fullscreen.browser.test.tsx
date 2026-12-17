/* oxlint-disable k8ordo/no-limited-availability --
   テストを流すデスクトップのエンジンには Fullscreen API がある */

import { renderToString } from 'react-dom/server';
import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vite-plus/test';
import { render, renderHook } from 'vitest-browser-react';

import { useFullscreen } from './fullscreen';

const Toggle = () => {
  const [fullscreen, setFullscreen] = useFullscreen();
  return (
    <button
      onClick={() => {
        void setFullscreen(!fullscreen);
      }}
      type="button"
    >
      {fullscreen ? 'fullscreen' : 'windowed'}
    </button>
  );
};

afterEach(async () => {
  if (document.fullscreenElement !== null) await document.exitFullscreen();
});

describe('useFullscreen', () => {
  it('puts the whole page fullscreen from a click, and leaves it from the next', async () => {
    const screen = await render(<Toggle />);
    const button = screen.getByRole('button');

    await button.click();
    await expect.element(button).toHaveTextContent('fullscreen');
    expect(document.fullscreenElement).toBe(document.documentElement);

    await button.click();
    await expect.element(button).toHaveTextContent('windowed');
    expect(document.fullscreenElement).toBeNull();
  });

  it('rejects with the browser’s error when it refuses', async () => {
    // 拒まれるのはクリックの外だが、前のテストのクリックの活性化が数秒残るので、拒否を直に作る
    const refusal = new TypeError('Permissions check failed');
    const spy = vi
      .spyOn(document.documentElement, 'requestFullscreen')
      .mockRejectedValue(refusal);
    onTestFinished(() => {
      spy.mockRestore();
    });
    const { result } = await renderHook(() => useFullscreen());
    const [, setFullscreen] = result.current;

    await expect(setFullscreen(true)).rejects.toBe(refusal);
    expect(result.current[0]).toBe(false);
  });

  it('leaving while nothing is fullscreen does nothing', async () => {
    const { result } = await renderHook(() => useFullscreen());
    const [, setFullscreen] = result.current;

    await expect(setFullscreen(false)).resolves.toBeUndefined();
  });

  it('is false on the server', () => {
    expect(renderToString(<Toggle />)).toBe(
      '<button type="button">windowed</button>',
    );
  });
});
