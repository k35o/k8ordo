'use client';

import { useOnline } from '@k8ordo/effects';
import { text } from '@k8ordo/i18n';

export function ConnectionStatus() {
  return (
    <p data-testid="connection">
      {useOnline()
        ? text({ ja: 'オンライン', en: 'Online' })
        : text({ ja: 'オフライン', en: 'Offline' })}
    </p>
  );
}
