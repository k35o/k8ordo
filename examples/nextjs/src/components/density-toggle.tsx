'use client';

import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import { Button } from '@k8ordo/ui';

import { densityState } from '../state';

export function DensityToggle() {
  const [{ density }, update] = useAppState(densityState);
  return (
    <div className="flex items-center gap-4">
      <p data-testid="density">
        {density === 'compact'
          ? text({ ja: '詰めて表示', en: 'Compact' })
          : text({ ja: 'ゆったり表示', en: 'Comfortable' })}
      </p>
      <Button
        onClick={() => {
          update({
            density: density === 'compact' ? 'comfortable' : 'compact',
          });
        }}
        variant="outline"
      >
        {text({ ja: '表示の密度を切り替える', en: 'Switch the density' })}
      </Button>
    </div>
  );
}
