'use client';

import { href } from '@k8ordo/framework';
import { Button, Drawer } from '@k8ordo/ui';

import styles from './drawer-previews.module.css';

export function DrawerBasicPreview() {
  return (
    <Drawer
      renderTrigger={(trigger) => <Button {...trigger}>Open Drawer</Button>}
      title="Menu"
    >
      <nav className={styles.menu}>
        <a className={styles.link} href={href('/:locale')}>
          Home
        </a>
        <a className={styles.link} href={href('/:locale/ui')}>
          UI
        </a>
        <a className={styles.link} href={href('/:locale/ui/components')}>
          Components
        </a>
      </nav>
    </Drawer>
  );
}

export function DrawerLeftPreview() {
  return (
    <Drawer
      renderTrigger={(trigger) => <Button {...trigger}>Open Filters</Button>}
      description="Choose which items the list shows."
      side="left"
      title="Filters"
    >
      <nav className={styles.menu}>
        <a className={styles.link} href={href('/:locale/ui/components')}>
          Components
        </a>
      </nav>
    </Drawer>
  );
}

export function DrawerCustomContentPreview() {
  return (
    <Drawer
      renderTrigger={(trigger) => (
        <Button {...trigger}>Open Navigation Drawer</Button>
      )}
      title="Navigation"
    >
      <nav className={styles.navigation}>
        <a className={styles.current} href={href('/:locale/ui')}>
          UI
        </a>
        <a className={styles.link} href={href('/:locale/ui/get-started')}>
          Get Started
        </a>
        <a className={styles.link} href={href('/:locale/ui/styling')}>
          Styling
        </a>
        <a className={styles.link} href={href('/:locale/ui/i18n')}>
          Localization
        </a>
        <a className={styles.link} href={href('/:locale/ui/components')}>
          Components
        </a>
        <a className={styles.link} href={href('/:locale/ui/ai')}>
          AI
        </a>
        <hr className={styles.separator} />
        <a className={styles.link} href={href('/:locale')}>
          Home
        </a>
      </nav>
    </Drawer>
  );
}
