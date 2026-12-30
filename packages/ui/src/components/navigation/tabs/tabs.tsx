'use client';

import { clsx } from 'clsx';
import {
  useCallback,
  useDeferredValue,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
} from 'react';
import type { FC, KeyboardEvent, PropsWithChildren, RefObject } from 'react';

import { useChangeAction } from '../../_internal/change-action';
import {
  arrowKeyOf,
  compareDocumentOrder,
  oppositeOf,
  readFlow,
} from '../../_internal/flow';
import type { Side } from '../../_internal/flow';
import { createSafeContext } from './../../../helpers/create-safe-context';
import { useWritingMode } from './../../../hooks/writing-mode';

import focusRing from '../../_internal/focus-ring.module.css';
import motion from './tabs-motion.module.css';
import styles from './tabs.module.css';

type Direction = 'forward' | 'backward';

type TabsContext = {
  rootId: string;
  selectedId: string;
  shownId: string;
  /** 行が進む向き。後ろのタブがある側で、そのパネルもここから入る */
  inlineEnd: Side;
  select: (id: string, direction: Direction) => void;
};

// 書字方向の切り替えを知らせるイベントは無いので、useWritingMode と同じく
// 要素の論理サイズの変化を描き直すきっかけにする
const useInlineEnd = (element: Element | null): Side => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (element === null) {
        return () => undefined;
      }
      const observer = new ResizeObserver(onChange);
      observer.observe(element);
      return () => {
        observer.disconnect();
      };
    },
    [element],
  );
  return useSyncExternalStore(
    subscribe,
    () => (element === null ? 'right' : readFlow(element).inlineEnd),
    () => 'right',
  );
};

const [TabsProvider, useTabsState] = createSafeContext<TabsContext>(
  'Tabs: no <Tabs.Root> above it',
);

type RootProps = PropsWithChildren<
  {
    /**
     * Called in a transition with the tab the user selected, tagged with
     * `addTransitionType`: `tabs`, and `tabs-forward` or `tabs-backward` by
     * where the tab sits against the one it replaces. The tab shows it at once
     * and, until a returned promise settles, the tab list sets `aria-busy` and
     * ignores further selecting.
     */
    changeAction?: (id: string) => void | Promise<void>;
  } & (
    | { selectedId: string; defaultSelectedId?: never }
    | { defaultSelectedId: string; selectedId?: never }
  )
>;

export const Root: FC<RootProps> = ({
  defaultSelectedId,
  selectedId,
  changeAction,
  children,
}) => {
  const selection = useChangeAction({
    value: selectedId,
    defaultValue: defaultSelectedId ?? '',
    changeAction,
  });
  // パネルは選択の遅延値で描く。選択が同期の更新（外部ストアの値）で来ても、
  // パネルの入れ替わりは後回しの描画になり、<ViewTransition> の動きと
  // suspend 中の前のパネルの保持が効く
  const shownId = useDeferredValue(selection.value);
  const rootId = useId();
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const inlineEnd = useInlineEnd(root);
  const { change } = selection;
  const contextValue = useMemo<TabsContext>(
    () => ({
      rootId,
      selectedId: selection.value,
      shownId,
      inlineEnd,
      select: (id, direction) => {
        change(id, ['tabs', `tabs-${direction}`]);
      },
    }),
    [rootId, selection.value, shownId, inlineEnd, change],
  );

  return (
    <TabsProvider value={contextValue}>
      <div
        aria-busy={selection.busy || undefined}
        className={styles.root}
        ref={setRoot}
      >
        {children}
      </div>
    </TabsProvider>
  );
};

const [TabsListProvider, useTabsListState] = createSafeContext<{
  tabsRef: RefObject<Map<string, HTMLDivElement>>;
}>('Tabs: no <Tabs.List> above it');

export const List: FC<
  PropsWithChildren<{
    label: string;
  }>
> = ({ label, children }) => {
  const { rootId } = useTabsState();
  const tabsRef = useRef(new Map<string, HTMLDivElement>());
  const [tablist, setTablist] = useState<HTMLDivElement | null>(null);
  const writingMode = useWritingMode(tablist);
  const listContextValue = useMemo(() => ({ tabsRef }), []);
  return (
    <div
      aria-label={label}
      aria-orientation={writingMode === 'vertical' ? 'vertical' : 'horizontal'}
      className={styles.list}
      id={`${rootId}-tablist`}
      ref={setTablist}
      role="tablist"
    >
      <TabsListProvider value={listContextValue}>{children}</TabsListProvider>
      <div aria-hidden="true" className={styles.indicator} />
    </div>
  );
};

