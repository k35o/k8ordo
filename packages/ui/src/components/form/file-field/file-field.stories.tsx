import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fireEvent, fn, mocked, waitFor } from 'storybook/test';

import { FileField } from '.';
import { ActionForm } from '../../../../.storybook/action-form';
import { asFolders } from '../../../../.storybook/as-folders';
import { inEnglish } from '../../../../.storybook/locales';
import preview from '../../../../.storybook/preview';
import { Button } from '../../buttons/button';
import { FormControl } from '../form-control';

const meta = preview.meta({
  title: 'components/form/file-field',
  component: FileField.Root,
  args: {
    id: 'filefield',
    'aria-label': '添付ファイル',
  },
  render: (args) => (
    <FileField.Root {...args}>
      <FileField.Trigger
        renderItem={({ disabled, onClick }) => (
          <Button disabled={disabled} onClick={onClick}>
            ファイルを選択
          </Button>
        )}
      />
      <FileField.ItemList />
    </FileField.Root>
  ),
});

export const Default = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
  },
});

export const Multiple = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    multiple: true,
  },
});

export const MaxFiles = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    multiple: true,
    maxFiles: 3,
  },
});

export const DefaultValue = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    defaultValue: [
      new File(['file content'], 'default.txt', { type: 'text/plain' }),
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('default.txt')).toBeInTheDocument();
  },
});

export const ImageOnly = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    accept: 'image/*',
  },
});

export const WebkitDirectory = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    webkitDirectory: true,
  },
});

export const HasClearButton = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    multiple: true,
  },
  render: (args) => (
    <FileField.Root {...args}>
      <FileField.Trigger
        renderItem={({ disabled, onClick }) => (
          <Button disabled={disabled} onClick={onClick}>
            ファイルを追加
          </Button>
        )}
      />
      <FileField.ItemList clearable />
    </FileField.Root>
  ),
});

export const ShowWebkitRelativePath = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    webkitDirectory: true,
  },
  render: (args) => (
    <FileField.Root {...args}>
      <FileField.Trigger
        renderItem={({ disabled, onClick }) => (
          <Button disabled={disabled} onClick={onClick} variant="outline">
            ファイルを選択
          </Button>
        )}
      />
      <FileField.ItemList showWebkitRelativePath />
    </FileField.Root>
  ),
});

const RefRender = (args: ComponentProps<typeof FileField.Root>) => {
  const ref = useRef<HTMLInputElement>(null);
  const [refType, setRefType] = useState('');

  return (
    <FileField.Root {...args} ref={ref}>
      <FileField.ItemList clearable />
      <Button
        onClick={() => {
          setRefType(ref.current?.type ?? 'none');
        }}
      >
        ref を確認
      </Button>
      <p data-testid="ref-type">{refType}</p>
    </FileField.Root>
  );
};

// 利用者の ref が内部 ref を上書きすると、削除時に input.files を差し替えられず
// onChange が飛ばなくなる
export const ForwardsRef = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
    onChange: fn(),
    defaultValue: [
      new File(['file content'], 'default.txt', { type: 'text/plain' }),
    ],
  },
  render: (args) => <RefRender {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'ref を確認' }));

    await expect(canvas.getByTestId('ref-type')).toHaveTextContent('file');

    await userEvent.click(
      canvas.getByRole('button', { name: 'ファイルを削除' }),
    );

    await expect(canvas.queryByText('default.txt')).not.toBeInTheDocument();
    await expect(args.onChange).toHaveBeenCalled();
  },
});

export const OnlyTrigger = meta.story({
  args: {
    disabled: false,
    invalid: false,
    required: false,
  },
  render: (args) => (
    <FileField.Root {...args}>
      <FileField.Trigger
        renderItem={({ disabled, onClick }) => (
          <Button disabled={disabled} onClick={onClick} variant="outline">
            ファイルを選択
          </Button>
        )}
      />
    </FileField.Root>
  ),
});

