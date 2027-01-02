'use client';

import { useEffect, useEffectEvent, useRef } from 'react';
import type { FC, ReactNode } from 'react';

import { Alert } from '../alert';
import type { Status } from './../../../types/variables';

type ToastProps = {
  tone: Status;
  message: string;
  duration: number;
  action?: ReactNode;
  isPaused?: boolean;
  onClose: () => void;
};

export const Toast: FC<ToastProps> = ({
  tone,
  message,
  duration,
  action,
  isPaused = false,
  onClose,
}) => {
  const close = useEffectEvent(onClose);

  // 一時停止をまたいで残り時間を持ち越すため、経過分を都度差し引く
  const remainingRef = useRef(duration);

  useEffect(() => {
    if (isPaused || !Number.isFinite(remainingRef.current)) {
      return undefined;
    }
    // 測るのは経過だけなので、OS の時刻合わせで前後しない performance.now を使う
    const startedAt = performance.now();
    const timeoutId = window.setTimeout(() => {
      close();
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timeoutId);
      remainingRef.current -= performance.now() - startedAt;
    };
  }, [isPaused]);

  return (
    <Alert
      action={action}
      aria-atomic
      message={message}
      onClose={onClose}
      tone={tone}
    />
  );
};
