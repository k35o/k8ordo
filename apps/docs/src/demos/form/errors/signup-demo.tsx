'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Button, FormControl, PasswordInput, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { signupForm } from './signup-definition';

import styles from './signup-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(signupForm)` で導いたもの。 */
  fields: PreparedForm<typeof signupForm>;
};

// 静的なサイトで送信先が無いので、送れる値になったところで止めて知らせる。
// ブラウザ側の半分（文言・ルール・失敗した欄へのフォーカス）を見せる
export function SignupDemo({ fields }: Props) {
  const form = useForm(fields);
  const [sent, setSent] = useState(false);
  const { handle, password, confirm } = form.fields;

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
        label={text({ ja: 'ハンドル', en: 'Handle' })}
        renderInput={(props) => (
          <TextField {...props} {...handle.props} autoComplete="off" />
        )}
        required={handle.required}
      />
      <FormControl
        errorText={password.error}
        label={text({ ja: 'パスワード', en: 'Password' })}
        renderInput={(props) => (
          <PasswordInput
            {...props}
            {...password.props}
            autoComplete="new-password"
          />
        )}
        required={password.required}
      />
      <FormControl
        errorText={confirm.error}
        label={text({ ja: 'パスワード（確認）', en: 'Confirm password' })}
        renderInput={(props) => (
          <PasswordInput
            {...props}
            {...confirm.props}
            autoComplete="new-password"
          />
        )}
        required={confirm.required}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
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
