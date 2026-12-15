'use client';

import { clsx } from 'clsx';
import { startTransition, useMemo, useOptimistic } from 'react';
import type { FC, HTMLAttributes, ReactNode } from 'react';

import { createSafeContext } from '../../../helpers/create-safe-context';
import { getMessages } from '../../../i18n/current';
import { useChangeAction } from '../../_internal/change-action';
import { CopyButton } from '../../buttons/copy-button';
import { IconButton } from '../../buttons/icon-button';
import { Spinner } from '../../feedback/spinner';
import { RefreshIcon } from '../../icons/refresh';
import { ThumbsDownIcon } from '../../icons/thumbs-down';
import { ThumbsUpIcon } from '../../icons/thumbs-up';
import { StreamingCursor } from '../_internal/streaming-cursor';
import type { MessageFeedback } from '../types';

import highContrast from '../../_internal/high-contrast.module.css';
import styles from './message.module.css';

type MessageRole = 'user' | 'assistant';

const ROOT = {
  user: styles.rootUser,
  assistant: styles.rootAssistant,
} as const;

const CONTENT = {
  user: clsx(styles.contentUser, highContrast.edge),
  assistant: styles.contentAssistant,
} as const;

const ACTIONS = {
  user: styles.actionsUser,
  assistant: styles.actionsAssistant,
} as const;

const [MessageProvider, useMessageContext] = createSafeContext<{
  from: MessageRole;
}>('Message: no <Message.Root> above it');

type RootProps = {
  from: MessageRole;
  avatar?: ReactNode;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'>;

export const Root: FC<RootProps> = ({ from, avatar, children, ...rest }) => {
  const contextValue = useMemo(() => ({ from }), [from]);

  return (
    <MessageProvider value={contextValue}>
      <div {...rest} className={clsx(styles.root, ROOT[from])} data-from={from}>
        {avatar}
        <div className={clsx(styles.body, from === 'user' && styles.bodyUser)}>
          {children}
        </div>
      </div>
    </MessageProvider>
  );
};

type ContentProps = {
  isStreaming?: boolean;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'>;

export const Content: FC<ContentProps> = ({
  isStreaming = false,
  children,
  ...rest
}) => {
  const { from } = useMessageContext();

  return (
    <div {...rest} className={clsx(styles.content, CONTENT[from])}>
      {children}
      {isStreaming ? <StreamingCursor /> : null}
    </div>
  );
};

type ActionsProps = {
  label?: string;
  children: ReactNode;
};

export const Actions: FC<ActionsProps> = ({ label, children }) => {
  const messages = getMessages();
  const { from } = useMessageContext();

  return (
    <div
      aria-label={label ?? messages.messageActions}
      className={clsx(styles.actions, ACTIONS[from])}
      role="group"
    >
      {children}
    </div>
  );
};

type ActionProps = {
  label: string;
  action?: () => void | Promise<void>;
  disabled?: boolean;
  children: ReactNode;
};

export const Action: FC<ActionProps> = ({
  label,
  action,
  disabled,
  children,
}) => (
  <IconButton action={action} disabled={disabled} label={label} size="sm">
    {children}
  </IconButton>
);

type CopyProps = {
  value: string;
  label?: string;
};

export const Copy: FC<CopyProps> = ({ value, label }) => (
  <CopyButton iconOnly label={label} size="sm" value={value} />
);

type RegenerateProps = {
  action: () => void | Promise<void>;
  label?: string;
  disabled?: boolean;
};

export const Regenerate: FC<RegenerateProps> = ({
  action,
  label,
  disabled,
}) => {
  const messages = getMessages();

  return (
    <Action
      action={action}
      disabled={disabled}
      label={label ?? messages.regenerate}
    >
      <RefreshIcon size="sm" />
    </Action>
  );
};

type FeedbackBaseProps = {
  /**
   * Called in a transition with the rating the user gave, or `''` when they
   * took it back. The buttons show it at once and, until a returned promise
   * settles, the pressed one shows a spinner and ignores presses, and the
   * other one is disabled.
   */
  changeAction?: (value: MessageFeedback | '') => void | Promise<void>;
};

type ControlledFeedbackProps = {
  value: MessageFeedback | '';
  defaultValue?: never;
};

type UncontrolledFeedbackProps = {
  defaultValue?: MessageFeedback | '';
  value?: never;
};

type FeedbackProps = FeedbackBaseProps &
  (ControlledFeedbackProps | UncontrolledFeedbackProps);

export const Feedback: FC<FeedbackProps> = ({
  value,
  defaultValue = '',
  changeAction,
}) => {
  const messages = getMessages();
  const rating = useChangeAction<MessageFeedback | ''>({
    value,
    defaultValue,
    changeAction,
  });
  const feedback = rating.value;
  // 待つ間はもう一方だけを disabled にする。押した方を disabled にすると、
  // Chromium がフォーカスを body へ落とす
  const [pressed, setPressed] = useOptimistic<MessageFeedback | null>(null);

  const toggle = (next: MessageFeedback) => {
    if (rating.busy) return;
    startTransition(() => {
      setPressed(next);
      return rating.run(feedback === next ? '' : next);
    });
  };
  const waitsOn = (button: MessageFeedback) =>
    rating.busy && pressed === button;

  return (
    <>
      <IconButton
        aria-pressed={feedback === 'positive'}
        disabled={rating.busy && pressed !== 'positive'}
        variant={feedback === 'positive' ? 'solid' : 'skeleton'}
        label={messages.feedbackPositive}
        onClick={() => {
          toggle('positive');
        }}
        size="sm"
      >
        {waitsOn('positive') ? (
          <Spinner size="sm" />
        ) : (
          <span className={clsx(feedback === 'positive' && styles.selected)}>
            <ThumbsUpIcon size="sm" />
          </span>
        )}
      </IconButton>
      <IconButton
        aria-pressed={feedback === 'negative'}
        disabled={rating.busy && pressed !== 'negative'}
        variant={feedback === 'negative' ? 'solid' : 'skeleton'}
        label={messages.feedbackNegative}
        onClick={() => {
          toggle('negative');
        }}
        size="sm"
      >
        {waitsOn('negative') ? (
          <Spinner size="sm" />
        ) : (
          <span className={clsx(feedback === 'negative' && styles.selected)}>
            <ThumbsDownIcon size="sm" />
          </span>
        )}
      </IconButton>
    </>
  );
};