// storybook/test の userEvent.upload は input の files を getter で差し替え、
// 以後コードから書けなくなる。ブラウザが選んだときと同じく files を置いて change を出す
const pick = (input: HTMLInputElement, ...files: File[]) => {
  const dataTransfer = new DataTransfer();
  for (const file of files) {
    dataTransfer.items.add(file);
  }
  input.files = dataTransfer.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

const fileInputOf = (canvasElement: HTMLElement) => {
  const input =
    canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
  if (input === null) {
    throw new globalThis.Error('file input が見つかりません');
  }
  return input;
};

const textFile = (name: string) =>
  new File(['content'], name, { type: 'text/plain' });

const namesOf = (files: FileList | null | undefined) =>
  Array.from(files ?? [], (file) => file.name);

// form が送信で組み立てるのと同じ FormData から読む
const submittedNames = (input: HTMLInputElement) => {
  if (input.form === null) {
    throw new globalThis.Error('form が見つかりません');
  }
  return new FormData(input.form)
    .getAll('attachment')
    .map((value) => (value instanceof File ? value.name : value));
};

const InFormRender = (args: ComponentProps<typeof FileField.Root>) => (
  <form>
    <FileField.Root {...args} name="attachment">
      <FileField.Trigger
        renderItem={({ disabled, onClick }) => (
          <Button disabled={disabled} onClick={onClick}>
            ファイルを選択
          </Button>
        )}
      />
      <FileField.ItemList clearable />
    </FileField.Root>
  </form>
);

// 一覧から外したファイルは、onChange を渡していなくても送信から外れる
export const RemovedFileLeavesTheSubmission = meta.story({
  render: InFormRender,
  play: async ({ canvasElement, canvas, userEvent }) => {
    const input = fileInputOf(canvasElement);
    pick(input, new File(['content'], 'notes.txt', { type: 'text/plain' }));
    await expect(canvas.findByText('notes.txt')).resolves.toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'ファイルを削除' }),
    );

    await expect(input.files).toHaveLength(0);
  },
});

// form の reset はファイルを空に戻し、一覧もそれに追従する
export const ListFollowsReset = meta.story({
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, new File(['content'], 'notes.txt', { type: 'text/plain' }));
    await expect(canvas.findByText('notes.txt')).resolves.toBeInTheDocument();

    input.form?.reset();

    await waitFor(() =>
      expect(canvas.queryByText('notes.txt')).not.toBeInTheDocument(),
    );
  },
});

// ブラウザは選び直すたびに files を新しく選んだ分だけに置き換えるが、
// 一覧に積んだファイルはすべて送る
export const EveryListedFileIsSubmitted = meta.story({
  args: { multiple: true },
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('first.txt'));
    await expect(canvas.findByText('first.txt')).resolves.toBeInTheDocument();

    pick(input, textFile('second.txt'));
    await expect(canvas.findByText('second.txt')).resolves.toBeInTheDocument();

    await expect(submittedNames(input)).toEqual(['first.txt', 'second.txt']);
  },
});

// multiple でなければ、選び直したファイルが一覧も送信も置き換える
export const PickReplacesTheFileWithoutMultiple = meta.story({
  args: { defaultValue: [textFile('default.txt')] },
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('notes.txt'));
    await expect(canvas.findByText('notes.txt')).resolves.toBeInTheDocument();

    await expect(canvas.queryByText('default.txt')).not.toBeInTheDocument();
    await expect(submittedNames(input)).toEqual(['notes.txt']);
  },
});

// maxFiles を超えて選んだ分は、一覧にも送信にも入らない
export const MaxFilesCapsTheSubmission = meta.story({
  args: { multiple: true, maxFiles: 2 },
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('first.txt'));
    await expect(canvas.findByText('first.txt')).resolves.toBeInTheDocument();

    pick(input, textFile('second.txt'), textFile('third.txt'));
    await expect(canvas.findByText('second.txt')).resolves.toBeInTheDocument();

    await expect(canvas.queryByText('third.txt')).not.toBeInTheDocument();
    await expect(submittedNames(input)).toEqual(['first.txt', 'second.txt']);
  },
});

// onChange には選んだ分ではなく、一覧に並ぶ（送る）ファイルの列全体が渡る
export const OnChangeReceivesTheWholeList = meta.story({
  args: { multiple: true, onChange: fn() },
  render: InFormRender,
  play: async ({ args, canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('first.txt'));
    await expect(canvas.findByText('first.txt')).resolves.toBeInTheDocument();

    pick(input, textFile('second.txt'));
    await expect(canvas.findByText('second.txt')).resolves.toBeInTheDocument();

    await expect(namesOf(mocked(args.onChange)?.mock.lastCall?.[0])).toEqual([
      'first.txt',
      'second.txt',
    ]);
  },
});

