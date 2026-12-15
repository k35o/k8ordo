'use client';

import { createContext, use, useEffect, useEffectEvent, useRef } from 'react';

/** What `usePageView` hands its callback about the page the visitor was shown. */
export type PageView = {
  /**
   * The URL the page was shown at. For the document's own load it is the URL
   * the document was loaded at, so a search a script or a state update
   * rewrote afterwards is not in it.
   */
  readonly url: URL;
  /**
   * How the visitor got there: `push`, `replace` or `traverse` for a page
   * change, the document load's own kind for the first page (`reload`
   * included), and `traverse` for a document the back/forward cache brought
   * back.
   */
  readonly navigationType: NavigationType;
};

/**
 * Which showing of a page is on screen, as `useInterceptedNavigation`
 * returns it.
 */
export type Shown = {
  readonly id: number;
  // 文書の読み込みは null。サーバーの描画には聞く navigation が無いので、
  // callback を呼ぶときにブラウザの navigation.activation から埋める
  readonly page: {
    readonly url: string;
    readonly navigationType: NavigationType;
  } | null;
};

export const DOCUMENT_LOAD: Shown = { id: -1, page: null };

/**
 * Which showing of a page is on screen. The host provides what
 * `useInterceptedNavigation` returns as `shown`, beside
 * `NavigationGeneration`: it moves in the commit that puts a page change's
 * tree on screen, and not for a tree loaded again in place.
 */
export const ShownPage = createContext<Shown | null>(null);

const pageViewOf = ({ page }: Shown): PageView => {
  if (page !== null) {
    return { url: new URL(page.url), navigationType: page.navigationType };
  }
  const { activation } = navigation;
  // Navigation API の entry を持たない文書（opaque な origin）には activation が
  // 無い。そこでは遷移を横取りできず、どのページも文書の読み込みで出る
  return {
    url: new URL(activation?.entry.url ?? location.href),
    navigationType: activation?.navigationType ?? 'push',
  };
};

/**
 * Calls `callback` when the visitor is shown a page with this component on it
 * — to count a view, or to tell an analytics tool. It is not the DOM's
 * `pageshow`, which a document fires for its own load and for the
 * back/forward cache only: a page change the router renders is a view too,
 * and a navigation within a page is none. A page is shown by the
 * document's load (at hydration), by a page change (a link, a
 * `navigation.navigate()`, going back or forward to another page), and by the
 * back/forward cache bringing the document back. A navigation that keeps the
 * pathname — a search or a fragment that moved, `@k8ordo/state`'s url
 * `update()`, a page the framework renders again for its search — shows no
 * page, nor does a page change called off before its page arrived. A server
 * render calls nothing.
 *
 * It runs after the page is painted, with the new page's `<title>` in
 * place, and once per component for each page shown: in the root layout it
 * hears every page, in a page only the showings of that page. A component that
 * appears after its page was shown — under a `<Suspense>` that resolved later,
 * or opened by a button — is told about that page when it appears; Strict
 * Mode running its effects twice, or an `<Activity>` hiding and showing it
 * again, does not tell it twice.
 *
 * It needs a `<Router>` above it, or a page rendered by `@k8ordo/framework`
 * around it, and throws without one.
 */
export function usePageView(callback: (page: PageView) => void): void {
  const shown = use(ShownPage);
  if (shown === null) {
    throw new Error(
      'usePageView: no <Router> above it, and no page rendered by @k8ordo/framework around it',
    );
  }
  const show = useEffectEvent(callback);
  // Strict Mode の二重実行や <Activity> の出し直しでは effect が付け直されるが、
  // ref は同じ部品のあいだ残る。同じ表示を 2 度知らせない
  const told = useRef<number | null>(null);
  useEffect(() => {
    if (told.current === shown.id) return;
    told.current = shown.id;
    show(pageViewOf(shown));
  }, [shown]);
}
