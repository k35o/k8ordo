import type { ReactNode } from 'react';

import { PageTitle } from './page-title';
import { Phrases } from './phrases';

import styles from './component-page.module.css';

type Props = {
  title: string;
  description: string;
  /** Let the content take the full width, for a grid of cards. */
  wide?: boolean;
  children: ReactNode;
};

/** A page of the ui catalog that is not one component's: a title, a lead and its sections. */
export function CatalogArticle({
  title,
  description,
  wide = false,
  children,
}: Props) {
  return (
    <article className={wide ? `${styles.page} ${styles.wide}` : styles.page}>
      <PageTitle name={title} />
      <header className={styles.header}>
        <h1 className={styles.title}>
          <Phrases>{title}</Phrases>
        </h1>
        <p className={styles.lead}>
          <Phrases>{description}</Phrases>
        </p>
      </header>
      <div className={styles.examples}>{children}</div>
    </article>
  );
}
