'use client';

import { useEffect, useState } from 'react';

import styles from './learn-page.module.css';

export type TocItem = { id: string; label: string };

type Props = { label: string; items: readonly TocItem[] };

export function PageToc({ label, items }: Props) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const headings = items.flatMap(({ id }) => {
      const element = document.querySelector(`#${CSS.escape(id)}`);
      return element === null ? [] : [element];
    });
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .toSorted(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        const first = visible.at(0);
        if (first !== undefined) setActive(first.target.id);
      },
      { rootMargin: '0px 0px -60% 0px' },
    );
    for (const heading of headings) observer.observe(heading);
    return () => {
      observer.disconnect();
    };
  }, [items]);

  return (
    <nav
      aria-label={label}
      className={styles.toc}
      style={{ top: 'calc(var(--header-h) + 1rem)' }}
    >
      <p className={styles.tocTitle}>{label}</p>
      <ul className={styles.tocList}>
        {items.map((item) => (
          <li key={item.id}>
            <a
              aria-current={item.id === active ? 'location' : undefined}
              className={styles.tocLink}
              href={`#${item.id}`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
