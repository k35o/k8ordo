import { field } from '@k8ordo/field';
import { useActionState, useEffect, useLayoutEffect, useState } from 'react';
import type { FC } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { prepareForm } from './derive/prepare-form';
import { HiddenValue } from './hidden-value';
import { parseForm } from './parse/parse-form';
import { defineForm } from './rules/define-form';
import { requiredWhen, sameAs } from './rules/rules';
import type { FormState } from './types';
import { useForm } from './use-form';

const signup = defineForm({
  fields: {
    email: field.email({
      required: true,
      messages: { typeMismatch: 'メールアドレスの形式で入力してください' },
    }),
    password: field.string({
      required: true,
      minLength: 8,
      messages: { tooShort: '8文字以上で入力してください' },
    }),
    confirm: field.string(),
  },
  rules: [sameAs('confirm', 'password', 'パスワードが一致しません')],
});

const derived = prepareForm(signup);

const NO_STATE: FormState = {};

// Captured after each commit so a test can assert what the spread would put in
// the server-rendered markup.
let signupProps: object = {};

const Signup: FC<{
  state?: FormState;
  formErrorAt?: 'top' | 'bottom';
}> = ({ state = NO_STATE, formErrorAt = 'top' }) => {
  const form = useForm(derived, { state });
  useEffect(() => {
    signupProps = form.props;
  });
  const { email } = form.fields;
  const { password } = form.fields;
  const { confirm } = form.fields;
  const formError = form.formError.message !== undefined && (
    <p {...form.formError.props}>{form.formError.message}</p>
  );

  return (
    <form {...form.props}>
      {formErrorAt === 'top' && formError}

      <input aria-label="email" {...email.props} />
      <p data-testid="email-error">{email.error ?? ''}</p>

      <input aria-label="password" {...password.props} />
      <p data-testid="password-error">{password.error ?? ''}</p>

      <input aria-label="confirm" {...confirm.props} />
      <p data-testid="confirm-error">{confirm.error ?? ''}</p>

      {formErrorAt === 'bottom' && formError}

      <p data-testid="dirty">{String(form.isDirty)}</p>
    </form>
  );
};

const codeForm = defineForm({
  fields: {
    code: field.string({
      minLength: 3,
      pattern: '[0-9]+',
      messages: {
        tooShort: '3文字以上で入力してください',
        patternMismatch: '数字で入力してください',
      },
    }),
  },
});

const codeDerived = prepareForm(codeForm);

const Code: FC = () => {
  const form = useForm(codeDerived, { state: NO_STATE });
  const { code } = form.fields;
  return (
    <form {...form.props}>
      <input aria-label="code" {...code.props} />
      <p data-testid="code-error">{code.error ?? ''}</p>
      <input aria-label="other" />
    </form>
  );
};

const listForm = defineForm({
  fields: {
    items: field.list(
      field.object({
        name: field.string({
          required: true,
          messages: { valueMissing: '品名は必須です' },
        }),
      }),
      { max: 2 },
    ),
  },
});
const listFields = prepareForm(listForm);

// 送信の前から行がある状態で始める。行の無い状態から失敗の state を渡すと、
// 行はフォーカスを移すエフェクトの後に描かれ、フォーカス先の候補に入れない
const TWO_ROWS: FormState = { rows: { items: 2 } };

const List: FC<{
  state?: FormState;
  action?: (formData: FormData) => void;
  itemsErrorAt?: 'top' | 'bottom';
}> = ({ state = NO_STATE, action, itemsErrorAt = 'top' }) => {
  const form = useForm(listFields, { state });
  const { items } = form.fields;
  const itemsError = items.error !== undefined && (
    <p {...items.errorProps}>{items.error}</p>
  );

  return (
    <form {...form.props} action={action}>
      {itemsErrorAt === 'top' && itemsError}
      {items.rows.map((row) => (
        <div key={row.key}>
          <input
            aria-label={`name-${String(row.index)}`}
            {...row.fields.name.props}
          />
          <p data-testid={`name-error-${String(row.index)}`}>
            {row.fields.name.error ?? ''}
          </p>
          <button onClick={row.remove} type="button">
            {`remove-${String(row.index)}`}
          </button>
        </div>
      ))}
      {itemsErrorAt === 'bottom' && itemsError}
      <button disabled={!items.canAdd} onClick={items.add} type="button">
        add
      </button>
      <p data-testid="count">{String(items.rows.length)}</p>
    </form>
  );
};

// サーバーだけが知る理由（在庫）で行を断る。ブラウザの検査は通るので、
// 送信は action まで届き、失敗が state で返ってくる
const refuseOutOfStock = (formData: FormData): FormState => {
  const { state } = parseForm(listForm, formData);
  const errors = { ...state.errors };
  for (const [name, value] of formData) {
    if (value === 'ねじ') {
      errors[name] = '在庫がありません';
    }
  }
  return { ...state, errors };
};

const SubmittedList: FC = () => {
  const [state, formAction] = useActionState(
    (_previous: FormState, formData: FormData): Promise<FormState> =>
      Promise.resolve(refuseOutOfStock(formData)),
    {},
  );

  return <List action={formAction} state={state} />;
};

/**
 * Hands `useForm` a new state object on every render, which is what a caller
 * writing `useForm(prepared, { state: {} })` does. Resetting on identity wiped
 * the message the blur had just produced.
 */
const Inline: FC = () => {
  const form = useForm(derived, { state: { errors: {} } });
  const { email } = form.fields;

  return (
    <form {...form.props}>
      <input aria-label="email" {...email.props} />
      <input aria-label="password" {...form.fields.password.props} />
      <p data-testid="email-error">{email.error ?? ''}</p>
    </form>
  );
};

// コミットごとに、画面に出した email の文言を state の token と組で残す
let emailCommits: Array<{
  token: string | undefined;
  error: string | undefined;
}> = [];

const RecordedSignup: FC<{ state: FormState }> = ({ state }) => {
  const form = useForm(derived, { state });
  const { email } = form.fields;
  useLayoutEffect(() => {
    emailCommits.push({ token: state.token, error: email.error });
  });

  return (
    <form {...form.props}>
      <input aria-label="email" {...email.props} />
      <input aria-label="password" {...form.fields.password.props} />
      <p data-testid="email-error">{email.error ?? ''}</p>
    </form>
  );
};

const choiceFields = prepareForm(
  defineForm({
    fields: {
      color: field.enum(['red', 'blue'], { required: true }),
      agree: field.boolean(),
    },
  }),
);

