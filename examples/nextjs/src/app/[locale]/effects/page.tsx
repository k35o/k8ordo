import { text } from '@k8ordo/i18n';
import { Heading, Stack } from '@k8ordo/ui';
import { Suspense } from 'react';
import { preload } from 'react-dom';

import { ConnectionStatus } from '../../../components/connection-status';
import { Greeting } from '../../../components/greeting';
import { LastKey } from '../../../components/last-key';
import { greetingPath } from '../../../lib/greeting';

const GREETED = 'k8o';

export default function EffectsPage() {
  preload(greetingPath(GREETED), { as: 'fetch', crossOrigin: 'anonymous' });
  return (
    <Stack direction="column" gap="lg">
      <Heading level="h1">
        {text({ ja: '外部システム', en: 'External systems' })}
      </Heading>
      <ConnectionStatus />
      <LastKey />
      <Suspense
        fallback={
          <p data-testid="greeting">
            {text({ ja: '読み込み中', en: 'Loading' })}
          </p>
        }
      >
        <Greeting name={GREETED} />
      </Suspense>
    </Stack>
  );
}
