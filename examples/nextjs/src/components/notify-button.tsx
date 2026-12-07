'use client';

import { text } from '@k8ordo/i18n';
import { Button, useToast } from '@k8ordo/ui';

export function NotifyButton() {
  const { open } = useToast();
  return (
    <Button
      onClick={() => {
        open('success', text({ ja: '保存しました', en: 'Saved' }));
      }}
    >
      {text({ ja: '通知を出す', en: 'Show a toast' })}
    </Button>
  );
}
