'use client';

import { usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Badge, Button, Switch } from '@k8ordo/ui';
import { useState } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import {
  DemoCode,
  DemoLayers,
  DemoRoot,
  DemoTabs,
  DemoWindow,
} from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';

import styles from './scheme-demo.module.css';

export type Choice = 'system' | 'light' | 'dark';

/** The scheme choices' names, shared with the get-started switch. */
export const systemLabel = () => text({ ja: 'システム', en: 'System' });
export const lightLabel = () => text({ ja: 'ライト', en: 'Light' });
export const darkLabel = () => text({ ja: 'ダーク', en: 'Dark' });
export const choiceLabel = () => text({ ja: '選んだ配色', en: 'Choice' });

const CHOICES = [
  { id: 'system', label: systemLabel },
  { id: 'light', label: lightLabel },
  { id: 'dark', label: darkLabel },
] as const;

type Props = {
  codes: Record<Choice, readonly CodeLine[]>;
};

export function SchemeDemo({ codes }: Props) {
  const pathname = usePathname();
  const [choice, setChoice] = useState<Choice>('system');
  const [osDark, setOsDark] = useState(false);
  const preference = choice === 'system' ? undefined : choice;
  const scheme = preference ?? (osDark ? 'dark' : 'light');
  const value = jsLiteral({ scheme, preference });

  return (
    <DemoRoot>
      <DemoTabs
        label={choiceLabel()}
        onSelect={setChoice}
        options={CHOICES.map((item) => ({ id: item.id, label: item.label() }))}
        selected={choice}
      />
      <Switch
        changeAction={setOsDark}
        checked={osDark}
        label={text({
          ja: 'OSの設定をダークにする',
          en: 'Set the OS to dark',
        })}
      />
      <div className={scheme === 'dark' ? styles.dark : styles.light}>
        <DemoWindow
          address={pathname}
          panel={
            <DemoLayers
              layers={CHOICES.map((item) => ({
                id: item.id,
                node: <DemoCode lines={codes[item.id]} value={value} />,
              }))}
              selected={choice}
            />
          }
        >
          <div className={styles.card}>
            <div className={styles.head}>
              <p className={styles.title}>
                {text({ ja: '今週のお知らせ', en: 'This week' })}
              </p>
              <Badge
                label={text({ ja: '新着', en: 'New' })}
                size="sm"
                tone="info"
              />
            </div>
            <p className={styles.body}>
              {text({
                ja: '新しい版を公開しました。',
                en: 'A new version is out.',
              })}
            </p>
            <Button size="sm">{text({ ja: '読む', en: 'Read' })}</Button>
          </div>
        </DemoWindow>
      </div>
    </DemoRoot>
  );
}
