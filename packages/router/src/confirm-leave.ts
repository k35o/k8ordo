'use client';

import { DOCUMENT_HAND_OVER } from '@k8ordo/contracts';
import { useEffect } from 'react';

// 値でなく箱を入れる。同じ文を渡した 2 つの部品の片方が消えても、もう片方は残る
const asking = new Set<{ readonly message: string }>();
// 次の beforeunload が、訪問者に聞かなくてよい文書の読み込みのものか
let settled = false;

const onBeforeUnload = (event: BeforeUnloadEvent): void => {
  // 使ったら戻す。読み込みがダウンロードに終わって文書が残ると、次に閉じるときは聞く
  if (settled) settled = false;
  else event.preventDefault();
};

const followsLink = ({ sourceElement }: NavigateEvent): boolean =>
  sourceElement?.matches('a, area') === true;

/** Forgets what the last navigation decided. Called as each one starts. */
export const startLeaving = (): void => {
  settled = false;
};

/**
 * Notes that a navigation is the browser's to finish. One the code asked for,
 * a submitted form, or a page change the visitor already agreed to unloads the
 * document without the browser asking.
 */
export const leaveToBrowser = (event: NavigateEvent): void => {
  if (event.destination.sameDocument || event.downloadRequest !== null) return;
  settled =
    event.info === DOCUMENT_HAND_OVER ||
    ((event.navigationType === 'push' || event.navigationType === 'replace') &&
      !followsLink(event));
};

/**
 * Asks the visitor whether a page change may take the page off the screen,
 * and stops the navigation when they stay.
 */
export const staysOnPage = (event: NavigateEvent): boolean => {
  if (asking.size === 0 || !event.cancelable) return false;
  // 戻る・進むは、コードからのものも聞く。WebKit は戻るボタンの遷移も
  // userInitiated を false にするので、どちらから来たか見分けられない
  if (event.navigationType !== 'traverse' && !followsLink(event)) return false;
  const messages = new Set(Array.from(asking, ({ message }) => message));
  // oxlint-disable-next-line eslint/no-alert -- a navigation can be cancelled only inside its own event, and only confirm() answers there
  if (window.confirm([...messages].join('\n'))) return false;
  event.preventDefault();
  return true;
};

/**
 * Asks before the visitor leaves the page, for as long as `message` is not
 * `null`: `useConfirmLeave(form.isDirty ? 'Leave without saving?' : null)`.
 *
 * A link, and going back or forward, ask with `message`. Closing the tab, a
 * reload and a move to another site ask in the browser's own words, which no
 * page can change. A move the code makes with `navigation.navigate()`, a
 * `redirect()` after an action included, and a submitted form do not ask.
 */
export function useConfirmLeave(message: string | null): void {
  if (message === '') {
    throw new TypeError(
      'useConfirmLeave: the message is empty. Pass the question to ask, or null when there is nothing to lose',
    );
  }
  useEffect(() => {
    if (message === null) return;
    const entry = { message };
    // beforeunload は iOS の Safari に無く、Baseline に入っていない。閉じるときに聞く方法は
    // ほかに無いので使い、無いブラウザでは聞かずに閉じる
    // 聞くことがある間だけ登録する。beforeunload を聞くページを Firefox は bfcache に入れない
    if (asking.size === 0) {
      window.addEventListener('beforeunload', onBeforeUnload);
    }
    asking.add(entry);
    return () => {
      asking.delete(entry);
      if (asking.size === 0) {
        window.removeEventListener('beforeunload', onBeforeUnload);
      }
    };
  }, [message]);
}
