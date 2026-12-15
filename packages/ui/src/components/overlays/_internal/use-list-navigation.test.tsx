import { useState } from 'react';
import type { CSSProperties } from 'react';
import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { useListNavigation } from './use-list-navigation';

const List = ({
  writingMode,
}: {
  writingMode: CSSProperties['writingMode'];
}) => {
  const [activeId, setActiveId] = useState<string | null>('first');
  const nav = useListNavigation({ activeId, setActiveId });
  return (
    <div {...nav.getContentProps()} role="menu" style={{ writingMode }}>
      {['first', 'second', 'third'].map((id) => (
        <button
          key={id}
          role="menuitem"
          type="button"
          {...nav.getItemProps(id)}
        >
          {id}
        </button>
      ))}
    </div>
  );
};

const item = (name: string) => page.getByRole('menuitem', { name });

describe('縦書きの一覧の矢印キー', () => {
  it('vertical-rl では、項目の並ぶ左へ ArrowLeft で進み、ArrowRight で戻る', async () => {
    await render(<List writingMode="vertical-rl" />);
    item('first').element().focus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(item('second')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(item('first')).toHaveFocus();
  });

  it('vertical-lr では、項目の並ぶ右へ ArrowRight で進み、ArrowLeft で戻る', async () => {
    await render(<List writingMode="vertical-lr" />);
    item('first').element().focus();

    await userEvent.keyboard('{ArrowRight}');
    await expect.element(item('second')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(item('first')).toHaveFocus();
  });

  it('行の向き（上下）の矢印キーでは、項目を移らない', async () => {
    await render(<List writingMode="vertical-rl" />);
    item('first').element().focus();

    await userEvent.keyboard('{ArrowDown}');
    await expect.element(item('first')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect.element(item('first')).toHaveFocus();
  });
});
