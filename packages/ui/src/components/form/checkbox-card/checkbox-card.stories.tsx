import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import {
  ActionForm,
  fill,
  memo,
  MemoField,
} from '../../../../.storybook/action-form';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import {
  finishPending,
  PendingForm,
} from '../../../../.storybook/pending-form';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { FormControl } from '../form-control';
import { CheckboxCard } from './checkbox-card';

import styles from './checkbox-card.stories.module.css';

const OPTIONS = [
  {
    value: 'history',
    label: 'Version history',
    description: 'Keep a restorable timeline of changes for each document.',
  },
  {
    value: 'comments',
    label: 'Inline comments',
    description: 'Collect contextual feedback directly on each section.',
  },
  {
    value: 'share',
    label: 'Share links',
    description: 'Allow reviewers to open read-only previews instantly.',
  },
] as const;

const meta = preview.meta({
  title: 'components/form/checkbox-card',
  component: CheckboxCard,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
  args: {
    'aria-labelledby': 'checkbox-card-label',
    disabled: false,
    invalid: false,
    options: OPTIONS,
  },
});
type StoryArgs = ComponentProps<typeof CheckboxCard>;

const DefaultRender = (props: StoryArgs) => {
  const [value, setValue] = useState<string[]>(['comments']);

  return (
    <div>
      <p className={styles.groupLabel} id="checkbox-card-label">
        Enable collaboration features
      </p>
      <CheckboxCard
        aria-labelledby={props['aria-labelledby']}
        disabled={props.disabled}
        invalid={props.invalid}
        changeAction={setValue}
        options={props.options}
        value={value}
      />
    </div>
  );
};

export const Default = meta.story({
  render: (props) => <DefaultRender {...props} />,
});

/**
 * `changeAction` が返した Promise を待つ間、グループは `aria-busy` を立て、
 * 付けた印のまま、ほかを押されても何もしない。
 */
export const ChangeActionPending = meta.story({
  args: { changeAction: fn(changeUntilFinished), defaultValue: [] },
  render: (props) => (
    <div>
      <p className={styles.groupLabel} id="checkbox-card-label">
        Enable collaboration features
      </p>
      <CheckboxCard {...props} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole('group', {
      name: 'Enable collaboration features',
    });
    const history = canvas.getByRole('checkbox', { name: 'Version history' });
    const share = canvas.getByRole('checkbox', { name: 'Share links' });

    try {
      await userEvent.click(canvas.getByText('Version history'));
      await waitFor(async () => {
        await expect(group).toHaveAttribute('aria-busy', 'true');
      });
      await expect(history).toBeChecked();

      await userEvent.click(canvas.getByText('Share links'));
      await expect(share).not.toBeChecked();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith(['history']);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(group).not.toHaveAttribute('aria-busy');
    });
    await expect(history).toBeChecked();
  },
});

export const DefaultValue = meta.story({
  args: {
    defaultValue: ['history', 'share'] as const,
  },
  render: (props) => (
    <div>
      <p className={styles.groupLabel} id="checkbox-card-label">
        Enable collaboration features
      </p>
      <CheckboxCard
        aria-labelledby={props['aria-labelledby']}
        defaultValue={props.defaultValue}
        disabled={props.disabled}
        invalid={props.invalid}
        options={props.options}
      />
    </div>
  ),
});

export const Disabled = meta.story({
  args: {
    disabled: true,
    defaultValue: ['comments'],
  },
  render: DefaultValue.input.render,
});

export const Invalid = meta.story({
  args: {
    invalid: true,
  },
  render: (props) => <DefaultRender {...props} />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(3);
    await Promise.all(
      canvas.getAllByRole('checkbox').map(async (checkbox) => {
        await expect(checkbox).toHaveAttribute('aria-invalid', 'true');
      }),
    );
  },
});

