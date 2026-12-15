'use client';

import { clsx } from 'clsx';
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { FC, PropsWithChildren, RefObject } from 'react';
import { createPortal } from 'react-dom';

import { getMessages } from '../../../i18n/current';
import type { Status } from './../../../types/variables';
import { ToastStoreContext } from './context';
import type { ToastOptions, ToastType } from './context';
import { durationFor } from './duration';
import { Toast } from './toast';

import styles from './provider.module.css';

const MAX_TOAST_COUNT = 5;

const POSITION = { fixed: styles.fixed, absolute: styles.absolute } as const;

/** 差し替えを通知する相手がいない外部値のための、何もしない購読。 */
const subscribeNever = (): (() => void) => () => {
  // 通知は起きない
};

const subscribeVisibility = (onChange: () => void): (() => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
  };
};

const isDocumentHidden = (): boolean => document.visibilityState === 'hidden';

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

type ToastState = {
  toasts: ToastType[];
  // 閉じ演出中(高さ 0 へ畳む transition 中)のトースト。畳み終えたら除去する
  closingIds: string[];
  isHovered: boolean;
  isFocused: boolean;
};

// 上限超過分を最古から追い出す。ホバー/フォーカス中は保留し、一時停止が
// 解けた時点で改めて捌く（読んでいる最中・操作している最中のトーストが
// inert 化されてフォーカスごと消えるのを防ぐため）
const enforceLimit = (state: ToastState): ToastState => {
  if (state.isHovered || state.isFocused) {
    return state;
  }
  const active = state.toasts.filter(
    (toast) => !state.closingIds.includes(toast.id),
  );
  const overflow = active.length - MAX_TOAST_COUNT;
  if (overflow <= 0) {
    return state;
  }
  return {
    ...state,
    closingIds: [
      ...state.closingIds,
      ...active.slice(0, overflow).map((toast) => toast.id),
    ],
  };
};

const ToastItem: FC<
  PropsWithChildren<{
    id: string;
    isClosing: boolean;
    onExited: () => void;
  }>
