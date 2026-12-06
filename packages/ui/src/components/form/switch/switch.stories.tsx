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
import { Switch } from './switch';

import styles from './switch.stories.module.css';

const meta = preview.meta({
  title: 'components/form/switch',
  component: Switch,
  args: {
    disabled: false,
    invalid: false,
    required: false,
    label: 'Enable notifications',
  },
});

const DefaultRender = (props: ComponentProps<typeof Switch>) => {
  const [checked, setChecked] = useState(false);

  return (
    <Switch
      checked={checked}
      disabled={props.disabled}
      id={props.id}
      invalid={props.invalid}
      label={props.label}
      name={props.name}
      changeAction={(next) => {
        setChecked(next);
      }}
      required={props.required}
    />
  );
};

export const Default = meta.story({
  render: (props) => <DefaultRender {...props} />,
  play: async ({ canvas, userEvent }) => {
    const switchElement = canvas.getByRole('switch');

    await expect(switchElement).not.toBeChecked();

    await userEvent.click(switchElement);

    await expect(switchElement).toBeChecked();
  },
});

export const DefaultChecked = meta.story({
  args: {
    defaultChecked: true,
    disabled: false,
    invalid: false,
    required: false,
    label: 'Automatic updates',
  },
});

export const Disabled = meta.story({
  args: {
    defaultChecked: true,
    disabled: true,
    invalid: false,
    required: false,
    label: 'Location services',
  },
});

export const Required = meta.story({
  args: {
    label: '通知を受け取る',
    required: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('switch', { name: '通知を受け取る' }),
    ).toBeRequired();
    await expect(canvas.getByText('必須')).toBeVisible();
  },
});

export const RequiredWithoutLabel = meta.story({
  args: {
    'aria-label': '通知を受け取る',
    label: '',
    required: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('switch', { name: '通知を受け取る' }),
    ).toBeRequired();
    await expect(canvas.queryByText('必須')).not.toBeInTheDocument();
  },
});

// 送信中もフォーカスを持ち続け、押しても値は変えない。Enter で送ると
// スイッチにフォーカスがあるまま送信中になる
export const PendingKeepsFocus = meta.story({
  args: { changeAction: fn() },
  render: ({ label, changeAction }) => (
    <PendingForm>
      <Switch changeAction={changeAction} label={label} name="notifications" />
    </PendingForm>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const switchElement = canvas.getByRole<HTMLInputElement>('switch', {
      name: 'Enable notifications',
    });

    try {
      switchElement.focus();
      switchElement.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(switchElement).toHaveFocus();
      await expect(switchElement).toHaveAttribute('aria-disabled', 'true');

      await userEvent.keyboard(' ');
      await userEvent.click(canvas.getByText('Enable notifications'));
      await expect(switchElement).not.toBeChecked();
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(switchElement).not.toHaveAttribute('aria-disabled');
    });
    await expect(args.changeAction).not.toHaveBeenCalled();

    // 送信中に押したぶんを覚えていると、次に本当に切り替えても知らせない
    await userEvent.click(switchElement);
    await expect(args.changeAction).toHaveBeenCalledOnce();
    await expect(args.changeAction).toHaveBeenCalledWith(true);
  },
});

const SavedRender = ({
  label,
  changeAction,
}: ComponentProps<typeof Switch>) => {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      changeAction={async (next) => {
        await changeAction?.(next);
        setChecked(next);
      }}
      checked={checked}
      label={label}
    />
  );
};

/**
 * `changeAction` が返した Promise を待つ間、スイッチは切り替えた先を見せ、
 * `aria-busy` を立てて、続けて押されても何もしない。
 */
export const ChangeActionPending = meta.story({
  args: { changeAction: fn(changeUntilFinished) },
  render: (props) => <SavedRender {...props} />,
  play: async ({ args, canvas, userEvent }) => {
    const switchElement = canvas.getByRole('switch');

    try {
      await userEvent.click(switchElement);
      await expect(switchElement).toBeChecked();
      await waitFor(async () => {
        await expect(switchElement).toHaveAttribute('aria-busy', 'true');
      });
      await expect(switchElement).toHaveAttribute('aria-disabled', 'true');

      await userEvent.click(switchElement);
      await expect(switchElement).toBeChecked();
      await expect(args.changeAction).toHaveBeenCalledOnce();
      await expect(args.changeAction).toHaveBeenCalledWith(true);
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(switchElement).not.toHaveAttribute('aria-busy');
    });
    await expect(switchElement).toBeChecked();
  },
});

/**
 * 制御の形で、`changeAction` が自分の値を更新しなければ、待ち終えたときに
 * 元の値へ戻る。保存に失敗したときに値を残さない書き方。
 */
export const ChangeActionKeepsValue = meta.story({
  args: { changeAction: fn(changeUntilFinished) },
  render: ({ label, changeAction }) => (
    <Switch
      changeAction={changeAction ?? (() => undefined)}
      checked={false}
      label={label}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const switchElement = canvas.getByRole('switch');

    try {
      await userEvent.click(switchElement);
      await expect(switchElement).toBeChecked();
    } finally {
      finishChange();
    }
    await waitFor(async () => {
      await expect(switchElement).not.toBeChecked();
    });
    await expect(switchElement).not.toHaveAttribute('aria-busy');
  },
});

