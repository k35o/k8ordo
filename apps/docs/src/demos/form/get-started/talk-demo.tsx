'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { Button, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import * as m from '../../../messages';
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
        label={m.formGetStarted.tryLabelTitle()}
        renderInput={(props) => (
          <TextField {...props} {...title.props} autoComplete="off" />
        )}
        required={title.required}
      />
      <FormControl
        errorText={eventUrl.error}
        label={m.formGetStarted.tryLabelEventUrl()}
        renderInput={(props) => (
          <TextField {...props} {...eventUrl.props} autoComplete="off" />
        )}
        required={eventUrl.required}
      />
      <FormControl
        errorText={minutes.error}
        label={m.formGetStarted.tryLabelMinutes()}
        renderInput={(props) => <TextField {...props} {...minutes.props} />}
        required={minutes.required}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
          {m.formGetStarted.trySubmit()}
        </Button>
        <p aria-live="polite" className={styles.sent}>
          {sent ? m.formGetStarted.trySent() : ''}
        </p>
      </div>
    </form>
  );
}