const byDocumentOrder = (
  [, a]: [string, HTMLElement],
  [, b]: [string, HTMLElement],
): number => compareDocumentOrder(a, b);

export const Tab: FC<PropsWithChildren<{ id: string }>> = ({
  id,
  children,
}) => {
  const { rootId, selectedId, shownId, select } = useTabsState();
  const { tabsRef } = useTabsListState();

  const selectTab = (targetId: string) => {
    if (targetId === selectedId) {
      return;
    }
    const order = [...tabsRef.current]
      .toSorted(byDocumentOrder)
      .map(([tabId]) => tabId);
    select(
      targetId,
      order.indexOf(targetId) < order.indexOf(selectedId)
        ? 'backward'
        : 'forward',
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tabs = [...tabsRef.current].toSorted(byDocumentOrder);
    const index = tabs.findIndex(([tabId]) => tabId === id);
    const { inlineEnd } = readFlow(event.currentTarget);
    const target = {
      [arrowKeyOf(oppositeOf(inlineEnd))]:
        (index - 1 + tabs.length) % tabs.length,
      [arrowKeyOf(inlineEnd)]: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    const entry = target === undefined ? undefined : tabs[target];
    if (entry === undefined) {
      return;
    }
    event.preventDefault();
    const [targetId, targetElement] = entry;
    if (targetId === id) {
      return;
    }
    // 選択を effect で追ってフォーカスを移すと遅れる。パネルの入れ替わりは
    // <ViewTransition> で animate し、React はそれが終わるまで effect を走らせず、
    // その間に押したキーが元のタブに届いて取りこぼす
    targetElement.focus();
    selectTab(targetId);
  };

  return (
    <div
      aria-controls={shownId === id ? `${rootId}-panel-${id}` : undefined}
      aria-selected={selectedId === id}
      className={clsx(
        styles.tab,
        selectedId !== id && styles.unselected,
        focusRing.ring,
      )}
      id={`${rootId}-tab-${id}`}
      onClick={() => {
        selectTab(id);
      }}
      onKeyDown={handleKeyDown}
      ref={(element) => {
        if (element === null) {
          tabsRef.current.delete(id);
          return;
        }
        tabsRef.current.set(id, element);
      }}
      role="tab"
      tabIndex={selectedId === id ? 0 : -1}
    >
      {children}
    </div>
  );
};

const MOTION = {
  right: {
    forward: { enter: motion.enterFromRight, exit: motion.exitToLeft },
    backward: { enter: motion.enterFromLeft, exit: motion.exitToRight },
  },
  left: {
    forward: { enter: motion.enterFromLeft, exit: motion.exitToRight },
    backward: { enter: motion.enterFromRight, exit: motion.exitToLeft },
  },
  bottom: {
    forward: { enter: motion.enterFromBelow, exit: motion.exitToAbove },
    backward: { enter: motion.enterFromAbove, exit: motion.exitToBelow },
  },
  top: {
    forward: { enter: motion.enterFromAbove, exit: motion.exitToBelow },
    backward: { enter: motion.enterFromBelow, exit: motion.exitToAbove },
  },
} as const;

export const Panel: FC<PropsWithChildren<{ id: string }>> = ({
  id,
  children,
}) => {
  const { rootId, shownId, inlineEnd } = useTabsState();

  if (shownId !== id) {
    return null;
  }

  const { forward, backward } = MOTION[inlineEnd];
  // 動くのは Tabs が付けた種類の transition の入退場だけ。default="none" で
  // パネルの中の transition（Button の action など）を、種類で絞って
  // ページの移動（router の navigation-*）を拾わない
  return (
    <ViewTransition
      default="none"
      enter={{
        'tabs-forward': forward.enter,
        'tabs-backward': backward.enter,
        default: 'none',
      }}
      exit={{
        'tabs-forward': forward.exit,
        'tabs-backward': backward.exit,
        default: 'none',
      }}
    >
      <div
        aria-labelledby={`${rootId}-tab-${id}`}
        className={clsx(styles.panel, focusRing.ring)}
        id={`${rootId}-panel-${id}`}
        role="tabpanel"
      >
        {children}
      </div>
    </ViewTransition>
  );
};
