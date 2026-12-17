import { useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';

import { PromptInput } from '.';
import { asFolders } from '../../../../.storybook/as-folders';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { targetSize } from '../../../../.storybook/target-size';

const meta = preview.meta({
  title: 'components/ai/prompt-input',
  component: PromptInput.Root,
  args: {
    status: 'ready',
    onSubmit: fn(),
    onStop: fn(),
    children: (
      <>
        <PromptInput.Textarea placeholder="メッセージを入力" />
        <PromptInput.Submit />
      </>
    ),
  },
});

export const Default = meta.story();

export const EnterToSend = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const textarea = canvas.getByRole('textbox');
    await userEvent.type(textarea, 'こんにちは');
    await userEvent.keyboard('{Enter}');

    await expect(args.onSubmit).toHaveBeenCalledWith(
      'こんにちは',
      expect.any(FileList),
    );
    await expect(textarea).toHaveValue('');
  },
});

const submitControlled = fn();

const ControlledPromptInput = () => {
  const [value, setValue] = useState('下書き');
  return (
    <>
      <PromptInput.Root
        onChange={setValue}
        onSubmit={(message, files) => {
          submitControlled(message, files);
          setValue('');
        }}
        value={value}
      >
        <PromptInput.Textarea placeholder="メッセージを入力" />
        <PromptInput.Submit />
      </PromptInput.Root>
      <p data-testid="value">{value}</p>
    </>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledPromptInput />,
  play: async ({ canvas, userEvent }) => {
    submitControlled.mockClear();
    const textarea = canvas.getByRole('textbox');
    await expect(textarea).toHaveValue('下書き');

    await userEvent.type(textarea, 'の続き');
    await expect(canvas.getByTestId('value')).toHaveTextContent('下書きの続き');

    await userEvent.keyboard('{Enter}');
    await expect(submitControlled).toHaveBeenCalledWith(
      '下書きの続き',
      expect.any(FileList),
    );
    await waitFor(async () => {
      await expect(textarea).toHaveValue('');
    });
  },
});

export const ShiftEnterInsertsNewline = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const textarea = canvas.getByRole('textbox');
    await userEvent.type(textarea, '1行目');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    await userEvent.type(textarea, '2行目');

    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect(textarea).toHaveValue('1行目\n2行目');
  },
});

export const ImeCompositionDoesNotSubmit = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const textarea = canvas.getByRole<HTMLTextAreaElement>('textbox');
    await userEvent.click(textarea);
    await userEvent.type(textarea, 'にほんご');

    // IME変換中の確定Enter（isComposing = true）は送信しない。
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await fireEvent.keyDown(textarea, { key: 'Enter', keyCode: 229 });

    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect(textarea).toHaveValue('にほんご');
  },
});

export const EmptyDoesNotSubmit = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const textarea = canvas.getByRole('textbox');
    await userEvent.click(textarea);
    await userEvent.keyboard('{Enter}');

    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

export const SendKeepsFocus = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const textarea = canvas.getByRole('textbox');
    const send = canvas.getByRole('button', { name: '送信' });
    await userEvent.type(textarea, 'こんにちは');
    send.focus();

    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(textarea).toHaveValue('');
    });
    await afterRenderingUpdate();
    await expect(send).toHaveFocus();
    await expect(send).toHaveAttribute('aria-disabled', 'true');

    await userEvent.keyboard('{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
});

export const Streaming = meta.story({
  args: { status: 'streaming' },
  play: async ({ canvas, userEvent, args }) => {
    const stopButton = canvas.getByRole('button', { name: '停止' });
    await userEvent.click(stopButton);

    await expect(args.onStop).toHaveBeenCalled();
  },
});

