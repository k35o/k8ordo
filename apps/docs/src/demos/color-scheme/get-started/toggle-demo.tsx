'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';

export function ToggleDemo() {
  const [{ scheme }, update] = useColorScheme();
  const next = scheme === 'dark' ? 'light' : 'dark';

  return (
    <Button
      color="base"
      onClick={() => {
        update({ preference: next });
      }}
      variant="outline"
    >
      {next === 'dark'
        ? text({ ja: 'ダークにする', en: 'Switch to dark' })
        : text({ ja: 'ライトにする', en: 'Switch to light' })}
    </Button>
  );
}
