'use client';

import { clsx } from 'clsx';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import type { FC, MouseEvent, PropsWithChildren, Ref } from 'react';

import type { ModalSide } from '../../../types/variables';
import { ToastLayer } from '../../feedback/toast/provider';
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

  // 開け閉めの途中（beforetoggle から toggle まで）は、ブラウザが向かっている
  // 状態。beforetoggle で知らせた onChange で isOpen を変えると、その描画が
  // beforetoggle の中で走り、開け閉めの途中の <dialog> をもう一度開け閉めしようと
  // する。途中は手を出さず、toggle で isOpen に合わせ直す
  const headingRef = useRef<'open' | 'closed' | null>(null);
  // isOpen に合わせたときと <Activity> で隠れたときは、自分で開け閉めしたので
  // onChange で知らせない。知らせるのはブラウザで起きた開閉だけ
  const quietRef = useRef(false);
  const drive = useCallback((dialog: HTMLDialogElement, open: boolean) => {
    if (headingRef.current !== null || dialog.open === open) {
      return;
    }
    quietRef.current = true;
    try {
      if (open) {
        dialog.showModal();
      } else {
        dialog.close();
      }
    } finally {
      quietRef.current = false;
    }
  }, []);

  // 閉じたことは beforetoggle のその場で知らせる。close や toggle は後のタスクで
  // 届くので、閉じた直後に <Activity> で隠れたときに知らせが届かない
  const handleBeforeToggle = useEffectEvent((event: ToggleEvent) => {
    headingRef.current = event.newState === 'open' ? 'open' : 'closed';
    if (!quietRef.current) {
      onChange?.(event.newState === 'open');
    }
  });
  const handleToggle = useEffectEvent((dialog: HTMLDialogElement) => {
    headingRef.current = null;
    if (isOpen !== undefined) {
      drive(dialog, isOpen);
    }
  });

  // 非制御の開閉はブラウザだけが持つ。<Activity> で隠れたときも、showModal した
  // <dialog> が文書を inert にしたまま残らないよう後始末で閉じるので、表示し直した
  // ときに開き直せるよう、閉じる直前の状態だけを覚えておく
  const reopenRef = useRef(defaultOpen ?? false);
  const reopen = useEffectEvent((dialog: HTMLDialogElement) => {
    if (isOpen === undefined && reopenRef.current) {
      drive(dialog, true);
    }
  });
  // 描いた直後に ref の showModal() で開いても beforetoggle を聞き逃さないよう、
  // commit と同時に付ける
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return undefined;
    }
    const beforeToggle = (event: ToggleEvent) => {
      handleBeforeToggle(event);
    };
    const toggle = () => {
      handleToggle(dialog);
    };
    dialog.addEventListener('beforetoggle', beforeToggle);
    dialog.addEventListener('toggle', toggle);
    reopen(dialog);
    return () => {
      dialog.removeEventListener('beforetoggle', beforeToggle);
      dialog.removeEventListener('toggle', toggle);
      headingRef.current = null;
      reopenRef.current = dialog.open;
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen !== undefined && dialog !== null) {
      drive(dialog, isOpen);
    }
  }, [isOpen, drive]);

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
