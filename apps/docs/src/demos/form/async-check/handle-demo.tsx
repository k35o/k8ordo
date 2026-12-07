'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Button, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { handleForm } from './handle-definition';

import styles from './handle-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(handleForm)` で導いたもの。 */
  fields: PreparedForm<typeof handleForm>;
};

const TAKEN = new Set(['admin', 'k8o', 'ordo']);

// 静的なサイトに Server Action は無いので、問い合わせ先をブラウザの中の
// 関数で置き換える。待ち時間は、返事を待つ間の表示を見せるため
const checkHandle = async (value: string): Promise<string | undefined> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 800);
  });
  return TAKEN.has(value)
    ? text({
        ja: 'このユーザー名はすでに使われています',
        en: 'This username is already taken',
      })
    : undefined;
};

export function HandleDemo({ fields }: Props) {
  const form = useForm(fields, { checks: { handle: checkHandle } });
  const { handle } = form.fields;
  const [sent, setSent] = useState(false);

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
        errorText={handle.error}
        helpText={
          handle.isChecking
            ? text({ ja: '確認しています…', en: 'Checking…' })
            : undefined
        }
        label={text({ ja: 'ユーザー名', en: 'Username' })}
        renderInput={(props) => (
          <TextField {...props} {...handle.props} autoComplete="off" />
        )}
        required={handle.required}
      />
      <div className={styles.actions}>
        <Button disabled={handle.isChecking} type="submit" variant="solid">
          {text({ ja: '登録', en: 'Sign up' })}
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
