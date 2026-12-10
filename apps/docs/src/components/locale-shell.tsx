'use client';

import { matchPath, usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Drawer, IconButton } from '@k8ordo/ui';
import { ListIcon } from '@k8ordo/ui/icons';
import { useEffect, useRef, useState, ViewTransition } from 'react';
import type { CSSProperties, FC, ReactNode } from 'react';

import { aiCategories } from '../data/ai-nav';
import { componentCategoriesOf } from '../data/components-nav';
import type { ComponentGroups } from '../data/components-nav';
import { PACKAGES } from '../data/packages';
import type { PackageEntry } from '../data/packages';
import { locales } from '../i18n';
import { WritingModeProvider } from '../theme/writing-mode-context';
import { Footer } from './footer';
import { LocaleAnchor } from './locale-anchor';
import { Navigation } from './navigation';
import { PackageSidebar } from './package-sidebar';
import type { Catalogs, ReferenceIndex } from './package-sidebar';

import styles from './locale-shell.module.css';

const useDocPackage = (): PackageEntry | undefined => {
  const pathname = usePathname();
  return PACKAGES.find((pkg) => matchPath(`${pkg.path}/*`, pathname) !== null);
};

// ルーターがページの差し替えに付ける navigation の型でだけフェードする。Button の
// action も transition なので、型で絞らないとボタンを押すたびにページが揺れる
const PageTransition: FC<{ children: ReactNode }> = ({ children }) => (
  <ViewTransition
    default="none"
    update={{ navigation: 'auto', default: 'none' }}
  >
    {children}
  </ViewTransition>
);

function LayoutContent({
  componentGroups,
  references,
  children,
}: {
  componentGroups: ComponentGroups;
  references: ReferenceIndex;
  children: ReactNode;
}) {
  const pkg = useDocPackage();
  const catalogs: Catalogs = {
    '/:locale/ui/components': componentCategoriesOf(componentGroups),
    '/:locale/ui/ai': aiCategories,
  };
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // ヘッダーの高さはフォントの読み込みや画面の幅で変わるので測り、sticky の
  // サイドバーと目次、見出しの scroll-margin に --header-h で渡す
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  useEffect(() => {
    const element = headerRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(() => {
      setHeaderHeight(element.offsetHeight);
    });
    observer.observe(element);
    setHeaderHeight(element.offsetHeight);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className={styles.layout}
      style={{ '--header-h': `${String(headerHeight)}px` } as CSSProperties}
    >
      <div aria-hidden className={styles.progress} />
      <div className={styles.header} ref={headerRef}>
        <Navigation />
        {pkg !== undefined && (
          <div className={styles.bar}>
            <IconButton
              label={text({
                ja: 'ナビゲーションを開く',
                en: 'Open navigation',
              })}
              onClick={() => {
                setIsDrawerOpen(true);
              }}
            >
              <ListIcon />
            </IconButton>
            <span className={styles.barName}>{pkg.name}</span>
          </div>
        )}
      </div>
      {pkg === undefined ? (
        <main className={styles.landing}>
          <PageTransition>{children}</PageTransition>
        </main>
      ) : (
        <div className={styles.docs}>
          <aside
            aria-label={text({
              ja: 'ドキュメント',
              en: 'Documentation',
            })}
            className={styles.sidebar}
            style={{
              top: `${String(headerHeight)}px`,
              height: `calc(100dvh - ${String(headerHeight)}px)`,
            }}
          >
            <PackageSidebar
              catalogs={catalogs}
              pkg={pkg}
              references={references}
            />
          </aside>
          <main className={styles.content}>
            <PageTransition>{children}</PageTransition>
          </main>
          <Drawer
            isOpen={isDrawerOpen}
            onChange={setIsDrawerOpen}
            side="left"
            title={<LocaleAnchor path={pkg.path}>{pkg.name}</LocaleAnchor>}
          >
            <PackageSidebar
              catalogs={catalogs}
              onNavigate={() => {
                setIsDrawerOpen(false);
              }}
              pkg={pkg}
              references={references}
            />
          </Drawer>
        </div>
      )}
      <Footer />
    </div>
  );
}

/**
 * ロケール配下の枠そのもの。routes/[locale]/layout.tsx（Server Component、
 * params を持つ）から呼ばれる。
 */
export function LocaleShell({
  locale: param,
  componentGroups,
  references,
  children,
}: {
  locale: string;
  componentGroups: ComponentGroups;
  references: ReferenceIndex;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // 静的化された 404 は「ロケールを持たない 1 枚」で、そこに渡る :locale は
  // ビルドが使った番兵の区間。読んでいる人のロケールは URL にしか無いので、
  // そこから取り直す。あの 1 枚はブラウザで hydrate されず描き直されるので、
  // usePathname は最初から訪問者の URL を返す。
  const locale = locales.is(param)
    ? param
    : (locales.delocalize(pathname).locale ?? locales.default);

  // 実ページの lang と dir はルートレイアウトがサーバーで書く。ここで直すのは
  // 404.html の 1 枚だけで、あれは番兵の URL で描かれているので、読んでいる
  // 人の URL が分かるのはブラウザで描いた後になる。
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locales.definitions[locale].dir;
  }, [locale]);

  return (
    <WritingModeProvider>
      <div className={styles.shell}>
        <LayoutContent
          componentGroups={componentGroups}
          references={references}
        >
          {children}
        </LayoutContent>
      </div>
    </WritingModeProvider>
  );
}
