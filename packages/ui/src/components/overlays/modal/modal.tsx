'use client';

import { clsx } from 'clsx';
import { useMemo, useRef } from 'react';
import type { FC, MouseEvent, PropsWithChildren, Ref } from 'react';

import type { ModalSide } from '../../../types/variables';
import { ToastLayer } from '../../feedback/toast/provider';
import { useBrowserOpen } from '../_internal/browser-open';
import { mergeRefs } from './../../../helpers/merge-refs';

import highContrast from '../../_internal/high-contrast.module.css';
import styles from './modal.module.css';

export type ModalTriggerProps = {
  command: 'show-modal';
  commandfor: string;
};

const SIDE = {
  center: styles.center,
  bottom: styles.bottom,
  right: styles.right,
  left: styles.left,
} as const;

// <dialog> 自身に届いても、枠の内側（スクロールバーなど）を押したのなら背景ではない
const isOnBackdrop = (event: MouseEvent<HTMLDialogElement>): boolean => {
  if (event.target !== event.currentTarget) {
    return false;
  }
  const box = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
};

const showModal = (dialog: HTMLDialogElement) => {
  dialog.showModal();
};
const close = (dialog: HTMLDialogElement) => {
  dialog.close();
};

export const Modal: FC<
  PropsWithChildren<{
    ref?: Ref<HTMLDialogElement> | undefined;
    id?: string | undefined;
    side?: ModalSide;
    role?: 'dialog' | 'alertdialog' | undefined;
    defaultOpen?: boolean | undefined;
    isOpen?: boolean | undefined;
    onChange?: ((isOpen: boolean) => void) | undefined;
    label?: string | undefined;
    'aria-labelledby'?: string | undefined;
    'aria-describedby'?: string | undefined;
  }>
> = ({
  ref,
  id,
  side = 'center',
  role,
  defaultOpen,
  isOpen,
  onChange,
  label,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mergedRef = useMemo(() => mergeRefs(dialogRef, ref), [ref]);

  useBrowserOpen(dialogRef, {
    isOpen,
    defaultOpen: defaultOpen ?? false,
    onChange,
    show: showModal,
    hide: close,
  });

  // click は押した要素と離した要素の共通の祖先に届くので、中の文字を選んで背景で
  // 離しても <dialog> に届く。
  // <dialog closedby="any"> は、Firefox と WebKit では背景をタップして閉じると、
  // そのタップが下の要素まで押してしまう（Firefox は bug 2022750）
  const pressedOnBackdropRef = useRef(false);
  const dismissible = role !== 'alertdialog';

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 背景を押して閉じるためのもの。キーボード等価操作はネイティブ modal dialog の Escape が担う
    <dialog
      aria-describedby={ariaDescribedBy}
      aria-label={label}
      aria-labelledby={ariaLabelledBy}
      className={clsx(styles.root, highContrast.edge, SIDE[side])}
      id={id}
      onClick={
        dismissible
          ? (event) => {
              const pressedOnBackdrop = pressedOnBackdropRef.current;
              pressedOnBackdropRef.current = false;
              if (pressedOnBackdrop && isOnBackdrop(event)) {
                event.currentTarget.close();
              }
            }
          : undefined
      }
      onPointerDown={
        dismissible
          ? (event) => {
              pressedOnBackdropRef.current = isOnBackdrop(event);
            }
          : undefined
      }
      ref={mergedRef}
      role={role === 'alertdialog' ? role : undefined}
    >
      <ToastLayer portalRef={dialogRef} position="absolute">
        {children}
      </ToastLayer>
    </dialog>
  );
};
