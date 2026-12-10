import { href } from '@k8ordo/framework';

import { PACKAGES, referenceLabel } from '../data/packages';
import type { PackageEntry } from '../data/packages';
import { headingIdsOf, referenceDocsOf, textOf } from '../data/references';
import type { ReferenceDoc } from '../data/references';
import {
  nextLabel,
  onThisPageLabel,
  pagerLabel,
  previousLabel,
} from './learn-page';
import { Markdown } from './markdown';
import { PageTitle } from './page-title';
import { PageToc } from './page-toc';
import type { TocItem } from './page-toc';

import styles from './learn-page.module.css';

type Props = {
  name: string;
  slug: string | null;
};

const outlineOf = (doc: ReferenceDoc): TocItem[] => {
  const ids = headingIdsOf(doc.tree);
  return doc.tree.children.flatMap((node): TocItem[] => {
    if (node.type !== 'heading' || node.depth !== 2) return [];
    const id = ids.get(node);
    return id === undefined ? [] : [{ id, label: textOf(node) }];
  });
};

type WithReference = PackageEntry & {
  reference: NonNullable<PackageEntry['reference']>;
};

const pathOf = (pkg: WithReference, slug: string | null): string =>
  slug === null
    ? href(pkg.reference.path)
    : href(pkg.reference.topic, { topic: slug });

export function ReferencePage({ name, slug }: Props) {
  const pkg = PACKAGES.find((entry) => entry.name === name);
  const reference = pkg?.reference;
  if (pkg === undefined || reference === undefined) {
    throw new Error(
      `ReferencePage: ${name} has no reference paths in PACKAGES (src/data/packages.ts)`,
    );
  }
  const withReference = { ...pkg, reference };
  const docs = referenceDocsOf(name);
  const doc = docs.find((entry) => entry.slug === slug);
  if (doc === undefined) {
    throw new Error(
      `ReferencePage: ${name} ships no docs/references/${String(slug)}.md`,
    );
  }
  const index = docs.indexOf(doc);
  const previous = index > 0 ? docs.at(index - 1) : undefined;
  const next = docs.at(index + 1);
  const directory = pkg.path.replace('/:locale/', '');

  const resolveLink = (url: string): string => {
    if (/^https?:/u.test(url)) return url;
    const target = new URL(url, `https://docs.invalid/${doc.file}`);
    const topic = /^\/references\/([\w-]+)\.md$/u.exec(target.pathname)?.[1];
    if (target.pathname === '/GUIDE.md') {
      return `${pathOf(withReference, null)}${target.hash}`;
    }
    if (topic !== undefined) {
      return `${pathOf(withReference, topic)}${target.hash}`;
    }
    throw new Error(
      `ReferencePage: ${name}'s docs/${doc.file} links "${url}", which is neither a URL nor another file of its docs/`,
    );
  };
  const outline = outlineOf(doc);

  return (
    <div className={styles.page}>
      {/* 参照は同梱の英語のまま出すので、日本語のページでも本文の言語は英語と示す */}
      <article className={styles.article} lang="en">
        <PageTitle name={`${doc.title} — ${pkg.name}`} />
        <header className={styles.header}>
          <p className={styles.crumb}>
            <a className={styles.crumbLink} href={href(pkg.path)}>
              {directory}
            </a>
            <span aria-hidden> / </span>
            {referenceLabel()}
          </p>
          <h1 className={styles.title}>{doc.title}</h1>
        </header>
        <Markdown file={doc.file} resolveLink={resolveLink} tree={doc.tree} />
        <nav aria-label={pagerLabel()} className={styles.pager}>
          {previous !== undefined && (
            <a
              className={styles.pagerLink}
              data-direction="previous"
              href={pathOf(withReference, previous.slug)}
            >
              <span className={styles.pagerDirection}>{previousLabel()}</span>
              <span className={styles.pagerLabel}>{previous.title}</span>
            </a>
          )}
          {next !== undefined && (
            <a
              className={styles.pagerLink}
              data-direction="next"
              href={pathOf(withReference, next.slug)}
            >
              <span className={styles.pagerDirection}>{nextLabel()}</span>
              <span className={styles.pagerLabel}>{next.title}</span>
            </a>
          )}
        </nav>
      </article>
      {outline.length > 0 && (
        <aside className={styles.side}>
          <PageToc
            items={outline}
            key={`${name}/${doc.file}`}
            label={onThisPageLabel()}
          />
        </aside>
      )}
    </div>
  );
}
