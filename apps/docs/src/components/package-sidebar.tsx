'use client';

import { href, matchPath, usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import type { ReactNode } from 'react';

import type { NavCategory } from '../data/nav-types';
import type { PackageEntry, PackageSection } from '../data/packages';
import { referenceLabel } from '../data/packages';
import type { ReferenceIndexEntry } from '../data/references';
import type { SitePath } from '../links';

import styles from './package-sidebar.module.css';

/** A section whose pages are listed by category, such as `/ui/components`. */
export type Catalogs = Partial<Record<SitePath, readonly NavCategory[]>>;

/** Each package's reference pages, keyed by its published name. */
export type ReferenceIndex = Partial<Record<string, ReferenceIndexEntry[]>>;

type Props = {
  pkg: PackageEntry;
  catalogs: Catalogs;
  references: ReferenceIndex;
  onNavigate?: () => void;
};

type LinkProps = {
  target: string;
  current: boolean;
  onNavigate: (() => void) | undefined;
  children: ReactNode;
};

function Link({ target, current, onNavigate, children }: LinkProps) {
  return (
    <a
      aria-current={current ? 'page' : undefined}
      className={styles.link}
      href={target}
      onClick={onNavigate}
    >
      {children}
    </a>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.group}>
      <p className={styles.title}>{title}</p>
      <ul className={styles.list}>{children}</ul>
    </section>
  );
}

export function PackageSidebar({
  pkg,
  catalogs,
  references,
  onNavigate,
}: Props) {
  const pathname = usePathname();
  const isCurrent = (path: SitePath) => matchPath(path, pathname) !== null;
  const catalogOf = (section: PackageSection) => catalogs[section.path];
  const { reference } = pkg;
  const referencePages = references[pkg.name] ?? [];

  return (
    <nav aria-label={pkg.name} className={styles.root}>
      {pkg.groups.map((group) => {
        const pages = group.sections.filter(
          (section) => catalogOf(section) === undefined,
        );
        return pages.length === 0 ? null : (
          <Group key={group.label()} title={group.label()}>
            {pages.map((section) => (
              <li key={section.path}>
                <Link
                  current={isCurrent(section.path)}
                  onNavigate={onNavigate}
                  target={href(section.path)}
                >
                  {section.label()}
                </Link>
              </li>
            ))}
          </Group>
        );
      })}
      {pkg.groups.flatMap((group) =>
        group.sections.flatMap((section) => {
          const categories = catalogOf(section);
          if (categories === undefined) return [];
          return [
            <Group key={section.path} title={section.label()}>
              <li>
                <Link
                  current={isCurrent(section.path)}
                  onNavigate={onNavigate}
                  target={href(section.path)}
                >
                  {text({
                    ja: '一覧',
                    en: 'Overview',
                  })}
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.title()}>
                  <details
                    className={styles.category}
                    open={category.items.some((item) => isCurrent(item.path))}
                  >
                    <summary className={styles.summary}>
                      {category.title()}
                    </summary>
                    <ul className={styles.list}>
                      {category.items.map((item) => (
                        <li key={item.path}>
                          <Link
                            current={isCurrent(item.path)}
                            onNavigate={onNavigate}
                            target={href(item.path)}
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ))}
            </Group>,
          ];
        }),
      )}
      {reference !== undefined && referencePages.length > 0 && (
        <Group title={referenceLabel()}>
          {referencePages.map(({ slug, title }) => (
            <li key={slug ?? ''}>
              <Link
                current={
                  slug === null
                    ? isCurrent(reference.path)
                    : matchPath(reference.topic, pathname)?.topic === slug
                }
                onNavigate={onNavigate}
                target={
                  slug === null
                    ? href(reference.path)
                    : href(reference.topic, { topic: slug })
                }
              >
                {title}
              </Link>
            </li>
          ))}
        </Group>
      )}
    </nav>
  );
}
