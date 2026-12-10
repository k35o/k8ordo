import { text } from '@k8ordo/i18n';

import styles from './footer.module.css';

const LINKS = [
  { href: 'https://github.com/k35o/k8ordo', label: 'GitHub' },
  { href: 'https://www.npmjs.com/search?q=%40k8ordo', label: 'npm' },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.brand}>k8ordo</p>
      <nav
        aria-label={text({
          ja: 'リソース',
          en: 'Resources',
        })}
      >
        <ul className={styles.links}>
          {LINKS.map((link) => (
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
      <p className={styles.legal}>© 2026 k8o, MIT License</p>
    </footer>
  );
}
