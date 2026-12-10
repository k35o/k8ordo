import { text } from '@k8ordo/i18n';
import {
  Accordion,
  Badge,
  Button,
  Card,
  Pagination,
  Progress,
  Switch,
} from '@k8ordo/ui';

import {
  cancelLabel,
  cardTitle,
  newBadge,
  notifyLabel,
  openLabel,
} from './words';

import styles from './ui-writing.module.css';

function Sample() {
  return (
    <div className={styles.sample}>
      <div className={styles.titleRow}>
        <h3 className={styles.title}>{cardTitle()}</h3>
        <Badge label={newBadge()} tone="info" />
      </div>
      <p className={styles.text}>
        {text({
          ja: '今週は3件の更新がありました。どれも小さな修正で、画面の見た目は変わりません。次の更新は金曜日です。',
          en: 'Three updates this week, all small fixes that leave the screens as they were. The next one is on Friday.',
        })}
      </p>
      <div className={styles.details}>
        <Accordion.Root>
          <Accordion.Item defaultOpen>
            <Accordion.Button level="h4">
              {text({
                ja: '変更の内容',
                en: 'What changed',
              })}
            </Accordion.Button>
            <Accordion.Panel>
              <p className={styles.text}>
                {text({
                  ja: '表示の崩れを2件と、文言の誤りを1件直しました。',
                  en: 'Two layout glitches and one typo were fixed.',
                })}
              </p>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion.Root>
      </div>
      <Switch defaultChecked label={notifyLabel()} />
      <Progress
        label={text({
          ja: 'アップロード中',
          en: 'Uploading',
        })}
        max={100}
        value={60}
      />
      <div className={styles.actions}>
        <Button>{openLabel()}</Button>
        <Button variant="outline">{cancelLabel()}</Button>
      </div>
      <Pagination defaultValue={1} totalPages={3} />
    </div>
  );
}

function Pane({ caption, vertical }: { caption: string; vertical?: boolean }) {
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}>{caption}</figcaption>
      <Card>
        {vertical === true ? (
          <div className={styles.verticalFrame}>
            <div className={`writing-v ${styles.vertical}`}>
              <Sample />
            </div>
          </div>
        ) : (
          <div className={styles.frame}>
            <Sample />
          </div>
        )}
      </Card>
    </figure>
  );
}

export function UiWriting() {
  return (
    <div className={styles.pair}>
      <Pane caption={text({ ja: '横書き', en: 'Horizontal' })} />
      <Pane caption={text({ ja: '縦書き', en: 'Vertical' })} vertical />
    </div>
  );
}
