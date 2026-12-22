import { useState } from 'react';
import type { ComponentProps, FC } from 'react';
import { expect, screen, userEvent } from 'storybook/test';

import { inEnglish } from '../../../../.storybook/locales';
import preview from '../../../../.storybook/preview';
import { Response } from './response';

const meta = preview.meta({
  title: 'components/ai/response',
  component: Response,
  parameters: { vrt: { skip: true } },
});

const markdown = [
  '# 見出し',
  '',
  '**太字** と *斜体* のテキスト。',
  '',
  '- 項目1',
  '- 項目2',
].join('\n');

const linkMarkdown = '詳細は [ドキュメント](https://example.com/docs) を参照。';

const codeMarkdown = ['```ts', "const a = 'hello';", '```'].join('\n');

export const Default = meta.story({
  args: { children: markdown },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('見出し')).toBeVisible();
  },
});

export const IncompleteWhileStreaming = meta.story({
  args: {
    children: '生成中のテキスト。**強調はまだ閉じて',
    isStreaming: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('強調はまだ閉じて')).toBeVisible();
  },
});

export const UnclosedMarkersWhenFinished = meta.story({
  args: { children: 'Pythonでは **kwargs と書きます。' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('Pythonでは **kwargs と書きます。'),
    ).toBeVisible();
  },
});

const parsed: string[] = [];
const remarkPlugins: ComponentProps<typeof Response>['remarkPlugins'] = [
  () => (_tree, file) => {
    parsed.push(String(file));
  },
];

const GrowingReply: FC = () => {
  const [reply, setReply] = useState('次の返答が');
  return (
    <>
      <Response remarkPlugins={remarkPlugins}>前の返答です。</Response>
      <Response isStreaming remarkPlugins={remarkPlugins}>
        {reply}
      </Response>
      <button
        onClick={() => {
          setReply((current) => `${current}届いています。`);
        }}
        type="button"
      >
        続きが届く
      </button>
    </>
  );
};

export const ParseOnlyGrowingReply = meta.story({
  render: () => <GrowingReply />,
  play: async ({ canvas }) => {
    parsed.length = 0;
    await userEvent.click(canvas.getByRole('button', { name: '続きが届く' }));
    await canvas.findByText('次の返答が届いています。');

    await expect(parsed).toContain('次の返答が届いています。');
    await expect(parsed).not.toContain('前の返答です。');
  },
});

const FinishingReply: FC = () => {
  const [isStreaming, setIsStreaming] = useState(true);
  return (
    <>
      <Response isStreaming={isStreaming}>読んでいる返答です。</Response>
      <p>{isStreaming ? '返答中' : '返答済み'}</p>
      <button
        onClick={() => {
          setIsStreaming(false);
        }}
        type="button"
      >
        返答が終わる
      </button>
    </>
  );
};

export const KeepSelectionWhenFinished = meta.story({
  render: () => <FinishingReply />,
  play: async ({ canvas }) => {
    const paragraph = canvas.getByText('読んでいる返答です。');
    getSelection()?.selectAllChildren(paragraph);

    // userEvent で押すとボタンにフォーカスが移り、WebKit ではそれで選択が外れる
    canvas.getByRole('button', { name: '返答が終わる' }).click();
    await canvas.findByText('返答済み');

    await expect(paragraph).toBeInTheDocument();
    await expect(getSelection()?.toString()).toBe('読んでいる返答です。');
  },
});

// 既定では linkSafety を切っており、リンクは <button> ではなく本物の <a href> になる
export const Link = meta.story({
  args: { children: linkMarkdown },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'ドキュメント' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', 'https://example.com/docs');
    await expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noreferrer');
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
});

// rehype-harden がスキームを潰すので、linkSafety を切っても javascript: は踏めない
export const UnsafeLinkScheme = meta.story({
  args: { children: '[危険](javascript:alert(1))' },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
    await expect(canvas.getByText(/危険/u)).not.toHaveAttribute('href');
  },
});

export const CodeBlock = meta.story({
  args: { children: codeMarkdown },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'コードをコピー' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'ファイルをダウンロード' }),
    ).toBeVisible();
  },
});

export const CopyDisabledWhileStreaming = meta.story({
  args: { children: codeMarkdown, isStreaming: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'コードをコピー' }),
    ).toBeDisabled();
  },
});

export const Table = meta.story({
  args: {
    children: ['| 名前 | 値 |', '| --- | --- |', '| a | 1 |'].join('\n'),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: '表をコピー' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: '表をダウンロード' }),
    ).toBeVisible();
  },
});

export const EnglishMessages = meta.story({
  args: { children: codeMarkdown },
  beforeEach: inEnglish,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Copy code' }),
    ).toBeVisible();
  },
});

// 優先順位は prop > 辞書
export const TranslationsPropWinsOverMessages = meta.story({
  args: {
    children: codeMarkdown,
    translations: { copyCode: 'まるごと写す' },
  },
  beforeEach: inEnglish,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'まるごと写す' }),
    ).toBeVisible();
    // 渡していないキーは辞書のまま
    await expect(
      canvas.getByRole('button', { name: 'Download file' }),
    ).toBeVisible();
  },
});

export const LinkSafetyEnabled = meta.story({
  args: { children: linkMarkdown, linkSafety: { enabled: true } },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole('link', { name: 'ドキュメント' }),
    ).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'ドキュメント' }));

    // 確認ダイアログは streamdown が document.body へ portal するので、
    // canvas ではなく screen から引く
    await expect(screen.getByText('外部リンクを開きますか？')).toBeVisible();
    await expect(
      screen.getByText('外部サイトに移動しようとしています。'),
    ).toBeVisible();
    await expect(
      screen.getByRole('button', { name: 'リンクを開く' }),
    ).toBeVisible();

    // モーダルは body の overflow を握るので閉じてから終わる
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }));
    await expect(
      screen.queryByText('外部リンクを開きますか？'),
    ).not.toBeInTheDocument();
  },
});
