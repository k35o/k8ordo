'use client';

import { clsx } from 'clsx';
import {
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  FC,
  KeyboardEvent,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from 'react';

import { mergeRefs } from '../../../helpers';
import { createSafeContext } from '../../../helpers/create-safe-context';
import { useControllableState } from '../../../hooks/controllable-state';
import { getMessages } from '../../../i18n/current';
import { carriesFiles } from '../../../internal/carries-files';
import { droppedFiles } from '../../../internal/dropped-files';
import { noRefusedFiles, sortFiles } from '../../../internal/sort-files';
import type { Offered } from '../../../internal/sort-files';
import { isComposing } from '../../_internal/composing';
import { RefusedFiles } from '../../_internal/refused-files';
import { PaperclipIcon } from '../../icons/paperclip';
import { SendIcon } from '../../icons/send';
import {
  AttachmentPreview,
  isImageMediaType,
} from '../_internal/attachment-preview';
import { List as AttachmentList } from '../attachment/attachment';
import type { ChatStatus } from '../types';

import focusRing from '../../_internal/focus-ring.module.css';
import styles from './prompt-input.module.css';

type AttachedFile = {
  id: string;
  file: File;
};

const [PromptInputProvider, usePromptInputContext] = createSafeContext<{
  value: string;
  setValue: (value: string) => void;
  syncValue: (value: string) => void;
  status: ChatStatus;
  stop: () => void;
  accept: string | undefined;
  maxFiles: number | undefined;
  files: AttachedFile[];
  /** accept に当たるファイルがあれば true（maxFiles で捨てたものも数える） */
  addFiles: (offered: Offered) => boolean;
  removeFile: (id: string) => void;
}>('PromptInput: no <PromptInput.Root> above it');

const isBusy = (status: ChatStatus) =>
  status === 'submitted' || status === 'streaming';

type RootBaseProps = {
  status?: ChatStatus;
  onChange?: (value: string) => void;
  onSubmit?: (message: string, files: FileList) => void;
  onStop?: () => void;
  accept?: string;
  maxFiles?: number;
  children: ReactNode;
};

type ControlledRootProps = {
  value: string;
  defaultValue?: never;
};

type UncontrolledRootProps = {
  defaultValue?: string;
  value?: never;
};

type RootProps = RootBaseProps & (ControlledRootProps | UncontrolledRootProps);

export const Root: FC<RootProps> = ({
  status = 'ready',
  value,
  defaultValue = '',
  onChange,
  onSubmit,
  onStop,
  accept,
  maxFiles,
  children,
}) => {
  const isControlled = value !== undefined;
  const [text, setText, syncText] = useControllableState<string>({
    value,
    defaultValue,
    onChange,
  });
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [refused, setRefused] = useState(noRefusedFiles);
  // 子要素の上を通るたびに dragleave / dragenter が対で届くので、入った深さで数える
  const [dragDepth, setDragDepth] = useState(0);
  const isDragging = dragDepth > 0 && accept !== undefined;

  const addFiles = useCallback(
    (offered: Offered) => {
      if (
        accept === undefined ||
        (offered.files.length === 0 && offered.folders.length === 0)
      ) {
        return false;
      }
      const { taken, refused: refusedNow } = sortFiles(offered, {
        accept,
        room: (maxFiles ?? Number.POSITIVE_INFINITY) - files.length,
      });
      setRefused(refusedNow);
      if (taken.length > 0) {
        setFiles([
          ...files,
          ...taken.map((file) => ({ id: crypto.randomUUID(), file })),
        ]);
      }
      return taken.length > 0 || refusedNow.limit.length > 0;
    },
    [accept, files, maxFiles],
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((attached) => attached.id !== id));
  }, []);

  const contextValue = useMemo(
    () => ({
      value: text,
      setValue: setText,
      syncValue: syncText,
      status,
      stop: () => onStop?.(),
      accept,
      maxFiles,
      files,
      addFiles,
      removeFile,
    }),
    [
      text,
      setText,
      syncText,
      status,
      onStop,
      accept,
      maxFiles,
      files,
      addFiles,
      removeFile,
    ],
  );

  return (
    <PromptInputProvider value={contextValue}>
      {/* ドロップはポインタ操作の近道で、キーボードからは Attach で同じことができる */}
      {/* oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-element-interactions */}
      <form
        className={clsx(
          styles.root,
          focusRing.ringWithin,
          isDragging && styles.dragging,
        )}
        data-dragging={isDragging || undefined}
        onDragEnter={(event) => {
          if (!carriesFiles(event.dataTransfer)) {
            return;
          }
          event.preventDefault();
          setDragDepth((current) => current + 1);
        }}
        onDragLeave={(event) => {
          if (!carriesFiles(event.dataTransfer)) {
            return;
          }
          setDragDepth((current) => Math.max(current - 1, 0));
        }}
        onDragOver={(event) => {
          if (!carriesFiles(event.dataTransfer)) {
            return;
          }
          // 添付を受けないときも止める。止めないとブラウザがファイルを開き、
          // ページごと会話が消える。none にして、落とせないことをカーソルで示す
          event.preventDefault();
          event.dataTransfer.dropEffect =
            accept === undefined ? 'none' : 'copy';
        }}
        onDrop={(event) => {
          if (!carriesFiles(event.dataTransfer)) {
            return;
          }
          event.preventDefault();
          setDragDepth(0);
          addFiles(droppedFiles(event.dataTransfer.items));
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (isBusy(status)) {
            return;
          }
          const trimmed = text.trim();
          if (trimmed === '' && files.length === 0) {
            return;
          }
          const transfer = new DataTransfer();
          for (const { file } of files) {
            transfer.items.add(file);
          }
          onSubmit?.(trimmed, transfer.files);
          setFiles([]);
          setRefused(noRefusedFiles);
          if (!isControlled) {
            setText('');
          }
        }}
      >
        {children}
        <RefusedFiles className={styles.refused} refused={refused} />
      </form>
    </PromptInputProvider>
  );
};

