'use client';

import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { flushSync } from 'react-dom';

/**
 * 欄の属する form が reset されたときに呼ぶ。onReset はブラウザが欄を戻す前に、
 * onRestored は戻し終えたあとに届く。
 *
 * form ではなく根で聞くのは、アプリの onReset が preventDefault したかは、それが
 * 済むまで分からないため。form 属性で結ばれた form があとから現れても届く
 */
export const useFormReset = (
  ref: RefObject<{
    form: HTMLFormElement | null;
    getRootNode: () => Node;
    isConnected: boolean;
  } | null>,
  { onReset, onRestored }: { onReset?: () => void; onRestored?: () => void },
): void => {
  const handleReset = useEffectEvent(() => onReset?.());
  const handleRestored = useEffectEvent(() => onRestored?.());

  useEffect(() => {
    // 欄は先に控える。form の action が済んだあとの reset は、React が ref を
    // 付け替える途中に届き、そのとき ref は空になっている
    const field = ref.current;
    if (field === null) return;
    const root = field.getRootNode();
    // 1 つのタスクで続けて reset されると、後始末の前に次の reset が届く
    const told = new WeakSet<Event>();
    const bubbled = (event: Event) => {
      if (event.defaultPrevented || event.target !== field.form) return;
      told.add(event);
      handleReset();
    };
    // アプリが stopPropagation しても、行きには必ず届く
    const captured = (event: Event) => {
      if (event.target !== field.form) return;
      setTimeout(() => {
        // アプリの onReset が欄を外したら、戻すものはもう無い。<Activity> で
        // 隠しただけの欄は、次に見せるときのために戻す
        if (event.defaultPrevented || !field.isConnected) return;
        // onRestored は onReset の描画が済んでいる前提で、送る値を書き直す
        if (!told.has(event)) flushSync(handleReset);
        handleRestored();
      }, 0);
    };
    root.addEventListener('reset', captured, true);
    root.addEventListener('reset', bubbled);
    return () => {
      root.removeEventListener('reset', captured, true);
      root.removeEventListener('reset', bubbled);
    };
  }, [ref]);
};