const Choice: FC<{ state?: FormState }> = ({ state = NO_STATE }) => {
  const form = useForm(choiceFields, { state });

  return (
    <form {...form.props}>
      <select aria-label="color" {...form.fields.color.props}>
        <option value="red">red</option>
        <option value="blue">blue</option>
      </select>
      <input aria-label="agree" {...form.fields.agree.props} />
      <p data-testid="dirty">{String(form.isDirty)}</p>
    </form>
  );
};

// title はサーバーだけが断る値で描く。ブラウザの検査は通るので、送信は毎回
// action まで届いて失敗し、選んだ値は state.values で返る。React は action の
// 後にフォームを reset するので、select がそのエコーに戻るかが問われる
const pickForm = defineForm({
  fields: {
    title: field.string(),
    color: field.enum(['red', 'green', 'blue'], { required: true }),
    tags: field.list(field.enum(['a', 'b', 'c'])),
  },
});
const pickFields = prepareForm(pickForm);

const refuseReserved = (formData: FormData): FormState => {
  const { state } = parseForm(pickForm, formData);
  return formData.get('title') === '予約済み'
    ? { ...state, errors: { ...state.errors, title: '使われています' } }
    : state;
};

const SubmittedPick: FC<{ lockedTags?: string[] }> = ({ lockedTags }) => {
  const [state, formAction] = useActionState(
    (_previous: FormState, formData: FormData): Promise<FormState> =>
      Promise.resolve(refuseReserved(formData)),
    {},
  );
  const form = useForm(pickFields, { state });
  const tags = state.values?.tags;
  const tagsInput = form.fields.tags.props;

  return (
    <form {...form.props} action={formAction}>
      <input
        aria-label="title"
        defaultValue="予約済み"
        {...form.fields.title.props}
      />
      <select aria-label="color" {...form.fields.color.props}>
        <option value="red">red</option>
        <option value="green">green</option>
        <option value="blue">blue</option>
      </select>
      <fieldset disabled={lockedTags !== undefined}>
        <select
          aria-label="tags"
          multiple
          {...tagsInput}
          defaultValue={lockedTags ?? tagsInput.defaultValue}
        >
          <option value="a">a</option>
          <option value="b">b</option>
          <option value="c">c</option>
        </select>
      </fieldset>
      <p data-testid="echo-color">{String(state.values?.color ?? '')}</p>
      <p data-testid="echo-tags">{JSON.stringify(tags ?? [])}</p>
      <p data-testid="dirty">{String(form.isDirty)}</p>
    </form>
  );
};

const submit = () => {
  (document.querySelector('form') as HTMLFormElement).requestSubmit();
};

const groupForm = defineForm({
  fields: { tags: field.list(field.enum(['a', 'b'])) },
});
const groupFields = prepareForm(groupForm);

const Group: FC<{ state: FormState }> = ({ state }) => {
  const form = useForm(groupFields, { state });
  const { tags } = form.fields;

  return (
    <form {...form.props}>
      {(['a', 'b'] as const).map((option) => (
        <input
          aria-label={option}
          defaultChecked={tags.props.defaultValue?.includes(option)}
          key={option}
          name={tags.props.name}
          type="checkbox"
          value={option}
        />
      ))}
      <p data-testid="group-input">{JSON.stringify(tags.props)}</p>
    </form>
  );
};

const rowGroupForm = defineForm({
  fields: {
    people: field.list(
      field.object({ tags: field.list(field.enum(['a', 'b'])) }),
    ),
  },
});
const rowGroupFields = prepareForm(rowGroupForm);

const RowGroup: FC<{ state: FormState }> = ({ state }) => {
  const form = useForm(rowGroupFields, { state });

  return (
    <form {...form.props}>
      {form.fields.people.rows.map((row) => (
        <p data-testid="row-group-input" key={row.key}>
          {JSON.stringify(row.fields.tags.props)}
        </p>
      ))}
    </form>
  );
};

const thrownBy = (read: () => unknown): string => {
  try {
    read();
    return '';
  } catch (error) {
    return error instanceof Error ? error.message : '';
  }
};

const UnknownField: FC = () => {
  const form = useForm(groupFields);
  const message = thrownBy(
    // @ts-expect-error untyped code can still ask for a path the form lacks
    () => form.fields.nope,
  );
  return <p data-testid="unknown-field">{message}</p>;
};

const asyncFields = prepareForm(
  defineForm({ fields: { slug: field.string() } }),
);

const checkTaken = (value: string): Promise<string | undefined> =>
  Promise.resolve(value === 'taken' ? '使われています' : undefined);

/** A check whose answers the test hands back itself, in any order. */
const checkByHand = () => {
  const answers: Array<PromiseWithResolvers<string | undefined>> = [];
  const check = (): Promise<string | undefined> => {
    const answer = Promise.withResolvers<string | undefined>();
    answers.push(answer);
    return answer.promise;
  };
  return { answers, check };
};

const AsyncSlug: FC<{
  check?: (value: string) => Promise<string | undefined>;
}> = ({ check = checkTaken }) => {
  const form = useForm(asyncFields, {
    state: NO_STATE,
    checks: { slug: check },
  });
  const { slug } = form.fields;

  return (
    <form {...form.props}>
      <input aria-label="slug" {...slug.props} />
      <p data-testid="slug-error">{slug.error ?? ''}</p>
      <p data-testid="slug-checking">{String(slug.isChecking)}</p>
      <button type="button">away</button>
    </form>
  );
};

const addressFields = prepareForm(
  defineForm({
    fields: { address: field.object({ zip: field.string() }) },
  }),
);

const NestedCheck: FC = () => {
  const form = useForm(addressFields, {
    checks: { address: { zip: checkTaken } },
  });
  const { zip } = form.fields.address;

  return (
    <form {...form.props}>
      <input aria-label="zip" {...zip.props} />
      <p data-testid="zip-error">{zip.error ?? ''}</p>
      <button type="button">away</button>
    </form>
  );
};

const filterForm = defineForm({
  fields: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    inStock: field.boolean(),
    sort: field.enum(['new', 'old']),
    tags: field.list(field.enum(['sale', 'used'])),
  },
});

type FilterValues = {
  q: string;
  page: number;
  inStock: boolean;
  sort: 'new' | 'old' | undefined;
  tags: Array<'sale' | 'used'>;
};