// 選び直しで書き戻した列を、input イベントで form 側に知らせる
export const AnnouncesTheWrittenList = meta.story({
  args: { multiple: true },
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('first.txt'));
    await expect(canvas.findByText('first.txt')).resolves.toBeInTheDocument();
    const announced: string[][] = [];
    input.form?.addEventListener('input', () => {
      announced.push(namesOf(input.files));
    });

    pick(input, textFile('second.txt'));

    await expect(announced).toEqual([['first.txt', 'second.txt']]);
  },
});

// 既定のファイルも、一覧に出るだけでなく送る
export const DefaultFilesAreSubmitted = meta.story({
  args: {
    multiple: true,
    defaultValue: [textFile('default.txt')],
  },
  render: InFormRender,
  play: async ({ canvasElement }) => {
    const input = fileInputOf(canvasElement);

    await waitFor(() => expect(submittedNames(input)).toEqual(['default.txt']));
  },
});

// form の reset は一覧も送るものも既定のファイルに戻す
export const ResetRestoresTheDefaultFiles = meta.story({
  args: {
    multiple: true,
    defaultValue: [textFile('default.txt')],
  },
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('notes.txt'));
    await expect(canvas.findByText('notes.txt')).resolves.toBeInTheDocument();

    input.form?.reset();

    await waitFor(() =>
      expect(canvas.queryByText('notes.txt')).not.toBeInTheDocument(),
    );
    await expect(canvas.getByText('default.txt')).toBeInTheDocument();
    await waitFor(() => expect(submittedNames(input)).toEqual(['default.txt']));
  },
});

// ドラッグしてドロップする。testing-library の fireEvent は DataTransfer の中身を
// 写さないので、ブラウザが渡すのと同じ DragEvent を組み立てて送る
const drag = (target: Element, files: File[]) => {
  const dataTransfer = new DataTransfer();
  for (const file of files) {
    dataTransfer.items.add(file);
  }
  const send = (type: string) => {
    const event = new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      dataTransfer,
    });
    target.dispatchEvent(event);
    return event;
  };
  send('dragenter');
  const over = send('dragover');
  return {
    over,
    drop: () => send('drop'),
  };
};

// 文字の選択範囲やリンクのドラッグ。ファイルを運ばないので text/plain だけを載せる。
// data-dragging が付かないことを確かめるので、act で包まれる fireEvent で送り、
// React が描き終えてから見る。dispatchEvent だと描く前に見てしまい、直す前でも通る
const dragText = async (target: Element, text: string) => {
  const dataTransfer = new DataTransfer();
  dataTransfer.setData('text/plain', text);
  const over = new DragEvent('dragover', {
    bubbles: true,
    cancelable: true,
    dataTransfer,
  });
  await fireEvent(
    target,
    new DragEvent('dragenter', {
      bubbles: true,
      cancelable: true,
      dataTransfer,
    }),
  );
  await fireEvent(target, over);
  return { over };
};

const dropzoneOf = (canvasElement: HTMLElement) => {
  const zone = canvasElement.querySelector<HTMLElement>(
    'input[type="file"] ~ div',
  );
  if (zone === null) {
    throw new globalThis.Error('Dropzone が見つかりません');
  }
  return zone;
};

const DropzoneRender = (args: ComponentProps<typeof FileField.Root>) => (
  <form>
    <FileField.Root {...args} name="attachment">
      <FileField.Dropzone />
      <FileField.ItemList clearable />
    </FileField.Root>
  </form>
);

