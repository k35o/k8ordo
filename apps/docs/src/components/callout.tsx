import { text } from '@k8ordo/i18n';
import { Callout } from '@k8ordo/ui';
import type { ReactNode } from 'react';

type CalloutProps = { children: ReactNode };

/** Something worth knowing beside the main path. */
export function Note({ children }: CalloutProps) {
  return (
    <Callout label={text({ ja: 'メモ', en: 'Note' })} tone="info">
      {children}
    </Callout>
  );
}

/** A mistake that is easy to make, and what to do instead. */
export function Pitfall({ children }: CalloutProps) {
  return (
    <Callout label={text({ ja: '落とし穴', en: 'Pitfall' })} tone="warning">
      {children}
    </Callout>
  );
}