const StartedFilter: FC<{ values: FilterValues }> = ({ values }) => {
  const form = useForm(prepareForm(filterForm, { values }));
  const { tags } = form.fields;
  return (
    <form {...form.props}>
      <input aria-label="q" {...form.fields.q.props} />
      <input aria-label="page" {...form.fields.page.props} />
      <input aria-label="in stock" {...form.fields.inStock.props} />
      <select aria-label="sort" {...form.fields.sort.props}>
        <option value="">any</option>
        <option value="new">new</option>
        <option value="old">old</option>
      </select>
      {(['sale', 'used'] as const).map((tag) => (
        <input
          aria-label={tag}
          defaultChecked={tags.props.defaultValue?.includes(tag)}
          key={tag}
          name={tags.props.name}
          type="checkbox"
          value={tag}
        />
      ))}
      <p data-testid="filter-dirty">{String(form.isDirty)}</p>
    </form>
  );
};

const valueOf = (label: string): string =>
  (document.querySelector(`[aria-label="${label}"]`) as HTMLInputElement).value;
const checkedOf = (label: string): boolean =>
  (document.querySelector(`[aria-label="${label}"]`) as HTMLInputElement)
    .checked;

const editorFields = prepareForm(
  defineForm({ fields: { body: field.string() } }),
);

const Editor: FC = () => {
  const [body, setBody] = useState('初稿');
  const form = useForm(editorFields, { state: NO_STATE });

  return (
    <form {...form.props}>
      <HiddenValue {...form.fields.body.hidden} value={body} />
      <button
        onClick={() => {
          setBody('推敲済み');
        }}
        type="button"
      >
        edit
      </button>
      <p data-testid="dirty">{String(form.isDirty)}</p>
    </form>
  );
};

// action は毎回同じ内容の state を返す。state の変化では何も戻らないので、
// React が action の後にフォームを戻すことそのものを useForm が聞いているかが
// 問われる
const Submitted: FC = () => {
  const [state, formAction] = useActionState(
    (): Promise<FormState> => Promise.resolve({}),
    {},
  );
  const form = useForm(derived, { state });
  const { email } = form.fields;

  return (
    <form {...form.props} action={formAction}>
      <input aria-label="email" {...email.props} />
      <p data-testid="email-error">{email.error ?? ''}</p>
      <p data-testid="dirty">{String(form.isDirty)}</p>
      <button type="submit">send</button>
    </form>
  );
};

// 送信時の検査だけを見る。action が呼ばれたかどうかで、送信が止まったかを読む
const Guarded: FC<{ action: (formData: FormData) => void }> = ({ action }) => {
  const form = useForm(derived);
  const { email } = form.fields;
  const { password } = form.fields;
  const { confirm } = form.fields;

  return (
    <form {...form.props} action={action}>
      <input aria-label="email" {...email.props} />
      <p data-testid="email-error">{email.error ?? ''}</p>
      <input aria-label="password" {...password.props} />
      <p data-testid="password-error">{password.error ?? ''}</p>
      <input aria-label="confirm" {...confirm.props} />
      <p data-testid="confirm-error">{confirm.error ?? ''}</p>
      <button type="submit">send</button>
      <button formNoValidate type="submit">
        draft
      </button>
    </form>
  );
};

const newsletterFields = prepareForm(
  defineForm({
    fields: {
      email: field.email({
        required: true,
        messages: { typeMismatch: 'メールアドレスの形式で入力してください' },
      }),
    },
  }),
);

// 同意のチェックボックスはフォームの宣言にない。サーバーは読まないが、書いた
// required はブラウザの制約として残る
const Newsletter: FC<{ action: (formData: FormData) => void }> = ({
  action,
}) => {
  const form = useForm(newsletterFields);
  const { email } = form.fields;

  return (
    <form {...form.props} action={action}>
      <input aria-label="email" {...email.props} />
      <p data-testid="email-error">{email.error ?? ''}</p>
      <input aria-label="agree" name="agree" required type="checkbox" />
      <button type="submit">subscribe</button>
    </form>
  );
};

const review = defineForm({
  fields: {
    status: field.enum(['approved', 'rejected'], { required: true }),
    reason: field.string(),
  },
  rules: [
    requiredWhen(
      'reason',
      'status',
      'rejected',
      '却下の理由を入力してください',
    ),
  ],
});
const reviewFields = prepareForm(review);

// 却下が選ばれた状態で描かれ、誰も何も入力しないまま送信される
const Review: FC<{ action: (formData: FormData) => void }> = ({ action }) => {
  const form = useForm(reviewFields, {
    state: { values: { status: 'rejected' } },
  });
  const { status } = form.fields;
  const { reason } = form.fields;

  return (
    <form {...form.props} action={action}>
      <select aria-label="status" {...status.props}>
        <option value="approved">approved</option>
        <option value="rejected">rejected</option>
      </select>
      <input aria-label="reason" {...reason.props} />
      <p data-testid="reason-error">{reason.error ?? ''}</p>
      <button type="submit">send</button>
    </form>
  );
};

const filterFields = prepareForm(
  defineForm({
    fields: {
      min: field.number({
        required: true,
        messages: { valueMissing: '数値を入力してください' },
      }),
    },
  }),
);

// action を持たない GET の絞り込みフォーム。送信はブラウザの遷移そのもの
const Filter: FC = () => {
  const form = useForm(filterFields);

  return (
    <form method="get" {...form.props}>
      <input aria-label="min" {...form.fields.min.props} />
      <p data-testid="min-error">{form.fields.min.error ?? ''}</p>
      <button type="submit">filter</button>
    </form>
  );
};

const topicsFields = prepareForm(
  defineForm({
    fields: {
      topics: field.list(field.enum(['a', 'b', 'c']), {
        min: 2,
        messages: { tooFew: '2つ以上選んでください' },
      }),
    },
  }),
);

const Topics: FC<{ action: (formData: FormData) => void }> = ({ action }) => {
  const form = useForm(topicsFields);
  const { topics } = form.fields;

  return (
    <form {...form.props} action={action}>
      {(['a', 'b', 'c'] as const).map((option) => (
        <input
          aria-label={option}
          key={option}
          name={topics.props.name}
          type="checkbox"
          value={option}
        />
      ))}
      <p data-testid="topics-error">{topics.error ?? ''}</p>
      <p data-testid="topics-required">{String(topics.required)}</p>
      <button type="submit">send</button>
    </form>
  );
};

/**
 * 送信が止められたかを window で読む。テストのページが遷移しないよう、
 * 読んだあとはこちらでも止める。
 */
const watchSubmits = async (
  run: (stopped: () => boolean | undefined) => Promise<void>,
): Promise<void> => {
  let stopped: boolean | undefined;
  const listen = (event: SubmitEvent): void => {
    stopped = event.defaultPrevented;
    event.preventDefault();
  };
  window.addEventListener('submit', listen);
  try {
    await run(() => stopped);
  } finally {
    window.removeEventListener('submit', listen);
  }
};

