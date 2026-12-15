'use client';

import { href, matchPath, usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { DropdownMenu } from '@k8ordo/ui';
import { MenuIcon } from '@k8ordo/ui/icons';

import { PACKAGES } from '../data/packages';
import type { PackageEntry } from '../data/packages';
import { LanguageSwitcher } from './language-switcher';
import { LocaleAnchor } from './locale-anchor';
import { ThemeSwitcher } from './theme-switcher';

import styles from './navigation.module.css';

const packageOf = (pathname: string): PackageEntry | undefined =>
  PACKAGES.find(
    (pkg) => matchPath(`${pkg.path}/*`, pathname, { inclusive: true }) !== null,
  );

const directoryOf = (pkg: PackageEntry): string =>
  pkg.path.replace('/:locale/', '');

export function Navigation() {
  const pathname = usePathname();
  const current = packageOf(pathname);

  return (
    <header className={styles.header}>
      <nav
        aria-label={text({
          ja: 'サイト',
          en: 'Site',
        })}
        className={styles.nav}
      >
        <p className={styles.brand}>
          <LocaleAnchor className={styles.home} path="/:locale" unstyled>
            k8ordo
          </LocaleAnchor>
          {current !== undefined && (
            <>
              <span aria-hidden className={styles.slash}>
                /
              </span>
              <a className={styles.here} href={href(current.path)}>
                {directoryOf(current)}
              </a>
            </>
          )}
        </p>
        <ul className={styles.packages}>
          {PACKAGES.map((pkg) => (
            <li key={pkg.path}>
              <a
                aria-current={pkg === current ? 'true' : undefined}
                className={styles.item}
                href={href(pkg.path)}
              >
                /{directoryOf(pkg)}
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.tools}>
          <ThemeSwitcher />
          <LanguageSwitcher />
          <div className={styles.menu}>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger
                icon={<MenuIcon />}
                iconOnly
                label={text({
                  ja: 'メニューを開く',
                  en: 'Open menu',
                })}
              />
              <DropdownMenu.Content>
                {PACKAGES.map((pkg) => (
                  <DropdownMenu.Item
                    href={href(pkg.path)}
                    key={pkg.path}
                    label={`/${directoryOf(pkg)}`}
                  />
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </div>
        </div>
      </nav>
    </header>
  );
}