export const StreamingEnterDoesNotSubmit = meta.story({
  args: { status: 'streaming' },
  play: async ({ canvas, userEvent, args }) => {
    const textarea = canvas.getByRole('textbox');
    await userEvent.type(textarea, '次の質問');
    await userEvent.keyboard('{Enter}');

    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

const onSubmitWithFiles = fn<(message: string, files: FileList) => void>();

const pdf = new File(['%PDF-1.7'], 'spec.pdf', { type: 'application/pdf' });
const png = new File(['png'], 'screenshot.png', { type: 'image/png' });
const note = new File(['memo'], 'note.txt', { type: 'text/plain' });

const fileInputOf = (canvasElement: HTMLElement): HTMLInputElement => {
  const input =
    canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
  if (input === null) {
    throw new Error('PromptInput.Attach did not render its file input');
  }
  return input;
};

const transferOf = (files: File[]): DataTransfer => {
  const transfer = new DataTransfer();
  for (const file of files) {
    transfer.items.add(file);
  }
  return transfer;
};

// Firefox は初期化辞書の clipboardData を捨て、空の DataTransfer を持たせる。
// 合成の貼り付けに中身を載せるため、インスタンスに直接置く
const pasteOf = (clipboardData: DataTransfer): ClipboardEvent => {
  const paste = new ClipboardEvent('paste', {
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(paste, 'clipboardData', { value: clipboardData });
  return paste;
};

const submittedFileNames = () =>
  Array.from(onSubmitWithFiles.mock.lastCall?.[1] ?? [], (file) => file.name);

const withAttachments = (args: ComponentProps<typeof PromptInput.Root>) => (
  <PromptInput.Root {...args}>
    <PromptInput.Attachments />
    <PromptInput.Attach />
    <PromptInput.Textarea placeholder="メッセージを入力" />
    <PromptInput.Submit />
  </PromptInput.Root>
);

export const WithoutAcceptTakesNoFiles = meta.story({
  render: withAttachments,
  play: async ({ canvas, canvasElement }) => {
    // accept を渡さない入力欄は文字だけを受け取る
    await expect(
      canvas.queryByRole('button', { name: 'ファイルを添付' }),
    ).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('input[type="file"]')).toBeNull();

    const transfer = transferOf([pdf]);
    const over = new DragEvent('dragover', {
      bubbles: true,
      cancelable: true,
      dataTransfer: transfer,
    });
    canvas.getByRole('textbox').dispatchEvent(over);

    // それでもドラッグは止める。止めないとブラウザがファイルを開いて
    // ページを離れる。none で、落とせないことをカーソルで示す
    await expect(over.defaultPrevented).toBe(true);
    await expect(transfer.dropEffect).toBe('none');

    const drop = new DragEvent('drop', {
      bubbles: true,
      cancelable: true,
      dataTransfer: transfer,
    });
    canvas.getByRole('textbox').dispatchEvent(drop);

    await expect(drop.defaultPrevented).toBe(true);
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
});

export const Attachments = meta.story({
  args: { accept: 'image/*,application/pdf', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    onSubmitWithFiles.mockClear();
    await expect(
      canvas.getByRole('button', { name: 'ファイルを添付' }),
    ).toBeVisible();

    await userEvent.upload(fileInputOf(canvasElement), pdf);

    const list = canvas.getByRole('list', { name: '添付ファイル' });
    await expect(list).toHaveTextContent('spec.pdf');

    // 本文が空でも、添付があれば送れる
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(onSubmitWithFiles).toHaveBeenCalledOnce();
    await expect(onSubmitWithFiles.mock.lastCall?.[0]).toBe('');
    await expect(submittedFileNames()).toStrictEqual(['spec.pdf']);
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
});

export const AttachmentsWithText = meta.story({
  args: { accept: 'image/*,application/pdf', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    onSubmitWithFiles.mockClear();
    await userEvent.upload(fileInputOf(canvasElement), [pdf, png]);
    await userEvent.type(canvas.getByRole('textbox'), '見比べて');
    await userEvent.keyboard('{Enter}');

    await expect(onSubmitWithFiles.mock.lastCall?.[0]).toBe('見比べて');
    await expect(submittedFileNames()).toStrictEqual([
      'spec.pdf',
      'screenshot.png',
    ]);
  },
});

export const RemoveAttachment = meta.story({
  args: { accept: 'image/*,application/pdf', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    onSubmitWithFiles.mockClear();
    await userEvent.upload(fileInputOf(canvasElement), [pdf, png]);

    // 画像はサムネイルで出る
    await expect(
      canvas.getByRole('img', { name: 'screenshot.png' }),
    ).toHaveAttribute('src', expect.stringMatching(/^blob:/u));

    await userEvent.click(
      canvas.getByRole('button', {
        name: '添付を外す',
        description: /spec\.pdf/u,
      }),
    );
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(submittedFileNames()).toStrictEqual(['screenshot.png']);
  },
});

export const RemoveButtonIsLargeEnoughToPress = meta.story({
  args: { accept: 'image/*,application/pdf' },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.upload(fileInputOf(canvasElement), [pdf, png]);

    for (const button of canvas.getAllByRole('button', {
      name: '添付を外す',
    })) {
      const size = targetSize(button);

      await expect(size.width).toBeGreaterThanOrEqual(24);
      await expect(size.height).toBeGreaterThanOrEqual(24);
    }
  },
});

export const DropFiles = meta.story({
  args: { accept: 'image/*,application/pdf', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, canvasElement }) => {
    const form = canvasElement.querySelector('form');
    const textarea = canvas.getByRole('textbox');
    const transfer = transferOf([png, note]);

    // 素の dispatchEvent で起こした更新を React が描くのは、この関数が返った後
    textarea.dispatchEvent(
      new DragEvent('dragenter', { bubbles: true, dataTransfer: transfer }),
    );
    await waitFor(() => expect(form).toHaveAttribute('data-dragging', 'true'));

    const over = new DragEvent('dragover', {
      bubbles: true,
      cancelable: true,
      dataTransfer: transfer,
    });
    textarea.dispatchEvent(over);
    // 既定の動作（ファイルを開いてページを離れる）を止めて、ここに落とさせる
    await expect(over.defaultPrevented).toBe(true);

    textarea.dispatchEvent(
      new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: transfer,
      }),
    );

    const list = await canvas.findByRole('list', { name: '添付ファイル' });
    await expect(form).not.toHaveAttribute('data-dragging');
    await expect(
      canvas.getByRole('img', { name: 'screenshot.png' }),
    ).toBeVisible();
    // accept に当たらないファイルは受け取らない
    await expect(list.children).toHaveLength(1);
  },
});

// testing-library の fireEvent.drag* は渡した DataTransfer を空の複製に
// 差し替えるので、ブラウザが渡すのと同じ DragEvent を組み立てて送る。
// fireEvent に包むのは、React が描き終えてから見るため
const sendDrag = async (
  target: Element,
  type: 'dragenter' | 'dragleave' | 'drop',
  dataTransfer: DataTransfer,
) => {
  await fireEvent(
    target,
    new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
  );
};

// フォルダーは中身を辿らないとファイルにならないので、ドロップでは受けない。
// accept が空（どの種類も受ける）でも、FileField.Dropzone と同じく外す
export const DropSkipsFolders = meta.story({
  args: { accept: '', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas }) => {
    const folder = new File([], 'photos');
    const transfer = transferOf([folder, note]);

    await asFolders(['photos'], async () => {
      await sendDrag(canvas.getByRole('textbox'), 'drop', transfer);
    });

    const list = await canvas.findByRole('list', { name: '添付ファイル' });
    await expect(list.children).toHaveLength(1);
    await expect(list).toHaveTextContent('note.txt');
    await expect(list).not.toHaveTextContent('photos');
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'ファイルではないため追加しなかったフォルダー: photos',
    );
  },
});

