import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import type { ToolState } from '../types';
import { ToolInvocation } from './tool-invocation';

const meta = preview.meta({
  title: 'components/ai/tool-invocation',
  component: ToolInvocation,
  args: {
    name: 'search_web',
  },
});

export const Running = meta.story({
  args: {
    state: 'input-available',
    input: { query: 'k8ordo UI とは' },
  },
});

export const Success = meta.story({
  args: {
    state: 'output-available',
    input: { query: 'k8ordo UI とは' },
    output: 'k8o の React UI ライブラリです。',
    defaultOpen: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('出力')).toBeVisible();
  },
});

export const Failed = meta.story({
  args: {
    state: 'output-error',
    input: { query: 'k8ordo UI とは' },
    errorText: 'ネットワークエラー',
    defaultOpen: true,
  },
});

export const Denied = meta.story({
  args: {
    state: 'output-denied',
    input: { query: 'k8ordo UI とは' },
    approval: { id: 'approval-1', approved: false },
    defaultOpen: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('ツールの実行は許可されませんでした。'),
    ).toBeVisible();
  },
});

export const DeniedWithReason = meta.story({
  args: {
    state: 'output-denied',
    input: { query: 'k8ordo UI とは' },
    approval: {
      id: 'approval-1',
      approved: false,
      reason: '外部検索は無効になっています',
    },
    defaultOpen: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('外部検索は無効になっています'),
    ).toBeVisible();
  },
});

export const ApprovalRequested = meta.story({
  args: {
    name: 'delete_file',
    state: 'approval-requested',
    input: { path: 'notes/2026-09.md' },
    approval: { id: 'approval-1' },
    onApprovalResponse: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    // 折りたたんだままでも判断できるよう、問いとボタンはパネルの外に出る
    const decision = canvas.getByRole('group', { name: 'delete_file' });
    await expect(
      canvas.getByText('delete_file').closest('details'),
    ).not.toHaveAttribute('open');
    await expect(decision).toHaveTextContent(
      'このツールの実行を許可しますか？',
    );

    await userEvent.click(canvas.getByRole('button', { name: '許可' }));

    await expect(args.onApprovalResponse).toHaveBeenCalledWith({
      id: 'approval-1',
      approved: true,
    });
  },
});

export const ApprovalDeny = meta.story({
  args: {
    ...ApprovalRequested.input.args,
    onApprovalResponse: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '拒否' }));

    await expect(args.onApprovalResponse).toHaveBeenCalledWith({
      id: 'approval-1',
      approved: false,
    });
  },
});

export const ApprovalWithRequestReason = meta.story({
  args: {
    ...ApprovalRequested.input.args,
    approval: {
      id: 'approval-1',
      requestReason: 'notes/2026-09.md を完全に削除します。',
    },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('notes/2026-09.md を完全に削除します。'),
    ).toBeVisible();
  },
});

let finishAnswering = () => {};

export const ApprovalWhileAnswering = meta.story({
  args: {
    ...ApprovalRequested.input.args,
    // 答えを送り終わるまで返らない。その間に二度答えられないことを見る
    onApprovalResponse: fn(
      () =>
        new Promise<void>((resolve) => {
          finishAnswering = resolve;
        }),
    ),
  },
  play: async ({ canvas, userEvent, args }) => {
    const approve = canvas.getByRole('button', { name: '許可' });
    const deny = canvas.getByRole('button', { name: '拒否' });
    try {
      await userEvent.click(approve);
      await afterRenderingUpdate();

      // 答えている間も、押したボタンはフォーカスを持ったまま
      await expect(approve).toHaveFocus();
      await expect(approve).toHaveAttribute('aria-disabled', 'true');
      await expect(deny).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(deny);
      await expect(args.onApprovalResponse).toHaveBeenCalledOnce();
    } finally {
      // 終わらない非同期の transition は、同じ React の後続の transition を
      // すべて待たせる。途中で落ちても後のストーリーを巻き込まないよう片付ける
      finishAnswering();
    }
  },
});

