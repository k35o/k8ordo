'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  return (
    <Button
      onClick={() => {
        update({ preference: scheme === 'dark' ? 'light' : 'dark' });
      }}
      size="sm"
      variant="outline"
    >
      {scheme === 'dark'
        ? text({ ja: 'ライトにする', en: 'Go light' })
        : text({ ja: 'ダークにする', en: 'Go dark' })}
    </Button>
  );
}
