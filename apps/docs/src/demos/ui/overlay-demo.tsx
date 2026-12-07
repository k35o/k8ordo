'use client';

import { text } from '@k8ordo/i18n';
import { Code, DropdownMenu, IconButton } from '@k8ordo/ui';
import { MailIcon } from '@k8ordo/ui/icons';
import { useState } from 'react';

import page from '../../styles/page.module.css';
import styles from './overlay-demo.module.css';

export function OverlayDemo() {
  const demoRename = text({ ja: '名前を変える', en: 'Rename' });
  const demoDuplicate = text({ ja: '複製する', en: 'Duplicate' });
  const demoArchive = text({ ja: 'アーカイブする', en: 'Archive' });
  const demoShare = text({ ja: 'メールで共有', en: 'Share by email' });

  const [last, setLast] = useState<string | null>(null);

  return (
    <div className={styles.root}>
      <div className={styles.actions}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger label={text({ ja: '操作', en: 'Actions' })} />
          <DropdownMenu.Content>
            <DropdownMenu.Item
              label={demoRename}
              onAction={() => {
                setLast(demoRename);
              }}
            />
            <DropdownMenu.Item
              label={demoDuplicate}
              onAction={() => {
                setLast(demoDuplicate);
              }}
            />
            <DropdownMenu.Item
              label={demoArchive}
              onAction={() => {
                setLast(demoArchive);
              }}
            />
          </DropdownMenu.Content>
        </DropdownMenu.Root>
        <IconButton
          color="base"
          label={demoShare}
          variant="solid"
          onClick={() => {
            setLast(demoShare);
          }}
        >
          <MailIcon />
        </IconButton>
      </div>
      <dl className={styles.result}>
        <dt className={page.mute}>
          {text({ ja: '最後に選んだ操作', en: 'Last action' })}
        </dt>
        <dd>
          <Code>{last ?? '—'}</Code>
        </dd>
      </dl>
    </div>
  );
}