// 中身を渡さないと、既定の案内と「ファイルを選択」のボタンが入る。
// ボタンがあるので、ドラッグできない人もキーボードで選べる
export const Dropzone = meta.story({
  args: {
    onChange: fn(),
  },
  render: DropzoneRender,
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getByText('ここにファイルをドロップ')).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'ファイルを選択' }),
    ).toBeEnabled();

    const zone = dropzoneOf(canvasElement);
    const dragging = drag(zone, [
      new File(['content'], 'notes.txt', { type: 'text/plain' }),
    ]);
    await waitFor(async () => {
      await expect(zone).toHaveAttribute('data-dragging');
    });

    dragging.drop();

    await expect(await canvas.findByText('notes.txt')).toBeInTheDocument();
    await expect(zone).not.toHaveAttribute('data-dragging');
    // ドロップしたファイルも、選んだときと同じく input に載って送られる
    await expect(fileInputOf(canvasElement).files).toHaveLength(1);
    await expect(args.onChange).toHaveBeenCalled();
  },
});

// multiple では、選んだ分とドロップした分が積み重なり、そのまま全部送られる
export const DropAddsToThePickedFiles = meta.story({
  args: {
    multiple: true,
  },
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('picked.txt'));
    await canvas.findByText('picked.txt');

    drag(dropzoneOf(canvasElement), [textFile('dropped.txt')]).drop();
    await canvas.findByText('dropped.txt');

    await expect(submittedNames(input)).toEqual(['picked.txt', 'dropped.txt']);

    pick(input, textFile('picked-again.txt'));
    await canvas.findByText('picked-again.txt');
    await expect(submittedNames(input)).toEqual([
      'picked.txt',
      'dropped.txt',
      'picked-again.txt',
    ]);
  },
});

// 無効でも、ファイルのドラッグは既定の動作を止める。止めないとブラウザが
// ファイルを開いてページを離れる
export const DropWhenDisabled = meta.story({
  args: {
    disabled: true,
    onChange: fn(),
  },
  render: DropzoneRender,
  play: async ({ args, canvas, canvasElement }) => {
    const zone = dropzoneOf(canvasElement);
    const dragging = drag(zone, [
      new File(['content'], 'notes.txt', { type: 'text/plain' }),
    ]);
    const drop = dragging.drop();

    await expect(dragging.over.defaultPrevented).toBe(true);
    await expect(drop.defaultPrevented).toBe(true);
    await expect(zone).not.toHaveAttribute('data-dragging');
    await expect(canvas.queryByText('notes.txt')).not.toBeInTheDocument();
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(
      canvas.getByRole('button', { name: 'ファイルを選択' }),
    ).toBeDisabled();
  },
});

// 文字の選択範囲やリンクのドラッグには反応しない。光らせず、既定の動作も止めない
export const DragWithoutFilesIsIgnored = meta.story({
  render: DropzoneRender,
  play: async ({ canvasElement }) => {
    const zone = dropzoneOf(canvasElement);

    const { over } = await dragText(zone, 'ただの文字');

    await expect(zone).not.toHaveAttribute('data-dragging');
    await expect(over.defaultPrevented).toBe(false);
  },
});

// ブラウザが accept を当てるのは選択ダイアログだけなので、ドロップで届いた
// ファイルは FileField が選り分ける。当たらない分は一覧にも送信にも入らない
export const DropSkipsFilesOutsideAccept = meta.story({
  args: {
    accept: 'image/*',
    multiple: true,
  },
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    drag(dropzoneOf(canvasElement), [
      new File(['png'], 'photo.png', { type: 'image/png' }),
      new File(['pdf'], 'report.pdf', { type: 'application/pdf' }),
    ]).drop();
    await canvas.findByText('photo.png');

    await expect(canvas.queryByText('report.pdf')).not.toBeInTheDocument();
    await expect(submittedNames(fileInputOf(canvasElement))).toEqual([
      'photo.png',
    ]);
  },
});

// 当たるファイルが 1 つも無いドロップは、選んであったファイルを置き換えず、
// onChange も input イベントも出さない
export const DropOfRejectedFilesKeepsTheSelection = meta.story({
  args: {
    accept: 'image/*',
    onChange: fn(),
  },
  render: DropzoneRender,
  play: async ({ args, canvas, canvasElement }) => {
    const input = fileInputOf(canvasElement);
    pick(input, new File(['png'], 'photo.png', { type: 'image/png' }));
    await canvas.findByText('photo.png');
    const onInput = fn();
    input.addEventListener('input', onInput);

    drag(dropzoneOf(canvasElement), [
      new File(['pdf'], 'report.pdf', { type: 'application/pdf' }),
    ]).drop();

    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(onInput).not.toHaveBeenCalled();
    await expect(submittedNames(input)).toEqual(['photo.png']);
    await expect(canvas.getByText('photo.png')).toBeInTheDocument();
  },
});

