'use client';

import { text } from '@k8ordo/i18n';
import { Button, Heading } from '@k8ordo/ui';
import { CircleAlertIcon } from '@k8ordo/ui/icons';
import type { FC } from 'react';

import styles from './error-fallback.module.css';

type ErrorFallbackProps = {
  resetErrorBoundary: () => void;
  fullScreen?: boolean;
};

/**
 * ルートの error.tsx からも描かれる。文言は URL からロケールを読むので、
 * Provider の内外を問わず同じに使える。
 */
export const ErrorFallback: FC<ErrorFallbackProps> = ({
  resetErrorBoundary,
  fullScreen = false,
}) => (
  <div
    className={`${styles.root} ${fullScreen ? styles.fullScreen : styles.fill}`}
  >
    <div className={styles.icon}>
      <CircleAlertIcon size="lg" />
    </div>
    <div className={styles.message}>
      <Heading level="h2">
        {text({ ja: '問題が発生しました', en: 'Something went wrong' })}
      </Heading>
      <p className={styles.description}>
        {text({
          ja: 'もう一度試すと表示できることがあります。',
          en: 'Trying again may fix it.',
        })}
      </p>
    </div>
    <Button onClick={resetErrorBoundary} variant="outline">
      {text({ ja: 'もう一度試す', en: 'Retry' })}
    </Button>
  </div>
);
