'use client';

import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button, Heading } from '@k8ordo/ui';

import { PageTitle } from '../../components/page-title';

import page from '../../styles/page.module.css';
import styles from '../../styles/pages/not-found.module.css';

export default function NotFound() {
  const title = text({ ja: 'ページが見つかりません', en: 'Page not found' });

  return (
    <div className={styles.root}>
      <PageTitle name={title} />
      <div className={page.stack}>
        <Heading level="h1">{title}</Heading>
        <p className={page.mute}>
          {text({
            ja: 'ページのURLが変わったか、ページが削除された可能性があります。',
            en: 'The URL may have changed, or the page may no longer exist.',
          })}
        </p>
      </div>
      <div className={styles.actions}>
        <Button href={href('/:locale')} size="md" variant="solid">
          {text({ ja: 'ホーム', en: 'Home' })}
        </Button>
        <Button
          color="base"
          href={`${href('/:locale')}#packages`}
          size="md"
          variant="outline"
        >
          {text({ ja: 'パッケージを選ぶ', en: 'Choose a package' })}
        </Button>
      </div>
    </div>
  );
}
