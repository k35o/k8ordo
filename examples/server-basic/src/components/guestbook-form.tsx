'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { useActionState } from 'react';

import { sign } from '../lib/guestbook';
import type { guestbookForm } from '../lib/guestbook-definition';

export function GuestbookForm({
  prepared,
}: {
  prepared: PreparedForm<typeof guestbookForm>;
}) {
  const [state, formAction] = useActionState(sign, {});
  const form = useForm(prepared, { state });
  const { name } = form.fields;
  return (
    <form {...form.props} action={formAction} data-testid="guestbook-form">
      {/* required / maxLength は定義から来る属性 */}
      <input aria-label="name" {...name.props} />
      <button type="submit">{import.meta.env.VITE_SIGN_LABEL}</button>
      {name.error === undefined ? null : (
        <p data-testid="error">{name.error}</p>
      )}
    </form>
  );
}
