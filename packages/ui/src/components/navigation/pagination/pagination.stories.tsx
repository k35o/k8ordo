import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { Pagination } from './pagination';

const meta = preview.meta({
  title: 'components/navigation/pagination',
  component: Pagination,
});

const DefaultRender = () => {
  const [page, setPage] = useState(1);
  return <Pagination changeAction={setPage} totalPages={10} value={page} />;
};

const MiddleRender = () => {
  const [page, setPage] = useState(5);
  return <Pagination changeAction={setPage} totalPages={10} value={page} />;
};

const LastRender = () => {
  const [page, setPage] = useState(10);
  return <Pagination changeAction={setPage} totalPages={10} value={page} />;
};

export const Default = meta.story({
  render: () => <DefaultRender />,
  play: async ({ canvas, userEvent }) => {
    const counter = canvas.getByRole('paragraph');
    await expect(counter).toHaveTextContent('1/10');
    await expect(counter).not.toHaveAttribute('aria-current');
    await userEvent.click(canvas.getByRole('button', { name: '次へ' }));
    await expect(counter).toHaveTextContent('2/10');
  },
});

export const Middle = meta.story({
  render: () => <MiddleRender />,
});

export const Last = meta.story({
  render: () => <LastRender />,
});

export const Disabled = meta.story({
  render: () => <Pagination defaultValue={3} disabled totalPages={10} />,
});

// 制御の形で changeAction が value を変えなければ、動いた先から元のページへ戻る
export const ChangeAction = meta.story({
  args: {
    value: 5,
    totalPages: 10,
    changeAction: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const counter = canvas.getByRole('paragraph');
    await userEvent.click(canvas.getByRole('button', { name: '次へ' }));
    await expect(args.changeAction).toHaveBeenCalledWith(6);
    await waitFor(async () => {
      await expect(counter).toHaveTextContent('5/10');
    });
    await userEvent.click(canvas.getByRole('button', { name: '前へ' }));
    await expect(args.changeAction).toHaveBeenLastCalledWith(4);
  },
});

/**
 * `changeAction` が返した Promise を待つ間、動いた先のページを見せ、押した
 * ボタンはスピナーを出して押されても何もせず、もう一方は無効になる。
 */
export const ChangeActionPending = meta.story({
  args: {
    defaultValue: 3,
    totalPages: 10,
    changeAction: fn(changeUntilFinished),
  },
  play: async ({ args, canvas, userEvent }) => {
    const counter = canvas.getByRole('paragraph');
    const navigation = canvas.getByRole('navigation');
    const next = canvas.getByRole('button', { name: '次へ' });

    try {
      await userEvent.click(next);
      await waitFor(async () => {
        await expect(navigation).toHaveAttribute('aria-busy', 'true');
      });
      await expect(counter).toHaveTextContent('4/10');
      await expect(canvas.getByRole('button', { name: '前へ' })).toBeDisabled();
      await expect(next).toHaveFocus();

      await userEvent.click(next);
      await expect(counter).toHaveTextContent('4/10');
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith(4);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(navigation).not.toHaveAttribute('aria-busy');
    });
    await expect(counter).toHaveTextContent('4/10');
    await expect(
      canvas.getByRole('button', { name: '前へ' }),
    ).not.toBeDisabled();
  },
});

export const KeepsFocusOnTheLastPage = meta.story({
  args: {
    defaultValue: 9,
    totalPages: 10,
  },
  play: async ({ canvas, userEvent }) => {
    const counter = canvas.getByRole('paragraph');
    const next = canvas.getByRole('button', { name: '次へ' });
    next.focus();

    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(next).toHaveAttribute('aria-disabled', 'true');
    });
    await afterRenderingUpdate();
    await expect(next).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await expect(counter).toHaveTextContent('10/10');
  },
});

// value を渡さなければ自分でページを持ち、動いた先を changeAction に渡す
export const Uncontrolled = meta.story({
  args: {
    defaultValue: 3,
    totalPages: 10,
    changeAction: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const counter = canvas.getByRole('paragraph');
    await expect(counter).toHaveTextContent('3/10');
    await userEvent.click(canvas.getByRole('button', { name: '次へ' }));
    await expect(counter).toHaveTextContent('4/10');
    await expect(args.changeAction).toHaveBeenCalledWith(4);
  },
});

export const Labelled = meta.story({
  args: {
    label: '検索結果のページ',
    totalPages: 3,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('navigation', { name: '検索結果のページ' }),
    ).toBeInTheDocument();
  },
});
