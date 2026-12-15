import { useState } from 'react';
import type { FC } from 'react';
import { expect, waitFor } from 'storybook/test';

import { Conversation } from '.';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { Message } from '../message';

import styles from './conversation.stories.module.css';

const meta = preview.meta({
  title: 'components/ai/conversation',
  component: Conversation.Root,
});

const items = Array.from({ length: 20 }, (_, i) => i);

export const Default = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Conversation.Root>
        <Conversation.Messages>
          <Message.Root from="assistant">
            <Message.Content>
              こんにちは。何かお手伝いできますか？
            </Message.Content>
          </Message.Root>
          <Message.Root from="user">
            <Message.Content>
              チャット UI の設計を手伝ってほしい。
            </Message.Content>
          </Message.Root>
        </Conversation.Messages>
        <Conversation.ScrollButton />
      </Conversation.Root>
    </div>
  ),
});

// マウントした時点で、最新（最下部）のメッセージが見えている。
export const StickToBottom = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => (
    <div className={styles.frame}>
      <Conversation.Root>
        <Conversation.Messages>
          {items.map((i) => (
            <Message.Root from={i % 2 === 0 ? 'assistant' : 'user'} key={i}>
              <Message.Content>メッセージ {i + 1}</Message.Content>
            </Message.Root>
          ))}
        </Conversation.Messages>
        <Conversation.ScrollButton />
      </Conversation.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    await expect(log.scrollHeight).toBeGreaterThan(log.clientHeight);
    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
    });
    expect(
      canvas.queryByRole('button', { name: '最新のメッセージへ移動' }),
    ).toBeNull();
  },
});

const isAtBottom = (log: HTMLElement): boolean => {
  const content = log.firstElementChild;
  if (content === null) {
    throw new Error('log の中身が無い');
  }
  return (
    Math.abs(
      content.getBoundingClientRect().bottom -
        log.getBoundingClientRect().bottom,
    ) < 1
  );
};

const Growing: FC<{ initial: number }> = ({ initial }) => {
  const [count, setCount] = useState(initial);
  return (
    <div className={styles.growing}>
      <button
        onClick={() => {
          setCount((current) => current + 1);
        }}
        type="button"
      >
        追加する
      </button>
      <div className={styles.frame}>
        <Conversation.Root>
          <Conversation.Messages>
            {Array.from({ length: count }, (_, i) => (
              <Message.Root from={i % 2 === 0 ? 'assistant' : 'user'} key={i}>
                <Message.Content>メッセージ {i + 1}</Message.Content>
              </Message.Root>
            ))}
          </Conversation.Messages>
          <Conversation.ScrollButton />
        </Conversation.Root>
      </div>
    </div>
  );
};

// 最下部から離れると ScrollButton が出て、押すと最下部へ戻って消える。
export const ScrollButtonWhenScrolledUp = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <Growing initial={items.length} />,
  play: async ({ canvas, userEvent }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
    });

    canvas.getByText('メッセージ 1').scrollIntoView({ block: 'start' });
    const button = await canvas.findByRole('button', {
      name: '最新のメッセージへ移動',
    });

    await userEvent.click(button);
    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
      expect(
        canvas.queryByRole('button', { name: '最新のメッセージへ移動' }),
      ).toBeNull();
    });
  },
});

// 最下部にいる間は、メッセージが増えても最下部に追従する。
export const FollowNewMessagesAtBottom = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <Growing initial={items.length} />,
  play: async ({ canvas, userEvent }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
    });

    await userEvent.click(canvas.getByRole('button', { name: '追加する' }));
    await canvas.findByText(`メッセージ ${String(items.length + 1)}`);
    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
    });
  },
});

// 収まっていた会話が初めてあふれたときも、最下部に追従する。
export const FollowWhenFirstOverflowing = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <Growing initial={1} />,
  play: async ({ canvas, userEvent }) => {
    const log = canvas.getByRole('log');
    const add = canvas.getByRole('button', { name: '追加する' });
    let count = 1;
    while (log.scrollHeight <= log.clientHeight) {
      await userEvent.click(add);
      count += 1;
      await canvas.findByText(`メッセージ ${String(count)}`);
    }

    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
    });
  },
});

// 読み返している最中は、メッセージが増えても位置を奪わない。
export const KeepPositionWhenScrolledUp = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <Growing initial={items.length} />,
  play: async ({ canvas, userEvent }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => {
      expect(isAtBottom(log)).toBe(true);
    });

    const first = canvas.getByText('メッセージ 1');
    first.scrollIntoView({ block: 'start' });
    await canvas.findByRole('button', { name: '最新のメッセージへ移動' });
    const { top } = first.getBoundingClientRect();

    await userEvent.click(canvas.getByRole('button', { name: '追加する' }));
    await canvas.findByText(`メッセージ ${String(items.length + 1)}`);
    await afterRenderingUpdate();
    await expect(first.getBoundingClientRect().top).toBe(top);
  },
});