export const TellsWhenOnlyFoldersAreDropped = meta.story({
  args: { accept: 'image/*', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas }) => {
    await asFolders(['photos', 'drafts'], async () => {
      await sendDrag(
        canvas.getByRole('textbox'),
        'drop',
        transferOf([new File([], 'photos'), new File([], 'drafts')]),
      );
    });

    await expect(canvas.getByRole('status')).toHaveTextContent(
      'ファイルではないため追加しなかったフォルダー: photos、drafts',
    );
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
});

// 入った数より多い dragleave が届いても、数え上げは 0 で止める。負のまま
// 数えると、次に入って出たときにハイライトが消えずに残る
export const DragCountStopsAtZero = meta.story({
  args: { accept: 'image/*', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, canvasElement }) => {
    const form = canvasElement.querySelector('form');
    const textarea = canvas.getByRole('textbox');
    const transfer = transferOf([png]);

    await sendDrag(textarea, 'dragleave', transfer);
    await sendDrag(textarea, 'dragenter', transfer);
    await expect(form).toHaveAttribute('data-dragging', 'true');

    await sendDrag(textarea, 'dragleave', transfer);
    await expect(form).not.toHaveAttribute('data-dragging');
  },
});

export const PasteImage = meta.story({
  args: { accept: 'image/*', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox');
    const paste = pasteOf(transferOf([png]));
    textarea.dispatchEvent(paste);

    await expect(
      await canvas.findByRole('img', { name: 'screenshot.png' }),
    ).toBeVisible();
    // 画像と一緒に届くファイル名などの文字列は本文に貼らない
    await expect(paste.defaultPrevented).toBe(true);
    await expect(textarea).toHaveValue('');
  },
});

export const PasteTextStaysText = meta.story({
  args: { accept: 'image/*', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas }) => {
    const transfer = new DataTransfer();
    transfer.setData('text/plain', 'ただの文字');
    const paste = pasteOf(transfer);
    canvas.getByRole('textbox').dispatchEvent(paste);

    await expect(paste.defaultPrevented).toBe(false);
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
});

