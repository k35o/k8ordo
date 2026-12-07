'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import { text } from '@k8ordo/i18n';
import { IconButton } from '@k8ordo/ui';
import { MoonIcon, SunIcon } from '@k8ordo/ui/icons';

import styles from './theme-switcher.module.css';

export function ThemeSwitcher() {
  const [{ scheme }, update] = useColorScheme();

  // アイコンは scheme から選ばず両方を描く。dark クラスは最初の描画の前に
  // 付いているので、ハイドレーションを待たずに正しいほうが見える
  return (
    <IconButton
      label={text({ ja: '配色を切り替える', en: 'Toggle the colour scheme' })}
      onClick={() => {
        update({ preference: scheme === 'light' ? 'dark' : 'light' });
      }}
    >
      <span className={styles.toDark}>
        <MoonIcon />
      </span>
      <span className={styles.toLight}>
        <SunIcon />
      </span>
    </IconButton>
  );
}
