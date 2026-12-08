import { field } from '@k8ordo/field';
import { defineForm, useForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { FormControl } from '../form-control';
import { PasswordInput } from './password-input';

const fields = prepareForm(
  defineForm({
    fields: {
      password: field.password({
        required: true,
        minLength: 8,
        messages: { tooShort: '8文字以上で入力してください' },
      }),
    },
  }),
);

const LoginForm = () => {
  const form = useForm(fields);
  const { password } = form.fields;

  return (
    <form {...form.props}>
      <FormControl
        errorText={password.error}
        label="パスワード"
        renderInput={(props) => (
          <PasswordInput {...props} {...password.props} />
        )}
        required={password.required}
      />
    </form>
  );
};

// ほかの組み合わせは password-input.stories.tsx の WithForm で確かめる。
// minLength の検査（tooShort）は利用者が編集した値にしか掛からず、ストーリーの
// play の入力はスクリプトからの代入なので、ここだけ本物の入力で打つ
describe('PasswordInput と prepareForm', () => {
  it('短いまま離れると宣言した文言を出す', async () => {
    await render(<LoginForm />);

    await userEvent.fill(
      page.getByRole('textbox', { name: 'パスワード', exact: true }),
      'abc',
    );
    await userEvent.tab();

    await expect
      .element(page.getByText('8文字以上で入力してください'))
      .toBeVisible();
  });
});
