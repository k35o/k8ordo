import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef, useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import { CheckboxGroup } from '.';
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
import preview from '../../../../.storybook/preview';
import { FormControl } from '../form-control';

import styles from './checkbox-group.stories.module.css';

const meta = preview.meta({
  title: 'components/form/checkbox-group',
  component: CheckboxGroup,
});

const FRAMEWORKS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
] as const;

const DefaultRender = () => {
  const [value, setValue] = useState(['react']);

  return (
    <div>
      <p className={styles.groupLabel} id="frameworks-label">
        フレームワーク
      </p>
      <CheckboxGroup
        aria-labelledby="frameworks-label"
        changeAction={setValue}
        name="frameworks"
        options={FRAMEWORKS}
        value={value}
      />
    </div>
  );
};

export const Default = meta.story({
  render: () => <DefaultRender />,
  play: async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByRole('group', { name: 'フレームワーク' }),
    ).toBeVisible();

    const react = canvas.getByRole('checkbox', { name: 'React' });
    const vue = canvas.getByRole('checkbox', { name: 'Vue' });

    await expect(react).toBeChecked();
    await expect(vue).not.toBeChecked();

    await userEvent.click(vue);

    await expect(vue).toBeChecked();
    await expect(react).toBeChecked();
  },
});

export const UncontrolledNotifiesInOptionOrder = meta.story({
  args: {
    'aria-labelledby': 'frameworks-uncontrolled-label',
    changeAction: fn(),
    defaultValue: ['svelte'],
    options: FRAMEWORKS,
  },
  render: (args) => (
    <div>
      <p className={styles.groupLabel} id="frameworks-uncontrolled-label">
        フレームワーク
      </p>
      <CheckboxGroup {...args} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'React' }));

    await expect(args.changeAction).toHaveBeenLastCalledWith([
      'react',
      'svelte',
    ]);
  },
});

/**
 * `changeAction` が返した Promise を待つ間、グループは `aria-busy` を立て、
 * どの箱も付けた印のまま押されても何もしない。
 */
export const ChangeActionPending = meta.story({
  args: {
    'aria-labelledby': 'frameworks-pending-label',
    changeAction: fn(changeUntilFinished),
    defaultValue: ['react'],
    options: FRAMEWORKS,
  },
  render: (args) => (
    <div>
      <p className={styles.groupLabel} id="frameworks-pending-label">
        フレームワーク
      </p>
      <CheckboxGroup {...args} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole('group', { name: 'フレームワーク' });
    const vue = canvas.getByRole('checkbox', { name: 'Vue' });
    const svelte = canvas.getByRole('checkbox', { name: 'Svelte' });

    try {
      await userEvent.click(vue);
      await waitFor(async () => {
        await expect(group).toHaveAttribute('aria-busy', 'true');
      });
      await expect(vue).toBeChecked();
      await expect(svelte).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(svelte);
      await expect(svelte).not.toBeChecked();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith(['react', 'vue']);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(group).not.toHaveAttribute('aria-busy');
    });
    await expect(vue).toBeChecked();
  },
});

export const Required = meta.story({
  render: () => (
    <FormControl
      label="フレームワーク"
      labelAs="group"
      renderInput={(props) => (
        <CheckboxGroup
          {...props}
          defaultValue={[]}
          name="frameworks-required"
          options={FRAMEWORKS.slice(0, 2)}
        />
      )}
      required
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    // role="group" は aria-required を許可していない（axe: aria-allowed-attr）ので、
    // 必須であることはグループのアクセシブルネームで伝える
    const group = canvas.getByRole('group', { name: 'フレームワーク 必須' });

    await expect(group).not.toHaveAttribute('aria-required');
    await expect(canvasElement.querySelector('[required]')).toBeNull();
  },
});

export const Disabled = meta.story({
  render: () => (
    <div>
      <p className={styles.groupLabel} id="frameworks-disabled-label">
        フレームワーク
      </p>
      <CheckboxGroup
        aria-labelledby="frameworks-disabled-label"
        defaultValue={['vue'] as const}
        disabled
        name="frameworks-disabled"
        options={FRAMEWORKS}
      />
    </div>
  ),
});

export const Invalid = meta.story({
  render: () => (
    <div>
      <p className={styles.groupLabel} id="frameworks-invalid-label">
        フレームワーク
      </p>
      <CheckboxGroup
        aria-labelledby="frameworks-invalid-label"
        invalid
        name="frameworks-invalid"
        options={FRAMEWORKS}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('group', { name: 'フレームワーク' }),
    ).not.toHaveAttribute('aria-invalid');
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(3);
    await Promise.all(
      canvas.getAllByRole('checkbox').map(async (checkbox) => {
        await expect(checkbox).toHaveAttribute('aria-invalid', 'true');
      }),
    );
  },
});

export const WithoutNameSubmitsNothing = meta.story({
  render: () => (
    <form aria-label="filters">
      <p className={styles.groupLabel} id="frameworks-unnamed-label">
        フレームワーク
      </p>
      <CheckboxGroup
        aria-labelledby="frameworks-unnamed-label"
        defaultValue={['react']}
        options={FRAMEWORKS}
      />
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>('form', { name: 'filters' });

    await expect(canvas.getByRole('checkbox', { name: 'React' })).toBeChecked();
    await expect([...new FormData(form).entries()]).toStrictEqual([]);
  },
});

const RefRender = () => {
  const ref = useRef<HTMLFieldSetElement>(null);

  return (
    <div className={styles.column}>
      <p className={styles.label} id="frameworks-ref-label">
        フレームワーク
      </p>
      <CheckboxGroup
        aria-labelledby="frameworks-ref-label"
        defaultValue={[]}
        name="frameworks-ref"
        options={FRAMEWORKS.slice(0, 2)}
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

    await expect(canvas.getByRole('checkbox', { name: 'React' })).toHaveFocus();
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
              <CheckboxGroup {...props} {...tags.props} options={FRAMEWORKS} />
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
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    // 1 つもチェックせずに離れると min: 1 に添えた文言を出す
    await userEvent.click(canvas.getByText('React'));
    await userEvent.click(canvas.getByText('React'));
    await userEvent.tab();
    await expect(
      await canvas.findByText('1つ以上選んでください'),
    ).toBeVisible();
    await expect(canvas.getByRole('checkbox', { name: 'Vue' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    // reset のあとも、次の操作は既定値から数える
    await userEvent.click(canvas.getByText('React'));
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(await canvas.findByText('変更なし')).toBeVisible();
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
    await expect(canvas.getByRole('checkbox', { name: 'Vue' })).toBeChecked();
  },
});
