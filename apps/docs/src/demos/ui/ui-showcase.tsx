'use client';

import { text } from '@k8ordo/i18n';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  FormControl,
  Progress,
  Select,
  Slider,
  Switch,
  Tabs,
  TextField,
} from '@k8ordo/ui';

import { DemoWindow } from '../../components/demo-window';
import { cancelLabel, notifyLabel } from './words';

import styles from './ui-showcase.module.css';

const LANGUAGES = [
  { value: 'ja', label: '日本語' },
  { value: 'en', label: 'English' },
];

export function UiShowcase() {
  const settingsTitle = text({ ja: '設定', en: 'Settings' });
  const storage = text({ ja: 'ストレージ', en: 'Storage' });
  return (
    <div className={styles.frame}>
      <DemoWindow address="/settings">
        <div className={styles.screen}>
          <div className={styles.header}>
            <Avatar name="k8o" />
            <div className={styles.who}>
              <span className={styles.name}>k8o</span>
              <span className={styles.sub}>{settingsTitle}</span>
            </div>
            <Badge label="Pro" tone="info" />
          </div>
          <Tabs.Root defaultSelectedId="general">
            <Tabs.List label={settingsTitle}>
              <Tabs.Tab id="general">
                {text({ ja: '一般', en: 'General' })}
              </Tabs.Tab>
              <Tabs.Tab id="history">
                {text({ ja: '履歴', en: 'History' })}
              </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel id="general">
              <div className={styles.body}>
                <div className={styles.group}>
                  <p className={styles.groupTitle}>
                    {text({ ja: 'プロフィール', en: 'Profile' })}
                  </p>
                  <FormControl
                    label={text({
                      ja: '表示名',
                      en: 'Display name',
                    })}
                    renderInput={(props) => (
                      <TextField {...props} defaultValue="k8o" />
                    )}
                  />
                  <FormControl
                    label={text({ ja: '言語', en: 'Language' })}
                    renderInput={(props) => (
                      <Select {...props} options={LANGUAGES} />
                    )}
                  />
                  <div className={styles.meter}>
                    <div className={styles.meterHead}>
                      <span>{storage}</span>
                      <span className={styles.meterValue}>6 / 10 GB</span>
                    </div>
                    <Progress label={storage} max={10} value={6} />
                  </div>
                </div>
                <div className={styles.group}>
                  <p className={styles.groupTitle}>
                    {text({
                      ja: '通知',
                      en: 'Notifications',
                    })}
                  </p>
                  <Switch defaultChecked label={notifyLabel()} />
                  <Switch
                    label={text({
                      ja: '週のまとめを受け取る',
                      en: 'Weekly summary',
                    })}
                  />
                  <FormControl
                    label={text({ ja: '音量', en: 'Volume' })}
                    renderInput={(props) => (
                      <Slider {...props} defaultValue={60} />
                    )}
                  />
                </div>
              </div>
            </Tabs.Panel>
            <Tabs.Panel id="history">
              <p className={styles.history}>
                {text({
                  ja: '最後の更新は昨日です。',
                  en: 'Last updated yesterday.',
                })}
              </p>
            </Tabs.Panel>
          </Tabs.Root>
          <div className={styles.footer}>
            <Alert
              message={text({ ja: '保存しました。', en: 'Saved.' })}
              tone="success"
            />
            <div className={styles.actions}>
              <Button variant="outline">{cancelLabel()}</Button>
              <Button>{text({ ja: '保存', en: 'Save' })}</Button>
            </div>
          </div>
        </div>
      </DemoWindow>
    </div>
  );
}
