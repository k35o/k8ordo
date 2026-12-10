import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Children, Fragment, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';

import { locateSection } from '../data/packages';
import type { SitePath } from '../links';
import { PageTitle } from './page-title';
import { PageToc } from './page-toc';
import type { TocItem } from './page-toc';
import { Phrases } from './phrases';

import styles from './learn-page.module.css';

/** The pager's label and directions, and the outline's label, shared with the reference pages. */
export const pagerLabel = () =>
  text({ ja: '前後のページ', en: 'Previous and next pages' });
export const previousLabel = () => text({ ja: '前へ', en: 'Previous' });
export const nextLabel = () => text({ ja: '次へ', en: 'Next' });
export const onThisPageLabel = () =>
  text({ ja: 'このページの内容', en: 'On this page' });

type SectionProps = { id: string; title: string; children: ReactNode };

export function LearnSection({ id, title, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className={styles.section}>
      <h2 className={styles.heading} id={id}>
        <Phrases>{title}</Phrases>
      </h2>
      {children}
    </section>
  );
}

const outlineOf = (children: ReactNode): TocItem[] =>
  // oxlint-disable-next-line react/no-react-children
  Children.toArray(children).flatMap((child): TocItem[] => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    if (child.type === Fragment) return outlineOf(child.props.children);
    if (child.type !== LearnSection) return [];
    const { id, title } = (child as ReactElement<SectionProps>).props;
    return [{ id, label: title.replaceAll('`', '') }];
  });

type Props = {
  path: SitePath;
  introduction: string;
  children: ReactNode;
};

export function LearnPage({ path, introduction, children }: Props) {
  const { pkg, group, section, previous, next } = locateSection(path);
  const outline = outlineOf(children);
  const directory = pkg.path.replace('/:locale/', '');

  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <PageTitle name={`${section.label()} — ${pkg.name}`} />
        <header className={styles.header}>
          <p className={styles.crumb}>
            <a className={styles.crumbLink} href={href(pkg.path)}>
              {directory}
            </a>
            <span aria-hidden> / </span>
            {group.label()}
          </p>
          <h1 className={styles.title}>
            <Phrases>{section.label()}</Phrases>
          </h1>
          <p className={styles.lead}>
            <Phrases>{introduction}</Phrases>
          </p>
        </header>
        <div className={styles.body}>{children}</div>
        <nav aria-label={pagerLabel()} className={styles.pager}>
          <a
            className={styles.pagerLink}
            data-direction="previous"
            href={href(previous.path)}
          >
            <span className={styles.pagerDirection}>{previousLabel()}</span>
            <span className={styles.pagerLabel}>{previous.label()}</span>
          </a>
          {next !== undefined && (
            <a
              className={styles.pagerLink}
              data-direction="next"
              href={href(next.path)}
            >
              <span className={styles.pagerDirection}>{nextLabel()}</span>
              <span className={styles.pagerLabel}>{next.label()}</span>
            </a>
          )}
        </nav>
      </article>
      {outline.length > 0 && (
        <aside className={styles.side}>
          <PageToc
            items={outline}
            key={section.path}
            label={onThisPageLabel()}
          />
        </aside>
      )}
    </div>
  );
}
