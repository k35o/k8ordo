'use client';
import { text } from '@k8ordo/i18n';

import { FRAME } from './frame';

import styles from './footer.module.css';

const RESOURCE_LINKS = [
  { href: 'https://github.com/k35o/k8ordo', label: 'GitHub' },
  { href: 'https://www.npmjs.com/search?q=%40k8ordo', label: 'npm' },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`${FRAME} ${styles.main}`}>
        <div className={styles.brand}>
          <span className={styles.mark}>
            <span className={styles.wordmark}>k8ordo</span>
            <span aria-hidden className={styles.dot} />
          </span>
          <p className={styles.tagline}>
            {text({
              ja: 'Baselineに入った機能を、制限なく使うReactのライブラリ群。',
              en: 'React libraries that use Baseline features without holding back.',
            })}
          </p>
        </div>
        <nav aria-label={text({ ja: 'リソース', en: 'Resources' })}>
          <ul className={styles.links}>
            {RESOURCE_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  className={styles.link}
                  href={link.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={`${FRAME} ${styles.legal}`}>
        <p className={styles.note}>
          <span className={styles.year}>© 2026</span> k8o — MIT License
        </p>
        <p className={styles.typesetting}>
          {text({
            ja: '組版：Noto Sans JP / M PLUS 2',
            en: 'Typeset in Noto Sans JP & M PLUS 2',
          })}
        </p>
      </div>
    </footer>
  );
}
