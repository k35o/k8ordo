import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, onTestFinished } from 'vite-plus/test';
import { page, userEvent } from 'vitest/browser';

import { ToolInvocation } from '.';
import { Reasoning } from '../reasoning';

import '../../../styles/index.css';

const drawWithoutScript = (node: ReactNode) => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(node);
  document.body.append(container);
  onTestFinished(() => {
    container.remove();
  });
};

describe('JavaScript が動く前の折りたたみ', () => {
  it('Reasoning は見出しを押すと思考の過程を開き、もう一度押すと閉じる', async () => {
    drawWithoutScript(<Reasoning>入力欄から作る。</Reasoning>);
    const text = page.getByText('入力欄から作る。');

    await expect.element(text).not.toBeVisible();
    await userEvent.click(page.getByText('思考の過程'));
    await expect.element(text).toBeVisible();
    await userEvent.click(page.getByText('思考の過程'));
    await expect.element(text).not.toBeVisible();
  });

  it('ToolInvocation は見出しを押すと入出力を開く', async () => {
    drawWithoutScript(
      <ToolInvocation
        input={{ query: 'k8ordo' }}
        name="search_web"
        output="3 件見つかりました"
        state="output-available"
      />,
    );
    const output = page.getByText('3 件見つかりました');

    await expect.element(output).not.toBeVisible();
    await userEvent.click(page.getByText('search_web'));
    await expect.element(output).toBeVisible();
  });

  it('ToolInvocation の承認の問いは、閉じたままでも見える', async () => {
    drawWithoutScript(
      <ToolInvocation
        approval={{ id: 'approval-1' }}
        input={{ path: 'notes/2026-09.md' }}
        name="delete_file"
        state="approval-requested"
      />,
    );

    await expect
      .element(page.getByRole('group', { name: 'delete_file' }))
      .toBeVisible();
    await expect
      .element(page.getByText(/notes\/2026-09\.md/u))
      .not.toBeVisible();
  });
});
