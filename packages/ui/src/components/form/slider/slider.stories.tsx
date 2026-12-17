import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useRef } from 'react';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';

import {
  ActionForm,
  fill,
  memo,
  MemoField,
} from '../../../../.storybook/action-form';
import {
  finishPending,
  PendingForm,
} from '../../../../.storybook/pending-form';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { FormControl } from '../form-control';
import { Slider } from './slider';

import styles from './slider.stories.module.css';

const meta = preview.meta({
  title: 'components/form/slider',
  component: Slider,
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
    'aria-label': '音量',
    min: 0,
    max: 100,
    step: 1,
    invalid: false,
    disabled: false,
    required: false,
    defaultValue: 50,
  },
});

export const Default = meta.story();

export const Disabled = meta.story({
  args: {
    disabled: true,
    defaultValue: 30,
  },
});

// 送信中もフォーカスを持ち続け、値は動かさない。Enter で送ると、つまみに
// フォーカスがあるまま送信中になる
export const PendingKeepsFocus = meta.story({
  render: (props) => (
    <PendingForm>
      <Slider {...props} name="volume" />
    </PendingForm>
  ),
  play: async ({ canvas }) => {
    const slider = canvas.getByRole<HTMLInputElement>('slider', {
      name: '音量',
    });

    try {
      slider.focus();
      slider.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(slider).toHaveFocus();
      await expect(slider).toHaveAttribute('aria-disabled', 'true');
      // userEvent は range のキー操作を再現しないので、キーで値を動かす
      // ブラウザの既定の動作を止めたかを見る
      await expect(fireEvent.keyDown(slider, { key: 'ArrowRight' })).toBe(
        false,
      );
      await expect(fireEvent.keyDown(slider, { key: 'Tab' })).toBe(true);
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(slider).not.toHaveAttribute('aria-disabled');
    });
    await expect(fireEvent.keyDown(slider, { key: 'ArrowRight' })).toBe(true);
  },
});

export const Invalid = meta.story({
  args: {
    invalid: true,
    defaultValue: 90,
  },
});

const filledShare = (slider: HTMLElement) => {
  const track = slider.previousElementSibling;
  const filled = track?.firstElementChild ?? null;
  if (track === null || filled === null) {
    throw new Error('no track before the slider');
  }
  return (
    filled.getBoundingClientRect().width / track.getBoundingClientRect().width
  );
};

// スパンが 1 未満（例: OKLCH の C は 0〜0.4）でも、塗りの進捗が
// ネイティブのつまみ位置と一致することを保証する回帰テスト。
// 0.2 / 0.4 = 50% になる（旧実装では range が 1 に丸められ 20% にズレていた）。
export const FractionalRange = meta.story({
  args: {
    min: 0,
    max: 0.4,
    step: 0.001,
    defaultValue: 0.2,
  },
  play: async ({ canvas }) => {
    await expect(filledShare(canvas.getByRole('slider'))).toBeCloseTo(0.5);
  },
});

const RefRender = () => {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.column}>
      <Slider aria-label="音量" defaultValue={50} ref={ref} />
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

    await expect(canvas.getByRole('slider')).toHaveFocus();
  },
});

// 非制御の値は DOM が持つので、form の reset で既定値に戻り、塗りの幅も追従する
export const FollowsReset = meta.story({
  render: (args) => (
    <form>
      <Slider {...args} name="volume" />
    </form>
  ),
  play: async ({ canvas }) => {
    const slider = canvas.getByRole<HTMLInputElement>('slider');
    // storybook/test の keyboard は range のつまみを動かさないので、値を直接動かす
    fireEvent.input(slider, { target: { value: '52' } });
    await expect(slider).toHaveValue('52');

    slider.form?.reset();

    await expect(slider).toHaveValue('50');
    await waitFor(() => expect(filledShare(slider)).toBeCloseTo(0.5));
  },
});

const sound = defineForm({
  fields: {
    volume: field.number({ required: true, min: 0, max: 100 }),
    memo,
  },
});
const soundFields = prepareForm(sound);
const received = fn();

const SoundForm = () => (
  <ActionForm definition={sound} fields={soundFields} onReceive={received}>
    {(form) => {
      const { volume } = form.fields;
      return (
        <>
          <FormControl
            errorText={volume.error}
            label="音量"
            renderInput={(props) => <Slider {...props} {...volume.props} />}
            required={volume.required}
          />
          <MemoField field={form.fields.memo} />
        </>
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <SoundForm />,
  play: async ({ canvas, userEvent }) => {
    const volume = () => canvas.getByRole('slider');
    // storybook/test の keyboard は range のつまみを動かさないので、値を直接動かす
    const slide = (value: number) => {
      fireEvent.input(volume(), { target: { value: String(value) } });
    };
    const memoField = () => canvas.getByLabelText('メモ', { exact: false });
    const submit = () =>
      userEvent.click(canvas.getByRole('button', { name: '送信' }));

    await expect(volume()).not.toHaveAttribute('required');

    // reset で描画時の値に戻り、isDirty も下りる
    slide(30);
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(volume()).toHaveValue('0');
    await expect(await canvas.findByText('変更なし')).toBeVisible();

    // 送信に失敗しても、動かした値を描き直す
    slide(30);
    await fill(userEvent, memoField(), '却下');
    await submit();
    await expect(await canvas.findByText('却下されました')).toBeVisible();
    await expect(volume()).toHaveValue('30');

    // 動かした値が届く
    slide(40);
    await fill(userEvent, memoField(), 'よろしく');
    await submit();
    await waitFor(() =>
      expect(received).toHaveBeenLastCalledWith({
        volume: 40,
        memo: 'よろしく',
      }),
    );
  },
});
