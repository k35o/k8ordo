import type { LayoutProps } from '@k8ordo/framework';

import { LocaleShell } from '../../components/locale-shell';
import { componentGroups } from '../../data/component-groups';
import { PACKAGES } from '../../data/packages';
import { referenceIndexOf } from '../../data/references';

// [locale] はフレームワークが src/i18n.ts の locales で読む。`/fr/ui` は
// このパターンが答えず、最後は not-found（404）になる。受理したロケールは、
// フレームワークがこの描画の間の文言のロケールにする。
// レイアウトが受け取る params は宣言があっても文字列のまま
// （not-found の下では、宣言が拒んでも描かれるため）。
export default function LocaleLayout({
  params: { locale },
  children,
}: LayoutProps<'/:locale'>) {
  const references = Object.fromEntries(
    PACKAGES.flatMap((pkg) =>
      pkg.reference === undefined
        ? []
        : [[pkg.name, referenceIndexOf(pkg.name)]],
    ),
  );
  return (
    <LocaleShell
      componentGroups={componentGroups}
      locale={locale}
      references={references}
    >
      {children}
    </LocaleShell>
  );
}
