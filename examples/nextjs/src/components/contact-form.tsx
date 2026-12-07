'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Alert, Button, FormControl, TextField, Textarea } from '@k8ordo/ui';
import { useActionState } from 'react';

import type { ContactState } from '../lib/contact-actions';
import type { contactForm } from '../lib/contact-definition';

export function ContactForm({
  action,
  prepared,
}: {
  action: (previous: ContactState, formData: FormData) => Promise<ContactState>;
  prepared: PreparedForm<typeof contactForm>;
}) {
  const [state, formAction] = useActionState(action, {});
  const form = useForm(prepared, { state });
  const { name, email, body } = form.fields;
  return (
    <form className="flex flex-col gap-4" {...form.props} action={formAction}>
      {state.accepted === true && (
        <Alert
          message={text({
            ja: 'お問い合わせを受け付けました',
            en: 'Your message has been received',
          })}
          tone="success"
        />
      )}
      <FormControl
        errorText={name.error}
        label={text({ ja: '名前', en: 'Name' })}
        renderInput={(props) => <TextField {...props} {...name.props} />}
        required={name.required}
      />
      <FormControl
        errorText={email.error}
        label={text({ ja: 'メールアドレス', en: 'Email' })}
        renderInput={(props) => <TextField {...props} {...email.props} />}
        required={email.required}
      />
      <FormControl
        errorText={body.error}
        label={text({ ja: '本文', en: 'Message' })}
        renderInput={(props) => <Textarea {...props} {...body.props} />}
        required={body.required}
      />
      <Button type="submit" variant="solid">
        {text({ ja: '送る', en: 'Send' })}
      </Button>
    </form>
  );
}