export const MaxFiles = meta.story({
  args: {
    accept: 'image/*,application/pdf',
    maxFiles: 2,
    onSubmit: onSubmitWithFiles,
  },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.upload(fileInputOf(canvasElement), [
      pdf,
      png,
      new File(['png'], 'third.png', { type: 'image/png' }),
    ]);

    const list = canvas.getByRole('list', { name: '添付ファイル' });
    await expect(list.children).toHaveLength(2);
    await expect(list).not.toHaveTextContent('third.png');
  },
});

export const PasteBeyondMaxFiles = meta.story({
  args: { accept: 'image/*', maxFiles: 1, onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox');
    textarea.dispatchEvent(pasteOf(transferOf([png])));
    const list = await canvas.findByRole('list', { name: '添付ファイル' });

    const transfer = transferOf([
      new File(['png'], 'second.png', { type: 'image/png' }),
    ]);
    transfer.setData('text/plain', 'second.png');
    const overflow = pasteOf(transfer);
    textarea.dispatchEvent(overflow);

    // 上限で捨てたファイルでも、一緒に届いたファイル名を本文に貼らない
    await expect(overflow.defaultPrevented).toBe(true);
    await expect(textarea).toHaveValue('');
    await expect(list.children).toHaveLength(1);
    await expect(list).not.toHaveTextContent('second.png');
  },
});

export const TellsWhichDroppedFilesWereNotAdded = meta.story({
  args: {
    accept: 'image/*,application/pdf',
    maxFiles: 2,
    onSubmit: onSubmitWithFiles,
  },
  render: withAttachments,
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status');
    await expect(status).toBeEmptyDOMElement();

    await sendDrag(
      canvas.getByRole('textbox'),
      'drop',
      transferOf([
        pdf,
        note,
        png,
        new File(['png'], 'third.png', { type: 'image/png' }),
      ]),
    );

    await expect(
      canvas.getByRole('list', { name: '添付ファイル' }).children,
    ).toHaveLength(2);
    await expect(status.children).toHaveLength(2);
    await expect(status.children[0]).toHaveTextContent(
      '種類が合わないため追加しなかったファイル: note.txt',
    );
    await expect(status.children[1]).toHaveTextContent(
      '上限を超えるため追加しなかったファイル: third.png',
    );
    await expect(status).toBeVisible();
  },
});

export const TellsWhichPickedFilesWereNotAdded = meta.story({
  args: {
    accept: 'image/*,application/pdf',
    maxFiles: 2,
    onSubmit: onSubmitWithFiles,
  },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.upload(fileInputOf(canvasElement), [
      pdf,
      png,
      new File(['png'], 'third.png', { type: 'image/png' }),
    ]);

    await expect(canvas.getByRole('status')).toHaveTextContent(
      '上限を超えるため追加しなかったファイル: third.png',
    );
  },
});

export const TellsWhichPastedFilesWereNotAdded = meta.story({
  args: { accept: 'image/*', maxFiles: 1, onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox');
    await fireEvent(textarea, pasteOf(transferOf([png])));
    await fireEvent(
      textarea,
      pasteOf(
        transferOf([new File(['png'], 'second.png', { type: 'image/png' })]),
      ),
    );

    await expect(canvas.getByRole('status')).toHaveTextContent(
      '上限を超えるため追加しなかったファイル: second.png',
    );

    // 文字だけの貼り付けはファイルを選び直したことにならないので、知らせは残す
    const text = new DataTransfer();
    text.setData('text/plain', 'ただの文字');
    await fireEvent(textarea, pasteOf(text));

    await expect(canvas.getByRole('status')).toHaveTextContent('second.png');
  },
});

export const NotAddedMessageClearsOnTheNextPick = meta.story({
  args: { accept: 'image/*', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await sendDrag(canvas.getByRole('textbox'), 'drop', transferOf([note]));
    await expect(canvas.getByRole('status')).toHaveTextContent('note.txt');

    await userEvent.upload(fileInputOf(canvasElement), [png]);
    await canvas.findByRole('img', { name: 'screenshot.png' });

    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
});

export const NotAddedMessageClearsOnSend = meta.story({
  args: { accept: 'image/*', onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvas, userEvent }) => {
    await sendDrag(
      canvas.getByRole('textbox'),
      'drop',
      transferOf([png, note]),
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('note.txt');

    await userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
});

export const SingleFile = meta.story({
  args: { accept: 'image/*', maxFiles: 1, onSubmit: onSubmitWithFiles },
  render: withAttachments,
  play: async ({ canvasElement }) => {
    // 1 件しか取らないなら、選択ダイアログでも複数を選ばせない
    await expect(fileInputOf(canvasElement).multiple).toBe(false);
  },
});