type TextareaProps = {
  placeholder?: string;
  ref?: Ref<HTMLTextAreaElement>;
} & Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'defaultValue' | 'onChange' | 'className' | 'style' | 'rows'
>;

export const Textarea: FC<TextareaProps> = ({
  placeholder,
  onKeyDown,
  onPaste,
  ref,
  ...rest
}) => {
  const { value, setValue, syncValue, status, addFiles } =
    usePromptInputContext();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMemo(() => mergeRefs(textareaRef, ref), [ref]);

  // 再読み込みで Firefox が戻した下書きや、スクリプトが動く前に打たれた文字は
  // DOM にだけあり、React は hydrate で書き直さず onChange も出さない
  const takeUpShownText = useEffectEvent(() => {
    const textarea = textareaRef.current;
    if (textarea !== null && textarea.value !== value) {
      syncValue(textarea.value);
    }
  });

  useLayoutEffect(() => {
    takeUpShownText();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.key !== 'Enter' || event.shiftKey) {
      return;
    }
    // IME変換確定のEnterでは送信しない（日本語入力の確定と送信の衝突を防ぐ）。
    if (isComposing(event)) {
      return;
    }
    // 送信中はEnterで改行のみ許可。ready / error では送信（error は再送）。
    if (!isBusy(status)) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <textarea
      {...rest}
      className={styles.textarea}
      onChange={(event) => {
        setValue(event.target.value);
      }}
      onKeyDown={handleKeyDown}
      onPaste={(event) => {
        onPaste?.(event);
        if (event.defaultPrevented) {
          return;
        }
        // ファイルと一緒に届く文字列はファイル名や <img> の HTML で、
        // 本文として貼りたいものではない。上限で捨てたファイルでも同じ
        if (
          addFiles({
            files: Array.from(event.clipboardData.files),
            folders: [],
          })
        ) {
          event.preventDefault();
        }
      }}
      placeholder={placeholder}
      ref={mergedRef}
      rows={1}
      value={value}
    />
  );
};

// src を state に持たず ref で差すのは、object URL の寿命を <img> の出入りに
// 結びつけ、外れたときに必ず revoke するため
const FileImage: FC<{ file: File; id: string; alt: string }> = ({
  file,
  id,
  alt,
}) => {
  const attachObjectUrl = useCallback(
    (img: HTMLImageElement) => {
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => {
        URL.revokeObjectURL(url);
      };
    },
    [file],
  );

  return (
    <img alt={alt} className={styles.image} id={id} ref={attachObjectUrl} />
  );
};

type AttachmentsProps = {
  label?: string;
};

export const Attachments: FC<AttachmentsProps> = ({ label }) => {
  const { files, removeFile } = usePromptInputContext();

  if (files.length === 0) {
    return null;
  }

  return (
    <div className={styles.attachments}>
      <AttachmentList label={label}>
        {files.map(({ id, file }) => (
          <AttachmentPreview
            filename={file.name}
            key={id}
            mediaType={file.type}
            onRemove={() => {
              removeFile(id);
            }}
            renderImage={
              isImageMediaType(file.type)
                ? (image) => <FileImage file={file} {...image} />
                : undefined
            }
          />
        ))}
      </AttachmentList>
    </div>
  );
};

type AttachProps = {
  label?: string;
};

export const Attach: FC<AttachProps> = ({ label }) => {
  const messages = getMessages();
  const { accept, maxFiles, addFiles } = usePromptInputContext();
  const inputRef = useRef<HTMLInputElement>(null);

  if (accept === undefined) {
    return null;
  }

  return (
    <>
      <input
        accept={accept}
        hidden
        multiple={maxFiles !== 1}
        onChange={(event) => {
          if (event.currentTarget.files !== null) {
            addFiles({
              files: Array.from(event.currentTarget.files),
              folders: [],
            });
          }
          // 同じファイルを選び直しても change が飛ぶよう、選択を空に戻す
          event.currentTarget.value = '';
        }}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
      <button
        aria-label={label ?? messages.attach}
        className={clsx(styles.button, styles.attach, focusRing.ring)}
        onClick={() => {
          inputRef.current?.click();
        }}
        type="button"
      >
        <PaperclipIcon size="sm" />
      </button>
    </>
  );
};

type SubmitProps = {
  sendLabel?: string;
  stopLabel?: string;
};

export const Submit: FC<SubmitProps> = ({ sendLabel, stopLabel }) => {
  const messages = getMessages();
  const { value, status, stop, files } = usePromptInputContext();

  if (isBusy(status)) {
    return (
      <button
        aria-label={stopLabel ?? messages.stop}
        className={clsx(styles.button, styles.primary, focusRing.ring)}
        onClick={stop}
        type="button"
      >
        <span aria-hidden className={styles.stopMark} />
      </button>
    );
  }

  return (
    <button
      aria-disabled={(value.trim() === '' && files.length === 0) || undefined}
      aria-label={sendLabel ?? messages.send}
      className={clsx(styles.button, styles.primary, focusRing.ring)}
      type="submit"
    >
      <SendIcon size="sm" />
    </button>
  );
};
