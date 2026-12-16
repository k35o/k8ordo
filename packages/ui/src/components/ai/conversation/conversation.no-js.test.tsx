import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished } from 'vite-plus/test';
import { page } from 'vitest/browser';

import { Conversation } from '.';
import { Message } from '../message';

import '../../../styles/index.css';

describe('JavaScript が動く前の Conversation', () => {
  it('最新のメッセージが見えた状態で描かれる', async () => {
    const container = document.createElement('div');
    container.style.height = '400px';
    container.innerHTML = renderToString(
      <Conversation.Root>
        <Conversation.Messages>
          {Array.from({ length: 20 }, (_, i) => (
            <Message.Root from="assistant" key={i}>
              <Message.Content>メッセージ {i + 1}</Message.Content>
            </Message.Root>
          ))}
        </Conversation.Messages>
      </Conversation.Root>,
    );
    document.body.append(container);
    onTestFinished(() => {
      container.remove();
    });

    await expect.element(page.getByText('メッセージ 20')).toBeInViewport();
    await expect
      .element(page.getByText('メッセージ 1', { exact: true }))
      .not.toBeInViewport();
  });
});