const appearanceOf = (switchElement: HTMLElement) => {
  const track = switchElement.nextElementSibling;
  const thumb = track?.firstElementChild;

  if (!track || !thumb) {
    throw new Error('Switch renders its track right after the input');
  }

  return {
    trackColor: getComputedStyle(track).backgroundColor,
    thumbTranslate: getComputedStyle(thumb).translate,
  };
};

// トラックの色もつまみの位置も transition するので、切り替わり切るのを待つ
export const AppearanceFollowsReset = meta.story({
  render: () => (
    <form className={styles.column}>
      <Switch label="off by default" />
      <Switch defaultChecked label="on by default" />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const offByDefault = canvas.getByRole('switch', { name: 'off by default' });
    const onByDefault = canvas.getByRole('switch', { name: 'on by default' });
    const off = appearanceOf(offByDefault);
    const on = appearanceOf(onByDefault);

    await expect(on.trackColor).not.toBe(off.trackColor);
    await expect(on.thumbTranslate).not.toBe(off.thumbTranslate);

    await userEvent.click(offByDefault);
    await userEvent.click(onByDefault);

    await waitFor(async () => {
      await expect(appearanceOf(offByDefault)).toEqual(on);
    });
    await waitFor(async () => {
      await expect(appearanceOf(onByDefault)).toEqual(off);
    });

    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));

    await expect(offByDefault).not.toBeChecked();
    await expect(onByDefault).toBeChecked();
    await waitFor(async () => {
      await expect(appearanceOf(offByDefault)).toEqual(off);
    });
    await waitFor(async () => {
      await expect(appearanceOf(onByDefault)).toEqual(on);
    });
  },
});

const RefRender = () => {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.column}>
      <Switch label="switch with ref" ref={ref} />
      <button
        onClick={() => {
          ref.current?.focus();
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

    await expect(canvas.getByRole('switch')).toHaveFocus();
  },
});

export const ErrorText = meta.story({
  args: {
    errorText: '管理者の承認が必要です',
    helpText: 'オフにすると、すぐに止まります',
    label: '外部への共有',
  },
  play: async ({ canvas }) => {
    const switchElement = canvas.getByRole('switch', { name: '外部への共有' });

    await expect(switchElement).toHaveAttribute('aria-invalid', 'true');
    await expect(switchElement).toHaveAccessibleDescription(
      '管理者の承認が必要です',
    );
    await expect(
      canvas.queryByText('オフにすると、すぐに止まります'),
    ).not.toBeInTheDocument();
  },
});

export const HelpText = meta.story({
  args: {
    helpText: 'オフにすると、すぐに止まります',
    label: '外部への共有',
  },
  play: async ({ canvas }) => {
    const switchElement = canvas.getByRole('switch', { name: '外部への共有' });

    await expect(switchElement).toHaveAttribute('aria-invalid', 'false');
    await expect(switchElement).toHaveAccessibleDescription(
      'オフにすると、すぐに止まります',
    );
  },
});

const notification = defineForm({
  fields: { notify: field.boolean(), memo },
});
const notificationFields = prepareForm(notification);
const received = fn();

const NotificationForm = () => (
  <ActionForm
    definition={notification}
    fields={notificationFields}
    onReceive={received}
  >
    {(form) => {
      const { notify } = form.fields;
      return (
        <>
          <Switch
            {...notify.props}
            errorText={notify.error}
            label="通知を受け取る"
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <NotificationForm />,
  play: async ({ canvas, userEvent }) => {
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    // reset でオフに戻り、isDirty も下りる
    await userEvent.click(canvas.getByText('通知を受け取る'));
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(canvas.getByRole('switch')).not.toBeChecked();
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // 送信に失敗しても、オンにした状態を描き直す
    await userEvent.click(canvas.getByText('通知を受け取る'));
    await fill(userEvent, memoField(), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(canvas.getByRole('switch')).toBeChecked();

    // オンにして送ると true が届く
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({
        notify: true,
        memo: 'よろしく',
      }),
    );
  },
});

const digest = defineForm({ fields: { weekly: field.boolean() } });
const digestFields = prepareForm(digest);
const receivedDigest = fn();

const DigestForm = () => (
  <ActionForm
    definition={digest}
    fields={digestFields}
    onReceive={receivedDigest}
  >
    {(form) => (
      <Switch {...form.fields.weekly.props} label="週ごとにまとめる" />
    )}
  </ActionForm>
);

// 必須でない真偽値は、オンにすると input の value の true を送り、オフのまま
// 送ると false として届く
export const WithOptionalForm = meta.story({
  render: () => <DigestForm />,
  play: async ({ canvas, userEvent }) => {
    const switchElement = () =>
      canvas.getByRole<HTMLInputElement>('switch', {
        name: '週ごとにまとめる',
      });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(switchElement()).toHaveAttribute('value', 'true');
    await submit();
    await waitFor(() =>
      expect(receivedDigest).toHaveBeenLastCalledWith({ weekly: false }),
    );

    await userEvent.click(switchElement());
    await submit();
    await waitFor(() =>
      expect(receivedDigest).toHaveBeenLastCalledWith({ weekly: true }),
    );
  },
});
