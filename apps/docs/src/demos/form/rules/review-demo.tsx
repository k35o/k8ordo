'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import {
  Button,
  CheckboxCard,
  FormControl,
  Select,
  Textarea,
} from '@k8ordo/ui';
import { useState } from 'react';

import type { reviewForm } from './review-definition';

import styles from './review-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(reviewForm)` で導いたもの。 */
  fields: PreparedForm<typeof reviewForm>;
};

// 静的なサイトで送信先が無いので、送れる値になったところで止めて知らせる
export function ReviewDemo({ fields }: Props) {
  const form = useForm(fields);
  const [sent, setSent] = useState(false);
  const { decision, reason, aspects } = form.fields;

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
        errorText={decision.error}
        label={text({ ja: '判定', en: 'Decision' })}
        renderInput={(props) => (
          <Select
            {...props}
            {...decision.props}
            options={[
              {
                value: 'accept',
                label: text({ ja: '承認', en: 'Accept' }),
              },
              {
                value: 'reject',
                label: text({ ja: '却下', en: 'Reject' }),
              },
            ]}
            placeholder={text({ ja: '選んでください', en: 'Choose one' })}
          />
        )}
        required={decision.required}
      />
      <FormControl
        errorText={reason.error}
        label={text({ ja: '理由', en: 'Reason' })}
        renderInput={(props) => <Textarea {...props} {...reason.props} />}
      />
      <FormControl
        errorText={aspects.error}
        label={text({ ja: '審査した観点', en: 'Aspects reviewed' })}
        labelAs="group"
        renderInput={(props) => (
          <CheckboxCard
            {...props}
            {...aspects.props}
            options={[
              {
                value: 'content',
                label: text({ ja: '内容', en: 'Content' }),
              },
              {
                value: 'structure',
                label: text({ ja: '構成', en: 'Structure' }),
              },
              {
                value: 'timing',
                label: text({ ja: '時間配分', en: 'Timing' }),
              },
            ]}
          />
        )}
        required={aspects.required}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
          {text({ ja: '送信', en: 'Submit' })}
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
