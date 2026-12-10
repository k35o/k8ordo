'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm, UseFormReturn } from '@k8ordo/form';
import { usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import { DemoCode, DemoRoot, DemoWindow } from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';
import type { talkForm } from './forms';

import styles from './form-demo.module.css';

type TalkForm = UseFormReturn<typeof talkForm>;

function TalkControls({ form }: { form: TalkForm }) {
  const { title, email } = form.fields;
  return (
    <>
      <FormControl
        errorText={title.error}
        label={text({ ja: 'タイトル', en: 'Title' })}
        renderInput={(props) => (
          <TextField {...props} {...title.props} autoComplete="off" />
        )}
        required={title.required}
      />
      <FormControl
        errorText={email.error}
        label={text({ ja: 'メールアドレス', en: 'Email' })}
        renderInput={(props) => (
          <TextField {...props} {...email.props} autoComplete="off" />
        )}
        required={email.required}
      />
    </>
  );
}

export function BrowserForm({
  prepared,
}: {
  prepared: PreparedForm<typeof talkForm>;
}) {
  const form = useForm(prepared);
  const [ready, setReady] = useState(false);
  return (
    <form
      {...form.props}
      className={styles.form}
      onSubmit={(event) => {
        form.props.onSubmit(event);
        setReady(!event.defaultPrevented);
        event.preventDefault();
      }}
    >
      <TalkControls form={form} />
      <div className={styles.actions}>
        <Button type="submit">{text({ ja: '送る', en: 'Send' })}</Button>
        <p aria-live="polite" className={styles.note}>
          {ready
            ? text({
                ja: '送れる値になりました。',
                en: 'Ready to send.',
              })
            : ''}
        </p>
      </div>
    </form>
  );
}

type Props = {
  code: readonly CodeLine[];
  prepared: PreparedForm<typeof talkForm>;
};

export function FormDemo({ code, prepared }: Props) {
  const pathname = usePathname();
  return (
    <DemoRoot>
      <DemoWindow
        address={pathname}
        panel={
          <DemoCode
            lines={code}
            value={jsLiteral(prepared.fields.title.input)}
          />
        }
      >
        <BrowserForm prepared={prepared} />
      </DemoWindow>
    </DemoRoot>
  );
}
