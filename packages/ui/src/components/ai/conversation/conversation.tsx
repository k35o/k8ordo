'use client';

import { clsx } from 'clsx';
import { useCallback, useMemo, useState } from 'react';
import type { FC, ReactNode } from 'react';

import { createSafeContext } from '../../../helpers/create-safe-context';
import { getMessages } from '../../../i18n/current';
import { InView } from '../../_internal/in-view';
import { ChevronDownIcon } from '../../icons/chevron-down';

import focusRing from '../../_internal/focus-ring.module.css';
import styles from './conversation.module.css';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const [ConversationProvider, useConversationContext] = createSafeContext<{
  isAtBottom: boolean;
  scrollToBottom: (behavior?: ScrollBehavior) => void;
  viewport: HTMLDivElement | null;
  setViewport: (el: HTMLDivElement | null) => void;
  updateAtBottom: (next: boolean) => void;
}>('Conversation: no <Conversation.Root> above it');

export const Root: FC<{ children: ReactNode }> = ({ children }) => {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = 'smooth') => {
      if (!viewport) {
        return;
      }
      // 原点は下端（column-reverse）なので、下端は 0
      viewport.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'instant' : behavior,
      });
    },
    [viewport],
  );

  const contextValue = useMemo(
    () => ({
      isAtBottom,
      scrollToBottom,
      viewport,
      setViewport,
      updateAtBottom: setIsAtBottom,
    }),
    [isAtBottom, scrollToBottom, viewport],
  );

  return (
    <ConversationProvider value={contextValue}>
      <div className={styles.root}>{children}</div>
    </ConversationProvider>
  );
};

type MessagesProps = {
  label?: string;
  isStreaming?: boolean;
  children: ReactNode;
};

export const Messages: FC<MessagesProps> = ({
  label,
  isStreaming = false,
  children,
}) => {
  const messages = getMessages();
  const { viewport, setViewport, updateAtBottom } = useConversationContext();

  return (
    <div
      aria-busy={isStreaming}
      aria-label={label ?? messages.chat}
      aria-live="polite"
      className={clsx(styles.messages, focusRing.ringNoBorder)}
      ref={setViewport}
      role="log"
      // スクロール領域をキーボードでも操作できるようフォーカスを許可する
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
    >
      <div className={styles.list}>
        {children}
        <InView
          onChange={updateAtBottom}
          root={viewport}
          rootMargin="0px 0px 24px 0px"
        >
          <div aria-hidden className={styles.sentinel} />
        </InView>
      </div>
    </div>
  );
};

export const ScrollButton: FC<{ label?: string }> = ({ label }) => {
  const messages = getMessages();
  const { isAtBottom, scrollToBottom } = useConversationContext();

  if (isAtBottom) {
    return null;
  }

  return (
    <button
      aria-label={label ?? messages.scrollToLatest}
      className={styles.scrollButton}
      onClick={() => {
        scrollToBottom('smooth');
      }}
      type="button"
    >
      <ChevronDownIcon size="sm" />
    </button>
  );
};
