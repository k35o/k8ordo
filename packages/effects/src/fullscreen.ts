'use client';

/* oxlint-disable k8ordo/no-limited-availability --
   iPhone の Safari には requestFullscreen と exitFullscreen が無い。そこでは
   値が false のままで、setFullscreen(true) が reject する */

import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void): (() => void) => {
  const controller = new AbortController();
  document.addEventListener('fullscreenchange', onChange, {
    signal: controller.signal,
  });
  return () => {
    controller.abort();
  };
};
const isFullscreen = (): boolean => document.fullscreenElement !== null;
const notFullscreen = (): boolean => false;

const setFullscreen = async (fullscreen: boolean): Promise<void> => {
  const root = document.documentElement;
  if (fullscreen) {
    if (document.fullscreenElement === root) return;
    await root.requestFullscreen();
    return;
  }
  // 全画面でないときの exitFullscreen() は TypeError で拒まれる
  if (document.fullscreenElement === null) return;
  await document.exitFullscreen();
};

/**
 * Whether the document shows an element fullscreen, and a setter that puts
 * the whole page (`<html>`) fullscreen with `true` and leaves with `false`.
 *
 * The setter returns the browser's promise: it rejects when the browser
 * refuses, as it does outside a click or a key press. `false` on the server
 * and while hydrating.
 */
export const useFullscreen = (): [
  boolean,
  (fullscreen: boolean) => Promise<void>,
] => [
  useSyncExternalStore(subscribe, isFullscreen, notFullscreen),
  setFullscreen,
];
