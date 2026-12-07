'use client';

import { useWindowEvent } from '@k8ordo/effects';
import { text } from '@k8ordo/i18n';
import { useState } from 'react';

export function LastKey() {
  const [key, setKey] = useState<string | null>(null);
  useWindowEvent('keydown', (event) => {
    setKey(event.key);
  });
  return (
    <p data-testid="last-key">
      {key === null
        ? text({ ja: 'キーはまだ押されていません', en: 'No key pressed yet' })
        : text({
            ja: `最後に押したキー：${key}`,
            en: `Last key pressed: ${key}`,
          })}
    </p>
  );
}
