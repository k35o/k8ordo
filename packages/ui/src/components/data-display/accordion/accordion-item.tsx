'use client';

import { useId } from 'react';
import type { FC, PropsWithChildren } from 'react';

import { useDetailsState } from '../../_internal/details-state';
import { AccordionItemContext } from './context';

import styles from './accordion-item.module.css';

type BaseProps = PropsWithChildren<{
  onChange?: (isOpen: boolean) => void;
}>;

type ControlledProps = {
  isOpen: boolean;
  defaultOpen?: never;
};

type UncontrolledProps = {
  defaultOpen?: boolean;
  isOpen?: never;
};

type Props = BaseProps & (ControlledProps | UncontrolledProps);

export const AccordionItem: FC<Props> = ({
  children,
  isOpen,
  defaultOpen = false,
  onChange,
}) => {
  const id = useId();
  const { detailsProps, summaryOnClick } = useDetailsState({
    isOpen,
    defaultOpen,
    onChange,
  });

  return (
    <AccordionItemContext value={{ id, summaryOnClick }}>
      <details className={styles.root} {...detailsProps}>
        {children}
      </details>
    </AccordionItemContext>
  );
};
