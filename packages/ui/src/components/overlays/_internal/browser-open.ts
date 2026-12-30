'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';

const isOpenNow = (element: HTMLElement): boolean =>
  element.matches(':popover-open, dialog[open]');

/**
 * popover と <dialog> の開閉をブラウザに持たせたまま、`isOpen` に合わせ、
 * ブラウザで起きた開閉を `onChange` で知らせる。
 */
export const useBrowserOpen = <T extends HTMLElement>(
  ref: RefObject<T | null>,
  {
    isOpen,
    defaultOpen,
    onChange,
    show,
    hide,
    onBeforeToggle,
    onCleanup,
  }: {
    isOpen: boolean | undefined;
    defaultOpen: boolean;
    onChange: ((isOpen: boolean) => void) | undefined;
    /** 閉じている要素にだけ呼ぶ */
    show: (element: T) => void;
    /** 開いている要素にだけ呼ぶ */
    hide: (element: T) => void;
    /** `isOpen` に合わせたときも含めて、開け閉めのたびに `onChange` より先に呼ぶ */
    onBeforeToggle?: (element: T, isOpening: boolean) => void;
    /** 外れるときと <Activity> で隠れるときに、開いている要素を閉じる前に呼ぶ */
    onCleanup?: () => void;
  },
): void => {
  // 開け閉めの途中（beforetoggle から toggle まで）のあいだ立てる。beforetoggle で
  // 知らせた onChange で isOpen を変えると、その描画が beforetoggle の中で走り、
  // 開け閉めの途中の要素をもう一度開け閉めしようとして、popover では
  // InvalidStateError になる。途中は手を出さず、toggle で isOpen に合わせ直す
  const togglingRef = useRef(false);
  // isOpen に合わせたときと <Activity> で隠れたときは、自分で開け閉めしたので
  // onChange で知らせない。知らせるのはブラウザで起きた開閉だけ
  const quietRef = useRef(false);
  const drive = useEffectEvent((open: boolean) => {
    const element = ref.current;
    if (
      element === null ||
      togglingRef.current ||
      isOpenNow(element) === open
    ) {
      return;
    }
    quietRef.current = true;
    try {
      if (open) {
        show(element);
      } else {
        hide(element);
      }
    } finally {
      quietRef.current = false;
    }
  });

  // 閉じたことは beforetoggle のその場で知らせる。close や toggle は後のタスクで
  // 届くので、閉じた直後に <Activity> で隠れたときに知らせが届かない
  const handleBeforeToggle = useEffectEvent(
    (element: T, isOpening: boolean) => {
      togglingRef.current = true;
      onBeforeToggle?.(element, isOpening);
      if (!quietRef.current) {
        onChange?.(isOpening);
      }
    },
  );
  const handleToggle = useEffectEvent(() => {
    togglingRef.current = false;
    if (isOpen !== undefined) {
      drive(isOpen);
    }
  });

  // 非制御の開閉はブラウザだけが持つ。<Activity> で隠れたときも、showModal した
  // <dialog> が文書を inert にしたまま残らないよう後始末で閉じるので、表示し直した
  // ときに開き直せるよう、閉じる直前の状態だけを覚えておく
  const reopenRef = useRef(defaultOpen);
  const reopen = useEffectEvent(() => {
    if (isOpen === undefined && reopenRef.current) {
      drive(true);
    }
  });
  const cleanUp = useEffectEvent((element: T) => {
    togglingRef.current = false;
    onCleanup?.();
    reopenRef.current = isOpenNow(element);
    if (reopenRef.current) {
      hide(element);
    }
  });
  // 描いた直後に、ref の showModal() や ContextMenu を開く右クリックで開いても
  // beforetoggle を聞き逃さないよう、commit と同時に付ける
  useLayoutEffect(() => {
    const element = ref.current;
    if (element === null) {
      return undefined;
    }
    const beforeToggle = (event: ToggleEvent) => {
      handleBeforeToggle(element, event.newState === 'open');
    };
    const toggle = () => {
      handleToggle();
    };
    element.addEventListener('beforetoggle', beforeToggle);
    element.addEventListener('toggle', toggle);
    reopen();
    return () => {
      element.removeEventListener('beforetoggle', beforeToggle);
      element.removeEventListener('toggle', toggle);
      cleanUp(element);
    };
  }, [ref]);

  useEffect(() => {
    if (isOpen !== undefined) {
      drive(isOpen);
    }
  }, [isOpen]);
};