export const TellsWhichDroppedFilesWereNotAdded = meta.story({
  args: {
    accept: 'image/*',
    multiple: true,
    maxFiles: 2,
  },
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole('status');
    await expect(status).toBeEmptyDOMElement();

    drag(dropzoneOf(canvasElement), [
      new File(['png'], 'photo.png', { type: 'image/png' }),
      new File(['pdf'], 'report.pdf', { type: 'application/pdf' }),
      new File(['png'], 'map.png', { type: 'image/png' }),
      new File(['png'], 'extra.png', { type: 'image/png' }),
      new File(['txt'], 'notes.txt', { type: 'text/plain' }),
    ]).drop();
    await canvas.findByText('map.png');

    await expect(status.children).toHaveLength(2);
    await expect(status.children[0]).toHaveTextContent(
      '種類が合わないため追加しなかったファイル: report.pdf、notes.txt',
    );
    await expect(status.children[1]).toHaveTextContent(
      '上限を超えるため追加しなかったファイル: extra.png',
    );
    await expect(status).toBeVisible();
  },
});

export const TellsWhichPickedFilesWereNotAdded = meta.story({
  args: { multiple: true, maxFiles: 2 },
  render: InFormRender,
  play: async ({ canvasElement, canvas }) => {
    const input = fileInputOf(canvasElement);
    pick(input, textFile('first.txt'));
    await canvas.findByText('first.txt');
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();

    pick(input, textFile('second.txt'), textFile('third.txt'));
    await canvas.findByText('second.txt');

    await expect(canvas.getByRole('status')).toHaveTextContent(
      '上限を超えるため追加しなかったファイル: third.txt',
    );
  },
});

// multiple でない欄は 1 つしか取らないので、まとめてドロップした残りは捨てる
export const TellsWhichFilesWereNotAddedWithoutMultiple = meta.story({
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    drag(dropzoneOf(canvasElement), [
      textFile('first.txt'),
      textFile('second.txt'),
    ]).drop();
    await canvas.findByText('first.txt');

    await expect(canvas.queryByText('second.txt')).not.toBeInTheDocument();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      '上限を超えるため追加しなかったファイル: second.txt',
    );
  },
});

export const TellsWhichDroppedFoldersWereNotAdded = meta.story({
  args: { multiple: true },
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    await asFolders(['photos'], () => {
      drag(dropzoneOf(canvasElement), [
        new File([], 'photos'),
        textFile('notes.txt'),
      ]).drop();
    });
    await canvas.findByText('notes.txt');

    await expect(canvas.getByRole('status')).toHaveTextContent(
      'ファイルではないため追加しなかったフォルダー: photos',
    );
    await expect(canvas.getByRole('list')).not.toHaveTextContent('photos');
    await expect(submittedNames(fileInputOf(canvasElement))).toEqual([
      'notes.txt',
    ]);
  },
});

export const NotAddedMessageClearsOnTheNextPick = meta.story({
  args: { accept: 'image/*', multiple: true },
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    drag(dropzoneOf(canvasElement), [
      new File(['pdf'], 'report.pdf', { type: 'application/pdf' }),
    ]).drop();
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('report.pdf'),
    );

    pick(
      fileInputOf(canvasElement),
      new File(['png'], 'photo.png', { type: 'image/png' }),
    );
    await canvas.findByText('photo.png');

    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
});

export const NotAddedMessageClearsOnReset = meta.story({
  args: { accept: 'image/*', multiple: true },
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    drag(dropzoneOf(canvasElement), [
      new File(['pdf'], 'report.pdf', { type: 'application/pdf' }),
    ]).drop();
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('report.pdf'),
    );

    canvasElement.querySelector('form')?.reset();

    await waitFor(() =>
      expect(canvas.getByRole('status')).toBeEmptyDOMElement(),
    );
  },
});

