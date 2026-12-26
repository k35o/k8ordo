'use client';

import { useSyncExternalStore } from 'react';

const never = (): (() => void) => () => {};

// hydrate が済んでから投げる。訪問者が壊した保存値を読むヘッダーにあたる
export function Header() {
  const saved = useSyncExternalStore(
    never,
    () => localStorage.getItem('broken'),
    () => null,
  );
  if (saved !== null) throw new Error('the header failed');
  return <header>header</header>;
}