const draftFields = prepareForm(
  defineForm({ fields: { title: field.string(), body: field.string() } }),
);

const Draft: FC = () => {
  const [body, setBody] = useState('初稿');
  const form = useForm(draftFields);

  return (
    <form {...form.props}>
      <input aria-label="title" {...form.fields.title.props} />
      <HiddenValue {...form.fields.body.hidden} value={body} />
      <button
        onClick={() => {
          setBody('推敲済み');
        }}
        type="button"
      >
        edit
      </button>
      <p data-testid="dirty">{String(form.isDirty)}</p>
    </form>
  );
};

describe('useForm in a browser', () => {
  it('spreads the derived attributes onto the real element', async () => {
    const screen = await render(<Signup />);
    const email = screen.getByLabelText('email');

    await expect.element(email).toHaveAttribute('type', 'email');
    await expect.element(email).toHaveAttribute('required');
    await expect.element(email).toHaveAttribute('name', 'email');
  });

  it("shows the field's own words once the browser rejects the value", async () => {
    const screen = await render(<Signup />);

    await screen.getByLabelText('email').fill('not-an-email');
    await screen.getByLabelText('password').click();

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('メールアドレスの形式で入力してください');
  });

  it('refuses a value that breaks two checks in the words parseForm gives', async () => {
    const screen = await render(<Code />);

    await screen.getByLabelText('code').fill('ab');
    await screen.getByLabelText('other').click();

    await expect
      .element(screen.getByTestId('code-error'))
      .toHaveTextContent('3文字以上で入力してください');
    const submitted = new FormData();
    submitted.append('code', 'ab');
    expect(parseForm(codeForm, submitted).state.errors).toStrictEqual({
      code: '3文字以上で入力してください',
    });
  });

  it('falls back to the built-in words for a refusal the field gives none for', async () => {
    const screen = await render(<Signup />);

    await screen.getByLabelText('email').click();
    await screen.getByLabelText('password').click();

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('入力してください');
  });

  it('does not raise an error mid-word, only refreshes one already shown', async () => {
    const screen = await render(<Signup />);

    // Typing an invalid value without leaving the field stays quiet.
    await screen.getByLabelText('password').fill('short');
    await expect
      .element(screen.getByTestId('password-error'))
      .toHaveTextContent('');

    // After blur it appears, and then clears as soon as it is fixed.
    await screen.getByLabelText('email').click();
    await expect
      .element(screen.getByTestId('password-error'))
      .toHaveTextContent('8文字以上で入力してください');

    await screen.getByLabelText('password').fill('long-enough-password');
    await expect
      .element(screen.getByTestId('password-error'))
      .toHaveTextContent('');
  });

  it('applies a cross-field rule through setCustomValidity', async () => {
    const screen = await render(<Signup />);

    await screen.getByLabelText('password').fill('hunter2hunter2');
    await screen.getByLabelText('confirm').fill('something-else');
    await screen.getByLabelText('email').click();

    await expect
      .element(screen.getByTestId('confirm-error'))
      .toHaveTextContent('パスワードが一致しません');

    await screen.getByLabelText('confirm').fill('hunter2hunter2');
    await screen.getByLabelText('email').click();
    await expect
      .element(screen.getByTestId('confirm-error'))
      .toHaveTextContent('');
  });

  it('shows a server error and clears it once that field is edited', async () => {
    const screen = await render(
      <Signup state={{ errors: { email: 'すでに登録されています' } }} />,
    );

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('すでに登録されています');

    await screen.getByLabelText('email').fill('other@example.com');
    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('');
  });

  it('keeps a client error when the caller passes a fresh state each render', async () => {
    const screen = await render(<Inline />);
    await screen.getByLabelText('email').fill('not-an-email');
    await screen.getByLabelText('password').click();

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('メールアドレスの形式で入力してください');
  });

  it('reads isDirty back from the DOM', async () => {
    const screen = await render(<Signup />);

    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
    await screen.getByLabelText('email').fill('k8o@example.com');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');
  });

  it('forgets messages, edits and isDirty when the form is reset', async () => {
    const screen = await render(
      <Signup state={{ errors: { email: 'すでに登録されています' } }} />,
    );

    await screen.getByLabelText('password').fill('short');
    await screen.getByLabelText('email').click();
    await expect
      .element(screen.getByTestId('password-error'))
      .toHaveTextContent('8文字以上で入力してください');
    await screen.getByLabelText('email').fill('other@example.com');
    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');

    (document.querySelector('form') as HTMLFormElement).reset();

    await expect
      .element(screen.getByTestId('password-error'))
      .toHaveTextContent('');
    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
    // The edit that hid the server's answer is gone with the value.
    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('すでに登録されています');
  });

  it('stays dirty after a reset while a HiddenValue holds edited state', async () => {
    const screen = await render(<Draft />);

    await screen.getByLabelText('title').fill('題名');
    await screen.getByRole('button', { name: 'edit' }).click();
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');

    (document.querySelector('form') as HTMLFormElement).reset();

    // The browser restores the input; the hidden value is React's to write
    // back, and it does, so the form is not clean.
    await expect.element(screen.getByLabelText('title')).toHaveValue('');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');
  });

  it('takes the rows back to the baseline when the form is reset', async () => {
    const screen = await render(<List />);

    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByRole('button', { name: 'add' }).click();
    await expect.element(screen.getByTestId('count')).toHaveTextContent('2');

    (document.querySelector('form') as HTMLFormElement).reset();

    await expect.element(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it("hears React's own reset after an action and starts clean", async () => {
    const screen = await render(<Submitted />);

    await screen.getByLabelText('email').fill('k8o@example.com');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');

    await screen.getByRole('button', { name: 'send' }).click();

    await expect.element(screen.getByLabelText('email')).toHaveValue('');
    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
  });

  it('adds a row, numbers its name, and stops at the declared bound', async () => {
    const screen = await render(<List />);

    await screen.getByRole('button', { name: 'add' }).click();
    await expect
      .element(screen.getByLabelText('name-0'))
      .toHaveAttribute('name', 'items[0].name');

    await screen.getByRole('button', { name: 'add' }).click();
    await expect.element(screen.getByTestId('count')).toHaveTextContent('2');
    await expect
      .element(screen.getByRole('button', { name: 'add' }))
      .toBeDisabled();
  });

  it('keeps the surviving rows values when a row is removed', async () => {
    const screen = await render(<List />);

    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByLabelText('name-0').fill('ねじ');
    await screen.getByLabelText('name-1').fill('ばね');

    await screen.getByRole('button', { name: 'remove-0' }).click();

    // The second row survives with its value and takes over index 0.
    await expect.element(screen.getByTestId('count')).toHaveTextContent('1');
    await expect.element(screen.getByLabelText('name-0')).toHaveValue('ばね');
  });

  it('keeps an error attached to its row when an earlier row is removed', async () => {
    const screen = await render(<List />);

    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByLabelText('name-0').fill('ねじ');
    // Blur the empty second row so its error is on screen.
    await screen.getByLabelText('name-1').click();
    await screen.getByLabelText('name-0').click();
    await expect
      .element(screen.getByTestId('name-error-1'))
      .toHaveTextContent('品名は必須です');

    await screen.getByRole('button', { name: 'remove-0' }).click();

    // The invalid row now renders as index 0 and its message came with it.
    await expect
      .element(screen.getByTestId('name-error-0'))
      .toHaveTextContent('品名は必須です');
  });

  it('moves focus into a row added on the client when that row fails the submit', async () => {
    const screen = await render(<List />);
    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByRole('button', { name: 'add' }).click();

    await screen.rerender(
      <List
        state={{
          errors: { 'items[1].name': '品名は必須です' },
          rows: { items: 2 },
          token: '1',
        }}
      />,
    );

    await expect.element(screen.getByLabelText('name-1')).toHaveFocus();
  });

  it('keeps focus in a failed row through the reset React runs after an action', async () => {
    const screen = await render(<SubmittedList />);
    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByRole('button', { name: 'add' }).click();
    await screen.getByLabelText('name-0').fill('ボルト');
    await screen.getByLabelText('name-1').fill('ねじ');

    (document.querySelector('form') as HTMLFormElement).requestSubmit();

    await expect
      .element(screen.getByTestId('name-error-1'))
      .toHaveTextContent('在庫がありません');
    await expect.element(screen.getByLabelText('name-1')).toHaveFocus();
  });

  it('shows the echoed choice in a select after the reset React runs after a failed action', async () => {
    const screen = await render(<SubmittedPick />);

    await screen.getByLabelText('color').selectOptions('blue');
    submit();

    await expect
      .element(screen.getByTestId('echo-color'))
      .toHaveTextContent('blue');
    await expect.element(screen.getByLabelText('color')).toHaveValue('blue');
  });

  it('makes the latest echo the choice a select resets to, dropping the earlier one', async () => {
    const screen = await render(<SubmittedPick />);
    await screen.getByLabelText('color').selectOptions('blue');
    submit();
    await expect
      .element(screen.getByTestId('echo-color'))
      .toHaveTextContent('blue');
    // blue より前の option を選ぶ。前のエコーが既定値に残っていると、reset は
    // 文書順で後ろにある blue を選ぶ
    await screen.getByLabelText('color').selectOptions('green');
    submit();
    await expect
      .element(screen.getByTestId('echo-color'))
      .toHaveTextContent('green');

    (document.querySelector('form') as HTMLFormElement).reset();

    await expect.element(screen.getByLabelText('color')).toHaveValue('green');
  });

  it("measures isDirty and a later reset against a select's echoed choice", async () => {
    const screen = await render(<SubmittedPick />);
    await screen.getByLabelText('color').selectOptions('blue');
    submit();
    await expect
      .element(screen.getByTestId('echo-color'))
      .toHaveTextContent('blue');

    await screen.getByLabelText('color').selectOptions('red');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');
    (document.querySelector('form') as HTMLFormElement).reset();

    await expect.element(screen.getByLabelText('color')).toHaveValue('blue');
    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
  });

  it('shows exactly the latest echoed choices in a multiple select after a failed action', async () => {
    const screen = await render(<SubmittedPick />);

    await screen.getByLabelText('tags').selectOptions(['a', 'c']);
    submit();
    await expect
      .element(screen.getByTestId('echo-tags'))
      .toHaveTextContent('["a","c"]');
    await screen.getByLabelText('tags').selectOptions(['b']);
    submit();

    await expect
      .element(screen.getByTestId('echo-tags'))
      .toHaveTextContent('["b"]');
    // toHaveValue は配列を部分集合として比べ、何も選ばれていなくても通る
    const tags = screen.getByLabelText('tags').element() as HTMLSelectElement;
    await expect
      .poll(() => [...tags.selectedOptions].map((option) => option.value))
      .toEqual(['b']);
  });

  it('leaves a disabled select on its own choice, since it submitted none', async () => {
    const screen = await render(<SubmittedPick lockedTags={['a', 'c']} />);

    await screen.getByLabelText('color').selectOptions('blue');
    submit();

    // チェックボックス群の欄は、何も送らなくても [] で返る
    await expect
      .element(screen.getByTestId('echo-color'))
      .toHaveTextContent('blue');
    await expect
      .element(screen.getByTestId('echo-tags'))
      .toHaveTextContent('[]');
    const tags = screen.getByLabelText('tags').element() as HTMLSelectElement;
    await expect
      .poll(() => [...tags.selectedOptions].map((option) => option.value))
      .toEqual(['a', 'c']);
  });

  it('clears a cross-field message when the other field is the one fixed', async () => {
    const screen = await render(<Signup />);

    await screen.getByLabelText('password').fill('hunter2hunter2');
    await screen.getByLabelText('confirm').fill('something-else');
    await screen.getByLabelText('email').click();
    await expect
      .element(screen.getByTestId('confirm-error'))
      .toHaveTextContent('パスワードが一致しません');

    // Fix the mismatch from the password side; confirm is never touched again.
    await screen.getByLabelText('password').fill('something-else');
    await expect
      .element(screen.getByTestId('confirm-error'))
      .toHaveTextContent('');
  });

  it('never commits what the client worked out before a new result beside that result', async () => {
    emailCommits = [];
    const screen = await render(
      <RecordedSignup state={{ errors: {}, token: '1' }} />,
    );
    await screen.getByLabelText('email').fill('not-an-email');
    await screen.getByLabelText('password').click();
    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('メールアドレスの形式で入力してください');

    await screen.rerender(
      <RecordedSignup
        state={{ errors: { email: 'すでに登録されています' }, token: '2' }}
      />,
    );

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('すでに登録されています');
    // フォーカスが移る blur でもう一度描くので、コミットの数は数えない
    expect(
      new Set(
        emailCommits
          .filter((commit) => commit.token === '2')
          .map((commit) => commit.error),
      ),
    ).toStrictEqual(new Set(['すでに登録されています']));
  });

  it('re-shows the errors of an identical second failed submit via the token', async () => {
    const screen = await render(
      <Signup
        state={{ errors: { email: 'すでに登録されています' }, token: '1' }}
      />,
    );

    await screen.getByLabelText('email').fill('other@example.com');
    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('');

    // Same content, new token: the server did answer again.
    await screen.rerender(
      <Signup
        state={{ errors: { email: 'すでに登録されています' }, token: '2' }}
      />,
    );
    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('すでに登録されています');
  });

  it('moves focus to the first failed field on the page, not the first one the server reported', async () => {
    const screen = await render(<Signup />);

    await screen.rerender(
      <Signup
        state={{
          errors: {
            confirm: 'パスワードが一致しません',
            email: 'すでに登録されています',
          },
          token: '1',
        }}
      />,
    );

    await expect.element(screen.getByLabelText('email')).toHaveFocus();
  });

  it('moves focus to the form-level message when no field failed', async () => {
    const screen = await render(<Signup />);

    await screen.rerender(
      <Signup state={{ formError: '登録を受け付けていません', token: '1' }} />,
    );

    await expect
      .element(screen.getByText('登録を受け付けていません'))
      .toHaveFocus();
  });

  it('moves focus to the form-level message when it comes before the failed fields', async () => {
    const screen = await render(<Signup />);

    await screen.rerender(
      <Signup
        state={{
          errors: { email: 'すでに登録されています' },
          formError: '登録を受け付けていません',
          token: '1',
        }}
      />,
    );

    await expect
      .element(screen.getByText('登録を受け付けていません'))
      .toHaveFocus();
  });

  it('moves focus to the first failed field when the form-level message comes after it', async () => {
    const screen = await render(<Signup formErrorAt="bottom" />);

    await screen.rerender(
      <Signup
        formErrorAt="bottom"
        state={{
          errors: { email: 'すでに登録されています' },
          formError: '登録を受け付けていません',
          token: '1',
        }}
      />,
    );

    await expect.element(screen.getByLabelText('email')).toHaveFocus();
  });

  it("moves focus to an array's own message when no row failed", async () => {
    const screen = await render(<List state={TWO_ROWS} />);

    await screen.rerender(
      <List
        state={{
          errors: { items: '品名が重複しています' },
          rows: { items: 2 },
          token: '1',
        }}
      />,
    );

    await expect
      .element(screen.getByText('品名が重複しています'))
      .toHaveFocus();
  });

  it("moves focus to an array's own message when it comes before the failed rows", async () => {
    const screen = await render(<List state={TWO_ROWS} />);

    await screen.rerender(
      <List
        state={{
          errors: {
            'items[1].name': 'この品名は扱っていません',
            items: '品名が重複しています',
          },
          rows: { items: 2 },
          token: '1',
        }}
      />,
    );

    await expect
      .element(screen.getByText('品名が重複しています'))
      .toHaveFocus();
  });

  it("moves focus to the first failed row when the array's own message comes after it", async () => {
    const screen = await render(
      <List itemsErrorAt="bottom" state={TWO_ROWS} />,
    );

    await screen.rerender(
      <List
        itemsErrorAt="bottom"
        state={{
          errors: {
            'items[1].name': 'この品名は扱っていません',
            items: '品名が重複しています',
          },
          rows: { items: 2 },
          token: '1',
        }}
      />,
    );

    await expect.element(screen.getByLabelText('name-1')).toHaveFocus();
  });

  it('marks the form dirty when a select changes', async () => {
    const screen = await render(<Choice />);

    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
    await screen.getByLabelText('color').selectOptions('blue');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');
  });

  it('reads a select with no selected option as clean once a reset puts back its first option', async () => {
    const screen = await render(<Choice />);

    await screen.getByLabelText('color').selectOptions('blue');
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');
    (document.querySelector('form') as HTMLFormElement).reset();

    await expect.element(screen.getByLabelText('color')).toHaveValue('red');
    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
  });

  it('restores a checked box from the echo through defaultChecked', async () => {
    const screen = await render(
      <Choice state={{ values: { color: 'blue', agree: 'true' } }} />,
    );

    await expect.element(screen.getByLabelText('agree')).toBeChecked();
  });

  it('reads a box absent from the echo as unchecked', async () => {
    const screen = await render(
      <Choice state={{ values: { color: 'blue' } }} />,
    );

    await expect.element(screen.getByLabelText('agree')).not.toBeChecked();
  });

  it('echoes a one-box group as an array on input.defaultValue', async () => {
    const formData = new FormData();
    formData.append('tags', 'a');
    const { state } = parseForm(groupForm, formData);

    const screen = await render(<Group state={state} />);

    await expect.element(screen.getByLabelText('a')).toBeChecked();
    await expect.element(screen.getByLabelText('b')).not.toBeChecked();
    await expect
      .element(screen.getByTestId('group-input'))
      .toHaveTextContent('{"name":"tags","defaultValue":["a"]}');
  });

  it('echoes a checkbox group inside a row on its input as well', async () => {
    const formData = new FormData();
    formData.append('people[0].tags', 'b');
    const { state } = parseForm(rowGroupForm, formData);

    const screen = await render(<RowGroup state={state} />);

    await expect
      .element(screen.getByTestId('row-group-input'))
      .toHaveTextContent('{"name":"people[0].tags","defaultValue":["b"]}');
  });

  it('names useForm and the path when asked for a field the form lacks', async () => {
    const screen = await render(<UnknownField />);
    const message = screen.getByTestId('unknown-field').element();

    await expect
      .poll(() => message.textContent)
      .toBe("useForm: the form has no field 'nope'");
  });

  it('hears a HiddenValue change for isDirty like any other control', async () => {
    const screen = await render(<Editor />);

    await expect
      .element(screen.getByTestId('dirty'))
      .toHaveTextContent('false');
    await screen.getByRole('button', { name: 'edit' }).click();
    await expect.element(screen.getByTestId('dirty')).toHaveTextContent('true');
  });

  it('submits a HiddenValue under the name its field submits under', async () => {
    await render(<Editor />);

    const form = document.querySelector('form') as HTMLFormElement;
    expect([...new FormData(form)]).toStrictEqual([['body', '初稿']]);
  });

  it('turns native validation off with JavaScript, never in the markup', async () => {
    const screen = await render(<Signup />);
    await expect.element(screen.getByLabelText('email')).toBeVisible();

    // Not a rendered prop — the server's HTML carries no novalidate, so a
    // person without JavaScript keeps the browser's own checks. The hook
    // takes over through the ref once mounted.
    expect(Object.keys(signupProps)).not.toContain('noValidate');
    const email = screen.getByLabelText('email').element() as HTMLInputElement;
    expect(email.form?.noValidate).toBe(true);
  });

  it('stops a failing submission, checking the fields nobody touched', async () => {
    const action = vi.fn<(formData: FormData) => void>();
    const screen = await render(<Guarded action={action} />);

    await screen.getByRole('button', { name: 'send' }).click();

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('入力してください');
    await expect
      .element(screen.getByTestId('password-error'))
      .toHaveTextContent('入力してください');
    expect(action).not.toHaveBeenCalled();
  });

  it('moves focus to the first failed field on the page when it stops a submission', async () => {
    const screen = await render(
      <Guarded action={vi.fn<(formData: FormData) => void>()} />,
    );

    await screen.getByLabelText('email').fill('k8o@example.com');
    await screen.getByRole('button', { name: 'send' }).click();

    await expect.element(screen.getByLabelText('password')).toHaveFocus();
  });

  it('hands a failing field the form does not declare to the browser to report, since it has no message for it', async () => {
    const action = vi.fn<(formData: FormData) => void>();
    const screen = await render(<Newsletter action={action} />);
    const agree = screen.getByLabelText('agree').element() as HTMLInputElement;
    const reported = vi.fn<() => void>();
    // 吹き出しは止めて、届いたことだけを数える。Firefox の吹き出しは欄が
    // 消えたあとも残り、あとのテストの操作を横取りする
    agree.addEventListener('invalid', (event) => {
      event.preventDefault();
      reported();
    });

    await screen.getByLabelText('email').fill('k8o@example.com');
    await screen.getByRole('button', { name: 'subscribe' }).click();

    // noValidate の下で吹き出しを出すのは reportValidity() で、それが invalid
    // を投げる。欄の値を読むだけ（validity）では投げない
    await expect.poll(() => reported.mock.calls.length).toBe(1);
    await expect.element(screen.getByLabelText('agree')).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it('leaves the browser silent while a field it has a message for fails first', async () => {
    const screen = await render(
      <Newsletter action={vi.fn<(formData: FormData) => void>()} />,
    );
    const agree = screen.getByLabelText('agree').element() as HTMLInputElement;
    const reported = vi.fn<() => void>();
    agree.addEventListener('invalid', reported);

    await screen.getByRole('button', { name: 'subscribe' }).click();

    await expect
      .element(screen.getByTestId('email-error'))
      .toHaveTextContent('入力してください');
    await expect.element(screen.getByLabelText('email')).toHaveFocus();
    expect(reported).not.toHaveBeenCalled();
  });

  it('runs the cross-field rules on submit even when nothing was typed', async () => {
    const action = vi.fn<(formData: FormData) => void>();
    const screen = await render(<Review action={action} />);

    await screen.getByRole('button', { name: 'send' }).click();

    await expect
      .element(screen.getByTestId('reason-error'))
      .toHaveTextContent('却下の理由を入力してください');
    await expect.element(screen.getByLabelText('reason')).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it('lets a submission through once every field passes', async () => {
    const action = vi.fn<(formData: FormData) => void>();
    const screen = await render(<Guarded action={action} />);

    await screen.getByLabelText('email').fill('k8o@example.com');
    await screen.getByLabelText('password').fill('hunter2hunter2');
    await screen.getByLabelText('confirm').fill('hunter2hunter2');
    await screen.getByRole('button', { name: 'send' }).click();

    await expect.poll(() => action.mock.calls.length).toBe(1);
  });

  it('lets a formNoValidate button submit unchecked, as the browser does', async () => {
    const action = vi.fn<(formData: FormData) => void>();
    const screen = await render(<Guarded action={action} />);

    await screen.getByRole('button', { name: 'draft' }).click();

    await expect.poll(() => action.mock.calls.length).toBe(1);
  });

  it('stops a GET form that has no action behind it', async () => {
    await watchSubmits(async (stopped) => {
      const screen = await render(<Filter />);

      await screen.getByRole('button', { name: 'filter' }).click();

      await expect.poll(stopped).toBe(true);
      await expect
        .element(screen.getByTestId('min-error'))
        .toHaveTextContent('数値を入力してください');
      await expect.element(screen.getByLabelText('min')).toHaveFocus();
    });
  });

  it('lets a GET form through once it passes', async () => {
    await watchSubmits(async (stopped) => {
      const screen = await render(<Filter />);

      await screen.getByLabelText('min').fill('5');
      await screen.getByRole('button', { name: 'filter' }).click();

      await expect.poll(stopped).toBe(false);
    });
  });

  it('marks a group required when its list needs a box, without requiring any one box', async () => {
    const screen = await render(<Topics action={vi.fn()} />);

    await expect
      .element(screen.getByTestId('topics-required'))
      .toHaveTextContent('true');
    await expect.element(screen.getByLabelText('a')).not.toBeRequired();
  });

  it('stops a submission on the count a group declares and focuses the group', async () => {
    const action = vi.fn<(formData: FormData) => void>();
    const screen = await render(<Topics action={action} />);

    await screen.getByLabelText('b').click();
    // ボタンを押すと、先に blur がメッセージを出してボタンが下へずれ、
    // クリックが外れる。送信そのものを見たいので、DOM から送る
    (document.querySelector('form') as HTMLFormElement).requestSubmit();

    await expect
      .element(screen.getByTestId('topics-error'))
      .toHaveTextContent('2つ以上選んでください');
    // グループの検証は先頭のボックスが代表して持つ
    await expect.element(screen.getByLabelText('a')).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it('starts every control from the values prepareForm was handed', async () => {
    await render(
      <StartedFilter
        values={{
          q: 'shoes',
          page: 1,
          inStock: true,
          sort: 'old',
          tags: ['used'],
        }}
      />,
    );

    expect(valueOf('q')).toBe('shoes');
    // 宣言の既定値と同じ値も、入力欄には書く
    expect(valueOf('page')).toBe('1');
    expect(checkedOf('in stock')).toBe(true);
    expect(valueOf('sort')).toBe('old');
    expect([checkedOf('sale'), checkedOf('used')]).toStrictEqual([false, true]);
  });

  it('puts the form back to the values a later render starts it from, edits and all', async () => {
    const first: FilterValues = {
      q: 'shoes',
      page: 2,
      inStock: true,
      sort: 'old',
      tags: ['used'],
    };
    const screen = await render(<StartedFilter values={first} />);
    await screen.getByLabelText('q').fill('boots');
    await expect
      .element(screen.getByTestId('filter-dirty'))
      .toHaveTextContent('true');

    await screen.rerender(
      <StartedFilter
        values={{ q: 'hats', page: 3, inStock: false, sort: 'new', tags: [] }}
      />,
    );

    await expect
      .element(screen.getByTestId('filter-dirty'))
      .toHaveTextContent('false');
    expect(valueOf('q')).toBe('hats');
    expect(valueOf('page')).toBe('3');
    expect(checkedOf('in stock')).toBe(false);
    expect(valueOf('sort')).toBe('new');
    expect([checkedOf('sale'), checkedOf('used')]).toStrictEqual([
      false,
      false,
    ]);
  });

  it('empties a control whose value a later render leaves out', async () => {
    const screen = await render(
      <StartedFilter
        values={{
          q: 'shoes',
          page: 2,
          inStock: true,
          sort: 'old',
          tags: ['sale'],
        }}
      />,
    );

    await screen.rerender(
      <StartedFilter
        values={{ q: '', page: 1, inStock: false, sort: undefined, tags: [] }}
      />,
    );

    await expect.poll(() => valueOf('q')).toBe('');
    expect(valueOf('page')).toBe('1');
    expect(checkedOf('in stock')).toBe(false);
    expect(valueOf('sort')).toBe('');
    expect(checkedOf('sale')).toBe(false);
  });

  it('keeps what the person typed when a later render starts from the same values', async () => {
    const values: FilterValues = {
      q: 'shoes',
      page: 1,
      inStock: false,
      sort: undefined,
      tags: [],
    };
    const screen = await render(<StartedFilter values={values} />);
    await screen.getByLabelText('q').fill('boots');

    await screen.rerender(<StartedFilter values={{ ...values }} />);

    expect(valueOf('q')).toBe('boots');
    await expect
      .element(screen.getByTestId('filter-dirty'))
      .toHaveTextContent('true');
  });

  // The async checks are last on purpose: their answers land from plain
  // promises, outside act(), and the act bookkeeping they trip must not poison
  // a later render.
  it('keeps the newest answer when an answer about an older value lands after it', async () => {
    const { answers, check } = checkByHand();
    const screen = await render(<AsyncSlug check={check} />);
    const slug = screen.getByLabelText('slug');

    await slug.fill('first');
    await screen.getByRole('button', { name: 'away' }).click();
    await slug.fill('second');
    await screen.getByRole('button', { name: 'away' }).click();

    answers[1]?.resolve('second は使われています');
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('second は使われています');

    answers[0]?.resolve('first は使われています');
    await answers[0]?.promise;

    expect((slug.element() as HTMLInputElement).validationMessage).toBe(
      'second は使われています',
    );
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('second は使われています');
  });

  it('keeps the newest answer when an older answer about the same value lands after it', async () => {
    const { answers, check } = checkByHand();
    const screen = await render(<AsyncSlug check={check} />);
    const slug = screen.getByLabelText('slug');

    // Leaving the field again while the first answer is still out asks again.
    await slug.fill('k8o');
    await screen.getByRole('button', { name: 'away' }).click();
    await slug.click();
    await screen.getByRole('button', { name: 'away' }).click();

    answers[1]?.resolve(undefined);
    answers[0]?.resolve('使われています');
    await answers[0]?.promise;

    expect((slug.element() as HTMLInputElement).validationMessage).toBe('');
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('');
  });

  it('says the field is being checked until its answer lands', async () => {
    const { answers, check } = checkByHand();
    const screen = await render(<AsyncSlug check={check} />);

    await expect
      .element(screen.getByTestId('slug-checking'))
      .toHaveTextContent('false');
    await screen.getByLabelText('slug').fill('taken');
    await screen.getByRole('button', { name: 'away' }).click();
    await expect
      .element(screen.getByTestId('slug-checking'))
      .toHaveTextContent('true');

    answers[0]?.resolve('使われています');
    await expect
      .element(screen.getByTestId('slug-checking'))
      .toHaveTextContent('false');
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('使われています');
  });

  it('shows an answer without telling the form of a blur that never happened', async () => {
    const onBlur = vi.fn();
    const { answers, check } = checkByHand();
    const screen = await render(<AsyncSlug check={check} />);
    document.querySelector('form')?.addEventListener('focusout', onBlur);

    await screen.getByLabelText('slug').fill('taken');
    await screen.getByRole('button', { name: 'away' }).click();
    expect(onBlur).toHaveBeenCalledTimes(1);

    answers[0]?.resolve('使われています');
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('使われています');
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(answers).toHaveLength(1);
  });

  it('applies no verdict for a check that fails, and reports what it threw', async () => {
    // テストの中で作った Error ではなく、通信の失敗で落とす。WebKit は報告の出どころを
    // 呼び出し履歴とエラー自身の位置から決め、どちらも無いと中身を隠す。通信の失敗の
    // エラーは位置を持たない。1 番ポートはどのエンジンも接続を試みずに断る
    const request = fetch('http://127.0.0.1:1/');
    const failure: unknown = await request.catch((error: unknown) => error);
    const reported: unknown[] = [];
    // 試験の失敗として数えられないよう、報告を受け取って止める
    const onError = (event: ErrorEvent): void => {
      event.preventDefault();
      reported.push(event.error);
    };
    window.addEventListener('error', onError);
    try {
      const screen = await render(
        <AsyncSlug check={() => request.then(() => undefined)} />,
      );
      const slug = screen.getByLabelText('slug');

      await slug.fill('k8o');
      await screen.getByRole('button', { name: 'away' }).click();

      await expect.poll(() => reported).toStrictEqual([failure]);
      await expect
        .element(screen.getByTestId('slug-checking'))
        .toHaveTextContent('false');
      expect((slug.element() as HTMLInputElement).validationMessage).toBe('');
    } finally {
      window.removeEventListener('error', onError);
    }
  });

  it('lets an async message go when the field is emptied', async () => {
    const screen = await render(<AsyncSlug />);

    await screen.getByLabelText('slug').fill('taken');
    await screen.getByRole('button', { name: 'away' }).click();
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('使われています');

    await screen.getByLabelText('slug').fill('');
    await screen.getByRole('button', { name: 'away' }).click();
    await expect
      .element(screen.getByTestId('slug-error'))
      .toHaveTextContent('');
  });

  it('asks the check written under a nested field when that field is left', async () => {
    const screen = await render(<NestedCheck />);

    await screen.getByLabelText('zip').fill('taken');
    await screen.getByRole('button', { name: 'away' }).click();

    await expect
      .element(screen.getByTestId('zip-error'))
      .toHaveTextContent('使われています');
  });
});
