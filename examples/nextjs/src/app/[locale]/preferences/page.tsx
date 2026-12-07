import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';
import { StateSeed } from '@k8ordo/state';
import { Button, Heading, Stack } from '@k8ordo/ui';
import { cookies } from 'next/headers';

import { DensityToggle } from '../../../components/density-toggle';
import { VisitCounter } from '../../../components/visit-counter';
import { compact } from '../../../lib/density-actions';

export default async function PreferencesPage() {
  await accept();
  return (
    <Stack direction="column" gap="lg">
      <Heading level="h1">{text({ ja: '好み', en: 'Preferences' })}</Heading>
      <VisitCounter />
      <StateSeed cookies={await cookies()}>
        <DensityToggle />
      </StateSeed>
      <form action={compact}>
        <Button type="submit" variant="outline">
          {text({
            ja: 'サーバーで詰めて表示にする',
            en: 'Make it compact on the server',
          })}
        </Button>
      </form>
    </Stack>
  );
}
