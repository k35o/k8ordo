'use client';

import { useId } from 'react';
import type { FC, PropsWithChildren, ReactNode, Ref } from 'react';

import type { DialogSide } from '../../../types/variables';
import { ModalHeader } from '../_internal/modal-header';
import { Modal } from '../modal';
import type { ModalTriggerProps } from '../modal';

import styles from './dialog.module.css';

export type DialogTriggerProps = ModalTriggerProps;

type Props = PropsWithChildren<
  (
    | {
        /** The heading (`h2`) drawn with a close button. It names the dialog. */
        title: ReactNode;
        label?: never;
      }
    | {
        /** The dialog's name when it draws no heading. */
        label: string;
        title?: never;
      }
  ) &
    (
      | {
          isOpen: boolean;
          defaultOpen?: never;
          renderTrigger?: never;
        }
      | {
          isOpen?: undefined;
          defaultOpen?: boolean;
          /**
           * The button that opens the dialog, drawn just before it. Spread the
           * props onto a `<button>` (or `Button`): they open the dialog with
           * `command="show-modal"`, so it opens before hydration and without
           * JavaScript. Not with `isOpen`, which only its owner changes.
           */
          renderTrigger?: (props: DialogTriggerProps) => ReactNode;
        }
    ) & {
      side?: DialogSide;
      role?: 'dialog' | 'alertdialog';
      /** Drawn above the children; the only text the dialog is described by. */
      description?: ReactNode;
      /**
       * Called with what the browser did: `false` when the dialog closes
       * (Escape, the close button, a press outside it), `true` when its
       * trigger or `showModal()` opens it. Never called when `isOpen` changes
       * or an `<Activity>` hides it. With `isOpen`, a change it does not take
       * up is undone.
       */
      onChange?: (isOpen: boolean) => void;
      ref?: Ref<HTMLDialogElement>;
    }
>;

export const Dialog: FC<Props> = ({
  title,
  label,
  side = 'center',
  role,
  description,
  isOpen,
  renderTrigger,
  defaultOpen,
  onChange,
  ref,
  children,
}) => {
  const id = useId();
  const dialogId = `${id}-dialog`;
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;

  return (
    <>
      {renderTrigger?.({ command: 'show-modal', commandfor: dialogId })}
      <Modal
        aria-describedby={description === undefined ? undefined : descriptionId}
        aria-labelledby={title === undefined ? undefined : titleId}
        defaultOpen={defaultOpen}
        id={dialogId}
        isOpen={isOpen}
        label={label}
        onChange={onChange}
        ref={ref}
        role={role}
        side={side}
      >
        {title === undefined ? null : (
          <ModalHeader
            closeSide="right"
            dialogId={dialogId}
            title={title}
            titleId={titleId}
          />
        )}
        <div className={styles.content}>
          {description === undefined ? null : (
            <div className={styles.description} id={descriptionId}>
              {description}
            </div>
          )}
          {children}
        </div>
      </Modal>
    </>
  );
};
