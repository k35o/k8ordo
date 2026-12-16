import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Reasoning } from './reasoning';

const meta = preview.meta({
  title: 'components/ai/reasoning',
  component: Reasoning,
  args: {
    children:
      'ユーザーは会話の器から作りたい。まず MessageList と入力欄を用意し、Markdown は後段で扱う。',
  },
});

export const Collapsed = meta.story({
  play: async ({ canvas, userEvent }) => {
    const label = canvas.getByText('思考の過程');
    await expect(label.closest('details')).not.toHaveAttribute('open');
    await userEvent.click(label);
    await expect(label.closest('details')).toHaveAttribute('open');
  },
});

export const Open = meta.story({
  args: { defaultOpen: true },
});

export const Streaming = meta.story({
  args: { isStreaming: true, defaultOpen: true },
});

const ControlledReasoning = () => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <>
      <Reasoning isOpen={isOpen} onChange={setIsOpen}>
        まず MessageList と入力欄を用意する。
      </Reasoning>
      <p data-testid="state">{isOpen ? '開' : '閉'}</p>
    </>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledReasoning />,
  play: async ({ canvas, userEvent }) => {
    const label = canvas.getByText('思考の過程');
    await expect(label.closest('details')).toHaveAttribute('open');

    await userEvent.click(label);
    await waitFor(async () => {
      await expect(canvas.getByTestId('state')).toHaveTextContent('閉');
    });
    await expect(label.closest('details')).not.toHaveAttribute('open');
  },
});
