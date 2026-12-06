'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { Badge, Button, Checkbox, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import * as m from '../../../messages';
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
        <span className={styles.statusLabel}>{m.formEdit.demoState()}</span>
        {form.isDirty ? (
          <Badge label={m.formEdit.demoDirty()} tone="warning" />
        ) : (
          <Badge label={m.formEdit.demoClean()} tone="neutral" />
        )}
      </div>
      <FormControl
        errorText={title.error}
        label={m.formEdit.demoLabelTitle()}
        renderInput={(props) => <TextField {...props} {...title.props} />}
        required={title.required}
      />
      <Checkbox {...isPublic.props} label={m.formEdit.demoLabelPublic()} />
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
          {m.formEdit.demoSave()}
        </Button>
        <Button color="base" type="reset" variant="outline">
          {m.formEdit.demoReset()}
        </Button>
        <p aria-live="polite" className={styles.saved}>
          {saved ? m.formEdit.demoSaved() : ''}
        </p>
      </div>
    </form>
  );
}
