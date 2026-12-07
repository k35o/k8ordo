'use client';

import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import { Button } from '@k8ordo/ui';

import { visitsState } from '../state';

export function VisitCounter() {
  const [{ count }, update] = useAppState(visitsState);
  return (
    <div className="flex items-center gap-4">
      <p data-testid="visits">
        {text({
          ja: `${String(count)}回数えました`,
          en: `Counted ${String(count)} times`,
        })}
      </p>
      <Button
        onClick={() => {
          update({ count: count + 1 });
        }}
        variant="outline"
      >
        {text({ ja: '数える', en: 'Count' })}
      </Button>
    </div>
  );
}
