'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Badge, Button, Checkbox, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { talkForm } from './talk-definition';

import styles from './edit-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(talkForm, { values })` で導いたもの。 */
  fields: PreparedForm<typeof talkForm>;
};

export function EditDemo({ fields }: Props) {
  const form = useForm(fields);
  const [saved, setSaved] = useState(false);
  const { title } = form.fields;
  const isPublic = form.fields.public;

  return (
    <form
      {...form.props}
      className={styles.form}
      onSubmit={(event) => {
        form.props.onSubmit(event);
        if (event.defaultPrevented) {
          setSaved(false);
          return;
        }
        event.preventDefault();
        setSaved(true);
      }}
    >
      <div className={styles.status}>
        <span className={styles.statusLabel}>
          {text({ ja: '状態', en: 'State' })}
        </span>
        {form.isDirty ? (
          <Badge
            label={text({ ja: '変更あり', en: 'Changed' })}
            tone="warning"
          />
        ) : (
          <Badge
            label={text({ ja: '変更なし', en: 'No changes' })}
            tone="neutral"
          />
        )}
      </div>
      <FormControl
        errorText={title.error}
        label={text({ ja: 'タイトル', en: 'Title' })}
        renderInput={(props) => <TextField {...props} {...title.props} />}
        required={title.required}
      />
      <Checkbox
        {...isPublic.props}
        label={text({ ja: '公開する', en: 'Public' })}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
          {text({ ja: '保存', en: 'Save' })}
        </Button>
        <Button color="base" type="reset" variant="outline">
          {text({ ja: '元に戻す', en: 'Revert' })}
        </Button>
        <p aria-live="polite" className={styles.saved}>
          {saved
            ? text({
                ja: 'この値なら保存できます。',
                en: 'These values can be saved.',
              })
            : ''}
        </p>
      </div>
    </form>
  );
}
