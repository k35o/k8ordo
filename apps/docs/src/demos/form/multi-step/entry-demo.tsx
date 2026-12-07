'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Button, FormControl, TextField } from '@k8ordo/ui';
import { useRef, useState, useSyncExternalStore } from 'react';

import type { entryForm } from './entry-definition';

import styles from './entry-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(entryForm)` で導いたもの。 */
  fields: PreparedForm<typeof entryForm>;
};

const subscribe = () => () => {};

// 後のステップはまだ入力していないので、フォーム全体ではなくこのステップの中だけを確かめる
const firstInvalidIn = (
  step: HTMLElement | null,
): HTMLInputElement | undefined =>
  [...(step?.querySelectorAll('input') ?? [])].find(
    (control) => !control.checkValidity(),
  );

export function EntryDemo({ fields }: Props) {
  const form = useForm(fields);
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const stepOne = useRef<HTMLFieldSetElement>(null);
  const { name, email, title, minutes } = form.fields;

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
      <p className={styles.progress}>
        {text({
          ja: `ステップ${String(step + 1)} / 2`,
          en: `Step ${String(step + 1)} of 2`,
        })}
      </p>
      <fieldset
        className={styles.step}
        hidden={hydrated && step !== 0}
        ref={stepOne}
      >
        <legend className={styles.legend}>
          {text({ ja: '連絡先', en: 'Contact' })}
        </legend>
        <FormControl
          errorText={name.error}
          label={text({ ja: '名前', en: 'Name' })}
          renderInput={(props) => (
            <TextField {...props} {...name.props} autoComplete="off" />
          )}
          required={name.required}
        />
        <FormControl
          errorText={email.error}
          label={text({ ja: 'メールアドレス', en: 'Email' })}
          renderInput={(props) => (
            <TextField {...props} {...email.props} autoComplete="off" />
          )}
          required={email.required}
        />
        {hydrated && (
          <div>
            <Button
              onClick={() => {
                const invalid = firstInvalidIn(stepOne.current);
                if (invalid === undefined) {
                  setStep(1);
                  return;
                }
                invalid.focus();
              }}
              variant="solid"
            >
              {text({ ja: '次へ', en: 'Next' })}
            </Button>
          </div>
        )}
      </fieldset>
      <fieldset className={styles.step} hidden={hydrated && step !== 1}>
        <legend className={styles.legend}>
          {text({ ja: '登壇の内容', en: 'The talk' })}
        </legend>
        <FormControl
          errorText={title.error}
          label={text({ ja: 'タイトル', en: 'Title' })}
          renderInput={(props) => (
            <TextField {...props} {...title.props} autoComplete="off" />
          )}
          required={title.required}
        />
        <FormControl
          errorText={minutes.error}
          label={text({ ja: '長さ（分）', en: 'Length (minutes)' })}
          renderInput={(props) => <TextField {...props} {...minutes.props} />}
          required={minutes.required}
        />
        <div className={styles.actions}>
          {hydrated && (
            <Button
              color="base"
              onClick={() => {
                setStep(0);
              }}
              variant="outline"
            >
              {text({ ja: '戻る', en: 'Back' })}
            </Button>
          )}
          {(!hydrated || step === 1) && (
            <Button type="submit" variant="solid">
              {text({ ja: '申し込む', en: 'Submit' })}
            </Button>
          )}
          <p aria-live="polite" className={styles.sent}>
            {sent
              ? text({
                  ja: 'この値なら送信できます。',
                  en: 'These values can be sent.',
                })
              : ''}
          </p>
        </div>
      </fieldset>
    </form>
  );
}
