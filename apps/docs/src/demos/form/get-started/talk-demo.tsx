'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Button, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { talkForm } from './talk-definition';

import styles from './talk-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(talkForm)` で導いたもの。 */
  fields: PreparedForm<typeof talkForm>;
};

export function TalkDemo({ fields }: Props) {
  // 静的なサイトで送信先が無いので、送れる値になったところで止めて知らせる
  const form = useForm(fields);
  const [sent, setSent] = useState(false);
  const { title, eventUrl, minutes } = form.fields;

  return (
    <form
      {...form.props}
      className={styles.form}
      onSubmit={(event) => {
        form.props.onSubmit(event);
        if (event.defaultPrevented) {
          setSent(false);
          return;
        }
        event.preventDefault();
        setSent(true);
      }}
    >
      <FormControl
        errorText={title.error}
        label={text({ ja: 'タイトル', en: 'Title' })}
        renderInput={(props) => (
          <TextField {...props} {...title.props} autoComplete="off" />
        )}
        required={title.required}
      />
      <FormControl
        errorText={eventUrl.error}
        label={text({ ja: 'イベントのURL', en: 'Event URL' })}
        renderInput={(props) => (
          <TextField {...props} {...eventUrl.props} autoComplete="off" />
        )}
        required={eventUrl.required}
      />
      <FormControl
        errorText={minutes.error}
        label={text({ ja: '長さ（分）', en: 'Length (minutes)' })}
        renderInput={(props) => <TextField {...props} {...minutes.props} />}
        required={minutes.required}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
          {text({ ja: '申し込む', en: 'Submit' })}
        </Button>
        <p aria-live="polite" className={styles.sent}>
          {sent
            ? text({
                ja: 'この値なら送信できます。',
                en: 'These values can be sent.',
              })
            : ''}
        </p>
      </div>
    </form>
  );
}
