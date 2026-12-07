'use client';

import { text } from '@k8ordo/i18n';
import { Badge, Button, Card, Heading, Switch } from '@k8ordo/ui';
import { useState } from 'react';

import page from '../../styles/page.module.css';
import styles from './vertical-demo.module.css';

export function VerticalDemo() {
  const [vertical, setVertical] = useState(true);

  return (
    <div className={styles.root}>
      <Switch
        checked={vertical}
        label={text({ ja: '縦書き', en: 'Vertical' })}
        changeAction={setVertical}
      />
      <div className={vertical ? `writing-v ${styles.vertical}` : 'writing-h'}>
        <Card width="fit">
          <div className={styles.body}>
            <Badge label={text({ ja: 'お知らせ', en: 'Notice' })} tone="info" />
            <Heading level="h3">
              {text({ ja: '縦書きの紙面', en: 'A vertical page' })}
            </Heading>
            <p className={page.mute}>
              {text({
                ja: '同じコンポーネントが、文字の向きに合わせて組み替わります。',
                en: 'The same components follow the direction of the text.',
              })}
            </p>
            <Button variant="solid">
              {text({ ja: '詳しく読む', en: 'Read more' })}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
