import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';
import { Alert, Heading, Stack } from '@k8ordo/ui';
import type { Metadata } from 'next';

import { NotifyButton } from '../../components/notify-button';

export const generateMetadata = async (): Promise<Metadata> => {
  await accept();
  return {
    title: text({
      ja: 'ホーム｜k8ordo × Next.js',
      en: 'Home | k8ordo × Next.js',
    }),
  };
};

export default function Home() {
  return (
    <Stack direction="column" gap="lg">
      <Heading level="h1">k8ordo × Next.js</Heading>
      <Alert
        message={text({
          ja: 'このページはServer Componentです。部品はそのまま描けます。',
          en: 'This page is a Server Component, and draws the components as they are.',
        })}
        tone="success"
      />
      <NotifyButton />
    </Stack>
  );
}
