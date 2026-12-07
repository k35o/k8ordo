import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';
import { Heading, Stack } from '@k8ordo/ui';
import type { Metadata } from 'next';

import { loadNews } from '../../../lib/news';

export const generateMetadata = async (): Promise<Metadata> => {
  await accept();
  return {
    title: text({
      ja: 'お知らせ｜k8ordo × Next.js',
      en: 'News | k8ordo × Next.js',
    }),
  };
};

export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return (
    <Stack direction="column" gap="lg">
      <Heading level="h1">{text({ ja: 'お知らせ', en: 'News' })}</Heading>
      <p data-testid="news-count">
        {text({
          ja: `${String(news.length)}件のお知らせ`,
          en: `${String(news.length)} ${news.length === 1 ? 'item' : 'items'}`,
        })}
      </p>
      <ul data-testid="news">
        {news.map((item) => (
          <li key={item.id}>{item.headline}</li>
        ))}
      </ul>
    </Stack>
  );
}