> = ({ id, isClosing, onExited, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const exited = useEffectEvent(onExited);

  // 取り消された transition の finished は reject される。そのときも畳む途中の
  // 見た目はもう残らないので、all でなく allSettled で待って外す
  useEffect(() => {
    const item = ref.current;
    if (!isClosing || item === null) {
      return;
    }
    void Promise.allSettled(
      item.getAnimations().map((animation) => animation.finished),
    ).then(() => {
      exited();
    });
  }, [isClosing]);

  return (
    <div
      className={styles.item}
      data-closing={isClosing || undefined}
      data-toast-id={id}
      // 閉じ演出中は不可視のままフォーカス可能な要素が残らないようにする
      inert={isClosing || undefined}
      ref={ref}
    >
      <div className={styles.itemContent}>
        {/* 読み上げは Alert 自身の role(status / alert)に一本化する */}
        <div className={styles.enter}>{children}</div>
      </div>
    </div>
  );
};

/**
 * The toasts of one layer. `Modal` opens its own inside its `<dialog>`, which
 * the top layer would otherwise cover; the application's is `ToastProvider`.
 */
export const ToastLayer: FC<
  PropsWithChildren<{
    portalRef?: RefObject<HTMLElement | null>;
    position?: 'fixed' | 'absolute';
  }>
> = ({ children, portalRef = null, position = 'fixed' }) => {
  const messages = getMessages();
  const [state, setState] = useState<ToastState>({
    toasts: [],
    closingIds: [],
    isHovered: false,
    isFocused: false,
  });
  const viewportRef = useRef<HTMLElement | null>(null);
  // 閉じ演出中のトーストは祖先が inert になり、ブラウザが強制的に blur するため
  // activeElement からは追えない。focusin の時点でどのトーストにいたかを控える
  const focusedToastIdRef = useRef<string | null>(null);

  // フォーカスを持っていたトーストが閉じ始めたら、フォーカスを返す
  useEffect(() => {
    const closedId = focusedToastIdRef.current;
    const viewport = viewportRef.current;
    if (
      closedId === null ||
      viewport === null ||
      !state.closingIds.includes(closedId)
    ) {
      return;
    }
    focusedToastIdRef.current = null;

    const focusIfPossible = (element: HTMLElement | null | undefined) => {
      if (element === null || element === undefined || !element.isConnected) {
        return false;
      }
      element.focus();
      return viewport.ownerDocument.activeElement === element;
    };

    for (const item of viewport.querySelectorAll<HTMLElement>(
      '[data-toast-id]:not([data-closing])',
    )) {
      if (
        focusIfPossible(item.querySelector<HTMLElement>(FOCUSABLE_SELECTOR))
      ) {
        return;
      }
    }
    const opener = state.toasts
      .find((toast) => toast.id === closedId)
      ?.opener?.deref();
    if (focusIfPossible(opener)) {
      return;
    }
    viewport.focus();
  }, [state.closingIds, state.toasts]);

  const store = useMemo(
    () => ({
      open: (tone: Status, message: string, options?: ToastOptions) => {
        // updater は StrictMode で二重実行されうるので、非決定的な ID 生成は外で行う
        const id = crypto.randomUUID();
        const { activeElement } = document;
        const opener =
          activeElement instanceof HTMLElement &&
          activeElement !== document.body
            ? new WeakRef(activeElement)
            : undefined;
        setState((prev) =>
          enforceLimit({
            ...prev,
            toasts: [
              ...prev.toasts,
              {
                id,
                tone,
                message,
                duration: options?.duration ?? durationFor(message),
                action: options?.action,
                opener,
              },
            ],
          }),
        );
        return id;
      },
      close: (id: string) => {
        setState((prev) =>
          prev.closingIds.includes(id)
            ? prev
            : { ...prev, closingIds: [...prev.closingIds, id] },
        );
      },
      closeAll: () => {
        setState((prev) => ({
          ...prev,
          closingIds: prev.toasts.map((toast) => toast.id),
        }));
      },
    }),
    [],
  );

  const remove = (id: string) => {
    setState((prev) => ({
      ...prev,
      toasts: prev.toasts.filter((toast) => toast.id !== id),
      closingIds: prev.closingIds.filter((closingId) => closingId !== id),
    }));
  };
  const setHovered = (isHovered: boolean) => {
    setState((prev) =>
      prev.isHovered === isHovered
        ? prev
        : enforceLimit({ ...prev, isHovered }),
    );
  };
  const setFocused = (isFocused: boolean) => {
    setState((prev) =>
      prev.isFocused === isFocused
        ? prev
        : enforceLimit({ ...prev, isFocused }),
    );
  };

  // portalRef.current も document.body もレンダー中には読めない(SSR では存在せず、
  // ref はマウントまで埋まらない)。useSyncExternalStore はまさに「レンダーの外に
  // ある値」を読むための API で、サーバでは null、マウント後の再読み取りで実体を返す。
  // 購読はしない: 差し替えの通知元がないのは state に移していた頃と同じ。
  const container = useSyncExternalStore(
    subscribeNever,
    () => portalRef?.current ?? document.body,
    () => null,
  );
  const isHidden = useSyncExternalStore(
    subscribeVisibility,
    isDocumentHidden,
    () => false,
  );
  const isPaused = state.isHovered || state.isFocused || isHidden;

  return (
    <ToastStoreContext value={store}>
      {children}
      {container
        ? createPortal(
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- WCAG 2.2.1 のためホバー/フォーカス中は自動クローズのタイマーを止める
            <section
              // 空の間は名前を付けず region ランドマークにしない（複数 Provider の
              // 共存時に同名ランドマークが重複して axe の landmark-unique に反するため）
              aria-label={
                state.toasts.length > 0 ? messages.toastRegion : undefined
              }
              className={clsx(styles.viewport, POSITION[position])}
              onBlur={(event) => {
                if (event.currentTarget.contains(event.relatedTarget)) {
                  return;
                }
                setFocused(false);
                // 閉じ演出中(inert)の要素からの blur はブラウザによる強制 blur。
                // 返還先を決めるまでフォーカス位置を捨てない
                if (event.target.closest('[data-closing]') === null) {
                  focusedToastIdRef.current = null;
                }
              }}
              onFocus={(event) => {
                const item =
                  event.target.closest<HTMLElement>('[data-toast-id]');
                focusedToastIdRef.current = item?.dataset.toastId ?? null;
                // 返還先の最終手段である viewport 自身へのフォーカスでは止めない
                setFocused(item !== null);
              }}
              onPointerEnter={() => {
                setHovered(true);
              }}
              onPointerLeave={() => {
                setHovered(false);
              }}
              ref={viewportRef}
              tabIndex={-1}
            >
              {state.toasts.map((toast) => (
                <ToastItem
                  id={toast.id}
                  isClosing={state.closingIds.includes(toast.id)}
                  key={toast.id}
                  onExited={() => {
                    remove(toast.id);
                  }}
                >
                  <Toast
                    action={toast.action}
                    duration={toast.duration}
                    isPaused={isPaused}
                    message={toast.message}
                    onClose={() => {
                      store.close(toast.id);
                    }}
                    tone={toast.tone}
                  />
                </ToastItem>
              ))}
            </section>,
            container,
          )
        : null}
    </ToastStoreContext>
  );
};

export const ToastProvider: FC<PropsWithChildren> = ({ children }) => (
  <ToastLayer>{children}</ToastLayer>
);
