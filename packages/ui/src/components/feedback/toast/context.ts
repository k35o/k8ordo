'use client';

import type { ReactNode } from 'react';

import { createSafeContext } from './../../../helpers/create-safe-context';
import type { Status } from './../../../types/variables';

export type ToastOptions = {
  /**
   * 自動で閉じるまでのミリ秒。`Number.POSITIVE_INFINITY` で自動クローズなし
   * （閉じるボタンでのみ閉じる）。既定は文言を 1 分に 200 語の速さで読み切る
   * 時間で、5000ms より短くはしない。
   */
  duration?: number;
  /** A link or button drawn in the toast, as `Alert`'s `action`. */
  action?: ReactNode;
};

export type ToastType = {
  id: string;
  tone: Status;
  message: string;
  duration: number;
  action?: ReactNode;
  /**
   * 開いた時点のフォーカス位置。閉じたときの返還先候補として使う。
   * 参照を握り続けて DOM のリークを起こさないよう WeakRef で持つ。
   */
  opener?: WeakRef<HTMLElement>;
};

export type ToastStore = {
  open: (tone: Status, message: string, options?: ToastOptions) => string;
  close: (id: string) => void;
  closeAll: () => void;
};

export const [ToastStoreContext, useToastStore] = createSafeContext<ToastStore>(
  'useToast: no <ToastProvider> above it',
);

export const useToast = (): ToastStore => useToastStore();
