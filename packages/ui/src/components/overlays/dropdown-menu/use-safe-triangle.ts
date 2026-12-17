'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent, RefObject } from 'react';

import { fixedOriginOf } from '../_internal/fixed-origin';
import type { Point } from '../_internal/fixed-origin';
import type { Side } from '../_internal/use-list-navigation';

type Triangle = readonly [Point, Point, Point];

// 書字方向と position-try-fallbacks の反転で開く辺が変わるので、要求した
// placement ではなく、トリガーとの間がいちばん広く空いた辺を開いた辺とみなす
const openSideOf = (trigger: DOMRect, panel: DOMRect): Side => {
  const gaps: Array<[Side, number]> = [
    ['top', trigger.top - panel.bottom],
    ['right', panel.left - trigger.right],
    ['bottom', panel.top - trigger.bottom],
    ['left', trigger.left - panel.right],
  ];
  return gaps.reduce((widest, gap) => (gap[1] > widest[1] ? gap : widest))[0];
};

const safeTriangleOf = (
  pointer: Point,
  trigger: DOMRect,
  panel: DOMRect,
): Triangle | null => {
  const { top, right, bottom, left } = panel;
  switch (openSideOf(trigger, panel)) {
    case 'top':
      return pointer.y > bottom
        ? [pointer, { x: left, y: bottom }, { x: right, y: bottom }]
        : null;
    case 'right':
      return pointer.x < left
        ? [pointer, { x: left, y: top }, { x: left, y: bottom }]
        : null;
    case 'bottom':
      return pointer.y < top
        ? [pointer, { x: left, y: top }, { x: right, y: top }]
        : null;
    case 'left':
      return pointer.x > right
        ? [pointer, { x: right, y: top }, { x: right, y: bottom }]
        : null;
  }
};

const draw = (surface: HTMLElement, triangle: Triangle | null) => {
  const origin = fixedOriginOf(surface);
  const { style } = surface;
  if (triangle === null) {
    style.width = '0px';
    return;
  }
  const xs = triangle.map(({ x }) => x);
  const ys = triangle.map(({ y }) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  style.left = `${left - origin.x}px`;
  style.top = `${top - origin.y}px`;
  style.width = `${Math.max(...xs) - left}px`;
  style.height = `${Math.max(...ys) - top}px`;
  style.clipPath = `polygon(${triangle
    .map(({ x, y }) => `${x - left}px ${y - top}px`)
    .join(', ')})`;
};

/**
 * ポインタ位置と、サブメニューのトリガーに向いた辺の両端を結ぶ
 * 「safe triangle」を、トリガーの中の描画面（surfaceRef）に clip-path で描く。
 *
 * 描画面はトリガーの子なので、三角形の内側はトリガーの当たり判定として扱われ、
 * サブメニューへ斜めに移動しても途中の兄弟項目で mouseleave が発火しない。
 * ポインタが動くたびに頂点を追従させ、離れる方向に動けば三角形は狭まる。
 *
 * getBoundingClientRect（強制同期レイアウト）を pointermove の生の頻度で
 * 呼ばないよう、更新は requestAnimationFrame で 1 フレーム 1 回に間引く。
 *
 * 参考: https://ics.media/entry/260803/
 */
export const useSafeTriangle = (
  panelRef: RefObject<HTMLElement | null>,
  surfaceRef: RefObject<HTMLElement | null>,
): ((event: PointerEvent<HTMLElement>) => void) => {
  const pointerRef = useRef<{
    x: number;
    y: number;
    trigger: HTMLElement;
  } | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    },
    [],
  );

  return useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (surfaceRef.current === null) {
        return;
      }
      pointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        trigger: event.currentTarget,
      };
      if (frameRef.current !== null) {
        return;
      }
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        const pointer = pointerRef.current;
        const panel = panelRef.current;
        const surface = surfaceRef.current;
        if (!pointer || !panel || !surface) {
          return;
        }
        const panelRect = panel.getBoundingClientRect();
        if (panelRect.width === 0 && panelRect.height === 0) {
          return;
        }
        draw(
          surface,
          safeTriangleOf(
            pointer,
            pointer.trigger.getBoundingClientRect(),
            panelRect,
          ),
        );
      });
    },
    [panelRef, surfaceRef],
  );
};