const AnsweredInPlace = () => {
  const [state, setState] = useState<ToolState>('approval-requested');
  return (
    <ToolInvocation
      approval={{ id: 'approval-1' }}
      input={{ path: 'notes/2026-09.md' }}
      name="delete_file"
      onApprovalResponse={async ({ approved }) => {
        // 描画の更新をここで待つと、その 2 フレームが play の waitFor の
        // 1 秒に入る。CI の Firefox では 2 フレームに 1 秒を超えてかかる
        // ことがあるので、play が描画の更新を待ってから届ける
        await new Promise<void>((resolve) => {
          finishAnswering = resolve;
        });
        setState(approved ? 'output-available' : 'output-denied');
      }}
      output="削除しました"
      state={state}
    />
  );
};

export const FocusAfterAnswer = meta.story({
  render: () => <AnsweredInPlace />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '許可' }));
    // 答えが届くのは描画の更新をまたいだ後。実際の送信もそうなる
    await afterRenderingUpdate();
    finishAnswering();

    // 押したボタンは問いのバーごと消える。フォーカスは body に落とさず、
    // 同じツールの見出しへ移す
    await waitFor(() =>
      expect(
        canvas.queryByRole('group', { name: 'delete_file' }),
      ).not.toBeInTheDocument(),
    );
    await expect(
      canvas.getByText('delete_file').closest('summary'),
    ).toHaveFocus();
  },
});

export const FocusAfterKeyboardAnswer = meta.story({
  render: () => <AnsweredInPlace />,
  play: async ({ canvas, userEvent }) => {
    const heading = canvas.getByText('delete_file').closest('summary');
    await userEvent.tab();
    await expect(heading).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '拒否' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await afterRenderingUpdate();
    finishAnswering();

    await waitFor(() =>
      expect(
        canvas.queryByRole('group', { name: 'delete_file' }),
      ).not.toBeInTheDocument(),
    );
    await expect(heading).toHaveFocus();
  },
});

export const AutomaticApproval = meta.story({
  args: {
    ...ApprovalRequested.input.args,
    approval: { id: 'approval-1', isAutomatic: true },
  },
  play: async ({ canvas }) => {
    // 自動で判断されるので、利用者が答えるボタンは出さない
    await expect(
      canvas.queryByRole('button', { name: '許可' }),
    ).not.toBeInTheDocument();
    await expect(
      canvas.queryByRole('group', { name: 'delete_file' }),
    ).not.toBeInTheDocument();
  },
});

export const ApprovalWithoutHandler = meta.story({
  args: {
    ...ApprovalRequested.input.args,
    onApprovalResponse: undefined,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('このツールの実行を許可しますか？'),
    ).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: '許可' }),
    ).not.toBeInTheDocument();
  },
});

export const Collapsed = meta.story({
  args: {
    state: 'output-available',
    input: { query: 'k8ordo UI とは' },
    output: '結果',
  },
  play: async ({ canvas, userEvent }) => {
    const label = canvas.getByText('search_web');
    await expect(label.closest('details')).not.toHaveAttribute('open');
    await userEvent.click(label);
    await expect(label.closest('details')).toHaveAttribute('open');
  },
});

const ControlledToolInvocation = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <ToolInvocation
        input={{ query: 'k8ordo UI とは' }}
        isOpen={isOpen}
        name="search_web"
        onChange={setIsOpen}
        output="k8o の React UI ライブラリです。"
        state="output-available"
      />
      <p data-testid="state">{isOpen ? '開' : '閉'}</p>
    </>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledToolInvocation />,
  play: async ({ canvas, userEvent }) => {
    const name = canvas.getByText('search_web');
    await expect(name.closest('details')).not.toHaveAttribute('open');

    await userEvent.click(name);
    await waitFor(async () => {
      await expect(canvas.getByTestId('state')).toHaveTextContent('開');
    });
    await expect(name.closest('details')).toHaveAttribute('open');
  },
});