export const PendingKeepsFocus = meta.story({
  args: { changeAction: fn() },
  render: (props) => (
    <PendingForm>
      <p id={props['aria-labelledby']}>Enable collaboration features</p>
      <CheckboxCard
        aria-labelledby={props['aria-labelledby']}
        defaultValue={['comments']}
        name="features"
        changeAction={props.changeAction}
        options={props.options}
      />
    </PendingForm>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const comments = canvas.getByRole<HTMLInputElement>('checkbox', {
      name: 'Inline comments',
    });
    const share = canvas.getByRole('checkbox', { name: 'Share links' });

    try {
      comments.focus();
      comments.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(comments).toHaveFocus();
      await Promise.all(
        canvas.getAllByRole('checkbox').map(async (checkbox) => {
          await expect(checkbox).toHaveAttribute('aria-disabled', 'true');
        }),
      );

      await userEvent.keyboard(' ');
      await userEvent.click(canvas.getByText('Share links'));
      await expect(comments).toBeChecked();
      await expect(share).not.toBeChecked();
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(comments).not.toHaveAttribute('aria-disabled');
    });
    await expect(args.changeAction).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByText('Version history'));
    await expect(args.changeAction).toHaveBeenCalledOnce();
    await expect(args.changeAction).toHaveBeenCalledWith([
      'history',
      'comments',
    ]);
  },
});

const RefRender = () => {
  const ref = useRef<HTMLFieldSetElement>(null);

  return (
    <div className={styles.column}>
      <p className={styles.label} id="checkbox-card-ref-label">
        Enable collaboration features
      </p>
      <CheckboxCard
        aria-labelledby="checkbox-card-ref-label"
        options={OPTIONS}
        ref={ref}
      />
      <button
        onClick={() => {
          ref.current?.querySelector('input')?.focus();
        }}
        type="button"
      >
        focus
      </button>
    </div>
  );
};

export const ForwardsRef = meta.story({
  render: () => <RefRender />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'focus' }));

    await expect(
      canvas.getByRole('checkbox', { name: 'Version history' }),
    ).toHaveFocus();
  },
});

const checkMarkOf = (checkbox: HTMLElement) =>
  checkbox.closest('label')?.querySelector('svg');

// 非制御の選択は input の :checked から描くので、change を飛ばさない reset にも追従する
export const CheckMarkFollowsReset = meta.story({
  render: (props) => (
    <form className={styles.column}>
      <p className={styles.label} id="checkbox-card-reset-label">
        Enable collaboration features
      </p>
      <CheckboxCard
        aria-labelledby="checkbox-card-reset-label"
        defaultValue={['history']}
        options={props.options}
      />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const history = canvas.getByRole('checkbox', { name: 'Version history' });
    const share = canvas.getByRole('checkbox', { name: 'Share links' });

    await userEvent.click(history);
    await userEvent.click(share);
    await expect(checkMarkOf(share)).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));

    await expect(history).toBeChecked();
    await expect(share).not.toBeChecked();
    await expect(checkMarkOf(history)).toBeVisible();
    await expect(checkMarkOf(share)).not.toBeVisible();
  },
});

const favorites = defineForm({
  fields: {
    tags: field.list(field.enum(['react', 'vue', 'svelte']), {
      min: 1,
      messages: { tooFew: '1つ以上選んでください' },
    }),
    memo,
  },
});
const favoritesFields = prepareForm(favorites);
const received = fn();
const TAGS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
];

const FavoritesForm = () => (
  <ActionForm
    definition={favorites}
    fields={favoritesFields}
    onReceive={received}
  >
    {(form) => {
      const { tags } = form.fields;
      return (
        <>
          <FormControl
            errorText={tags.error}
            label="好きなもの"
            labelAs="group"
            renderInput={(props) => (
              <CheckboxCard {...props} {...tags.props} options={TAGS} />
            )}
            required={tags.required}
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <FavoritesForm />,
  play: async ({ canvas, userEvent }) => {
    const card = (name: string) => canvas.getByRole('checkbox', { name });
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(
      canvas.getByRole('group', { name: '好きなもの 必須' }),
    ).not.toHaveAttribute('required');
    await expect(card('React')).not.toBeRequired();

    // 1 つもチェックせずに送ると min: 1 に添えた文言を出し、最初のカードへフォーカスを移す
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await expect(
      await canvas.findByText('1つ以上選んでください'),
    ).toBeVisible();
    await waitFor(() => expect(card('React')).toHaveFocus());

    // reset のあとも、次の操作は既定値から数える
    await userEvent.click(canvas.getByText('React'));
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(card('React')).not.toBeChecked();
    await userEvent.click(canvas.getByText('Svelte'));
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({
        tags: ['svelte'],
        memo: 'よろしく',
      }),
    );

    // 送信に失敗しても、チェックした値を描き直す
    await userEvent.click(canvas.getByText('Vue'));
    await fill(userEvent, memoField(), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(card('Vue')).toBeChecked();
  },
});