export const NotAddedMessageInEnglish = meta.story({
  args: { accept: 'image/*', multiple: true, maxFiles: 1 },
  beforeEach: inEnglish,
  render: DropzoneRender,
  play: async ({ canvas, canvasElement }) => {
    await asFolders(['drafts'], () => {
      drag(dropzoneOf(canvasElement), [
        new File(['png'], 'photo.png', { type: 'image/png' }),
        new File(['png'], 'map.png', { type: 'image/png' }),
        new File(['pdf'], 'report.pdf', { type: 'application/pdf' }),
        new File(['txt'], 'notes.txt', { type: 'text/plain' }),
        new File([], 'drafts'),
      ]).drop();
    });
    await canvas.findByText('photo.png');

    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Not added because folders are not supported: drafts' +
        'Not added because the file type is not accepted: report.pdf and notes.txt' +
        'Not added because the file limit was reached: map.png',
    );
  },
});

// ブラウザが選んだときと同じく、files を置いて input と change を出す。上の pick は
// change しか出さないが、form は input で変更を知る
const pickInForm = (input: HTMLInputElement, file: File) => {
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(file);
  input.files = dataTransfer.files;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

export const TabSkipsTheHiddenInput = meta.story({
  render: () => (
    <FormControl
      helpText="PDF を 1 つ"
      label="添付ファイル"
      labelAs="group"
      renderInput={(props) => (
        <FileField.Root {...props} name="attachment">
          <FileField.Trigger
            renderItem={(wiring) => <Button {...wiring}>ファイルを選択</Button>}
          />
        </FileField.Root>
      )}
    />
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = fileInputOf(canvasElement);
    const trigger = canvas.getByRole('button', {
      name: '添付ファイル ファイルを選択',
    });

    await expect(input).toHaveAttribute('tabindex', '-1');
    await expect(input).toHaveAttribute('aria-hidden', 'true');
    await expect(trigger).toHaveAccessibleDescription('PDF を 1 つ');

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
  },
});

const report = defineForm({
  fields: {
    attachment: field.file({
      required: true,
      messages: { valueMissing: 'ファイルを選んでください' },
    }),
  },
});
const reportFields = prepareForm(report);
const received = fn();

const ReportForm = () => (
  <ActionForm definition={report} fields={reportFields} onReceive={received}>
    {(form) => {
      const { attachment } = form.fields;
      return (
        <FormControl
          errorText={attachment.error}
          label="添付ファイル"
          labelAs="group"
          renderInput={(props) => (
            <FileField.Root {...props} {...attachment.props}>
              <FileField.Dropzone />
              <FileField.ItemList clearable />
            </FileField.Root>
          )}
          required={attachment.required}
        />
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <ReportForm />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = fileInputOf(canvasElement);
    // ボタンは required を持てないので、必須は名前に足す文言で伝える
    const trigger = canvas.getByRole('button', {
      name: '添付ファイル 必須 ファイルを選択',
    });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    // field.file() から導いた属性をそのまま広げて受ける
    await expect(input).toHaveAttribute('name', 'attachment');
    await expect(input).toBeRequired();

    input.focus();
    await expect(trigger).toHaveFocus();
    await expect(
      await canvas.findByText('ファイルを選んでください'),
    ).toBeVisible();
    await expect(trigger).toHaveAccessibleDescription(
      'ファイルを選んでください',
    );

    // ドロップしたファイルも、選んだときと同じくエラーを消し、変更ありにする
    drag(dropzoneOf(canvasElement), [textFile('report.txt')]).drop();
    await expect(await canvas.findByText('report.txt')).toBeVisible();
    await expect(input.files).toHaveLength(1);
    await waitFor(() =>
      expect(
        canvas.queryByText('ファイルを選んでください'),
      ).not.toBeInTheDocument(),
    );
    await expect(await canvas.findByText('変更あり')).toBeVisible();

    // reset で一覧も空になる
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await waitFor(() =>
      expect(canvas.queryByText('report.txt')).not.toBeInTheDocument(),
    );
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // 一覧から外したファイルは送らない
    pickInForm(input, textFile('notes.txt'));
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'ファイルを削除' }),
    );
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await submit();
    await expect(
      await canvas.findByText('ファイルを選んでください'),
    ).toBeVisible();
    await expect(trigger).toHaveFocus();

    // 選んだファイルを送る
    pickInForm(input, textFile('notes.txt'));
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({
        attachment: expect.objectContaining({ name: 'notes.txt' }),
      }),
    );
  },
});
