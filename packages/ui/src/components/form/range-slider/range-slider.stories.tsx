import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { prepareForm } from '@k8ordo/form/server';
import { useState } from 'react';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';

import { ActionForm } from '../../../../.storybook/action-form';
import {
  finishPending,
  PendingForm,
} from '../../../../.storybook/pending-form';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { targetSize } from '../../../../.storybook/target-size';
import { FormControl } from '../form-control';
import { RangeSlider } from './range-slider';

import styles from './range-slider.stories.module.css';

const meta = preview.meta({
  title: 'components/form/range-slider',
  component: RangeSlider,
  decorators: [
    (Story) => (
      <div className={styles.frame}>
        <Story />
      </div>
    ),
  ],
});

// つまみを動かす。testing-library の userEvent は range のキー操作を再現しない
// ので、ドラッグと同じく値を入れて input イベントを出す（キーでの増減は
// ブラウザの持ち物で、この部品が持つのは「越えない」の判定だけ）
const slide = (thumb: HTMLElement, value: number) => {
  fireEvent.input(thumb, { target: { value: String(value) } });
};

const fillStartShare = (startThumb: HTMLElement) => {
  const track = startThumb.previousElementSibling;
  const fill = track?.firstElementChild ?? null;
  if (track === null || fill === null) {
    throw new Error('no track before the thumbs');
  }
  const trackBox = track.getBoundingClientRect();
  return (fill.getBoundingClientRect().left - trackBox.left) / trackBox.width;
};

export const Default = meta.story({
  args: {
    'aria-label': '価格',
    defaultValue: [20, 80],
    onChange: fn(),
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('group', { name: '価格' })).toBeVisible();
    const start = canvas.getByRole('slider', { name: '価格 最小' });
    const end = canvas.getByRole('slider', { name: '価格 最大' });

    await expect(start).toHaveValue('20');
    await expect(end).toHaveValue('80');
    // 互いのつまみが、もう一方の動ける範囲の端になる
    await expect(start).toHaveAttribute('aria-valuemax', '80');
    await expect(end).toHaveAttribute('aria-valuemin', '20');

    slide(start, 21);

    await expect(start).toHaveValue('21');
    await expect(args.onChange).toHaveBeenLastCalledWith([21, 80]);
  },
});

// つまみは input の疑似要素なので、溝に沿って押せる点を拾い、その中ほどを
// つまみの中心として測る
const thumbTargetSize = (group: HTMLElement, thumb: HTMLElement) => {
  const rect = group.getBoundingClientRect();
  const vertical = rect.height > rect.width;
  const length = vertical ? rect.height : rect.width;
  const pointAt = (offset: number) =>
    vertical
      ? { x: rect.left + rect.width / 2, y: rect.top + offset }
      : { x: rect.left + offset, y: rect.top + rect.height / 2 };
  const hits: number[] = [];
  for (let offset = -8; offset <= length + 8; offset += 1) {
    const { x, y } = pointAt(offset);
    if (document.elementFromPoint(x, y) === thumb) {
      hits.push(offset);
    }
  }
  const first = hits[0];
  const last = hits.at(-1);
  if (first === undefined || last === undefined) {
    return { width: 0, height: 0 };
  }
  return targetSize(thumb, pointAt((first + last) / 2));
};

export const ThumbsAreLargeEnoughToPress = meta.story({
  render: () => (
    <div className={styles.column}>
      <RangeSlider aria-label="中ほど" defaultValue={[30, 70]} />
      <RangeSlider aria-label="両端" defaultValue={[0, 100]} />
      <div dir="rtl">
        <RangeSlider aria-label="右から左" defaultValue={[30, 70]} />
      </div>
      <div className="writing-v">
        <RangeSlider aria-label="縦書き" defaultValue={[30, 70]} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['中ほど', '両端', '右から左', '縦書き']) {
      const group = canvas.getByRole('group', { name });
      for (const edge of ['最小', '最大']) {
        const thumb = canvas.getByRole('slider', { name: `${name} ${edge}` });
        const size = thumbTargetSize(group, thumb);

        await expect(size.width, `${name} ${edge}`).toBeGreaterThanOrEqual(24);
        await expect(size.height, `${name} ${edge}`).toBeGreaterThanOrEqual(24);
      }
    }
  },
});

// つまみはもう一方を越えない。下側を上側より先へ送っても、上側の値で止まる
export const ThumbsDoNotCross = meta.story({
  args: {
    'aria-label': '価格',
    defaultValue: [20, 80],
    onChange: fn(),
  },
  play: async ({ args, canvas }) => {
    const start = canvas.getByRole('slider', { name: '価格 最小' });
    const end = canvas.getByRole('slider', { name: '価格 最大' });

    slide(start, 95);
    await expect(start).toHaveValue('80');
    await expect(args.onChange).toHaveBeenLastCalledWith([80, 80]);

    slide(end, 10);
    await expect(end).toHaveValue('80');
  },
});

const ControlledRender = () => {
  const [value, setValue] = useState<readonly [number, number]>([10, 40]);
  return (
    <div className={styles.column}>
      <RangeSlider aria-label="気温" onChange={setValue} value={value} />
      <p data-testid="value">{value.join('〜')}</p>
    </div>
  );
};

export const Controlled = meta.story({
  render: () => <ControlledRender />,
  play: async ({ canvas }) => {
    const end = canvas.getByRole('slider', { name: '気温 最大' });

    slide(end, 38);
    await expect(canvas.getByTestId('value')).toHaveTextContent('10〜38');

    // 制御モードでも下側より下へは行かない
    slide(end, 3);
    await expect(end).toHaveValue('10');
    await expect(canvas.getByTestId('value')).toHaveTextContent('10〜10');
  },
});

export const Disabled = meta.story({
  args: {
    'aria-label': '価格',
    defaultValue: [20, 80],
    disabled: true,
  },
  play: async ({ canvas }) => {
    const [start, end] = canvas.getAllByRole('slider');

    await expect(start).toBeDisabled();
    await expect(end).toBeDisabled();
  },
});

// 送信中もフォーカスを持ち続け、値は動かさない。Enter で送ると、つまみに
// フォーカスがあるまま送信中になる
export const PendingKeepsFocus = meta.story({
  render: () => (
    <PendingForm>
      <RangeSlider
        aria-label="価格"
        defaultValue={[20, 80]}
        name={['priceMin', 'priceMax']}
      />
    </PendingForm>
  ),
  play: async ({ canvas }) => {
    const start = canvas.getByRole<HTMLInputElement>('slider', {
      name: '価格 最小',
    });
    const end = canvas.getByRole('slider', { name: '価格 最大' });

    try {
      start.focus();
      start.form?.requestSubmit();
      await canvas.findByText('送信中');
      await afterRenderingUpdate();

      await expect(start).toHaveFocus();
      await expect(start).toHaveAttribute('aria-disabled', 'true');
      await expect(end).toHaveAttribute('aria-disabled', 'true');
      // userEvent は range のキー操作を再現しないので、キーで値を動かす
      // ブラウザの既定の動作を止めたかを見る
      await expect(fireEvent.keyDown(start, { key: 'ArrowRight' })).toBe(false);
      await expect(fireEvent.keyDown(end, { key: 'Home' })).toBe(false);
    } finally {
      finishPending();
    }
    await waitFor(async () => {
      await expect(start).not.toHaveAttribute('aria-disabled');
    });
    await expect(fireEvent.keyDown(start, { key: 'ArrowRight' })).toBe(true);
  },
});

export const Invalid = meta.story({
  args: {
    'aria-label': '価格',
    defaultValue: [20, 80],
    invalid: true,
  },
  play: async ({ canvas }) => {
    const [start, end] = canvas.getAllByRole('slider');

    await expect(start).toHaveAttribute('aria-invalid', 'true');
    await expect(end).toHaveAttribute('aria-invalid', 'true');
  },
});

const priceRange = defineForm({
  fields: {
    priceMin: field.integer({ required: true, min: 0, max: 100 }),
    priceMax: field.integer({ required: true, min: 0, max: 100 }),
  },
});
const priceRangeFields = prepareForm(priceRange);

const PriceRangeForm = () => (
  <ActionForm definition={priceRange} fields={priceRangeFields}>
    {(form) => {
      const { priceMin, priceMax } = form.fields;
      return (
        <FormControl
          label="価格"
          labelAs="group"
          renderInput={(props) => (
            <RangeSlider
              {...props}
              defaultValue={[20, 80]}
              max={Number(priceMax.props.max)}
              min={Number(priceMin.props.min)}
              name={[priceMin.props.name, priceMax.props.name]}
            />
          )}
          required
        />
      );
    }}
  </ActionForm>
);

// @k8ordo/form の prepareForm を広げるだけでつながる
export const WithForm = meta.story({
  render: () => <PriceRangeForm />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [start, end] = canvas.getAllByRole<HTMLInputElement>('slider');
    if (start === undefined || end === undefined) {
      throw new globalThis.Error('つまみが 2 つありません');
    }
    const submitted = () => new FormData(start.form ?? undefined);

    // 2 つの欄を name の組で受け、それぞれ本物の input として送る
    await expect(Object.fromEntries(submitted())).toStrictEqual({
      priceMin: '20',
      priceMax: '80',
    });

    // range は required を持てないので、必須はグループの名前に足す文言で伝える
    await expect(
      canvas.getByRole('group', { name: '価格 必須' }),
    ).toBeVisible();
    await expect(start).toHaveAccessibleName('価格 必須 最小');
    await expect(end).toHaveAccessibleName('価格 必須 最大');
    await expect(canvasElement.querySelector('[required]')).toBeNull();

    // つまみを動かすと変更ありになり、reset で値も塗りも戻る
    slide(start, 21);
    await expect(await canvas.findByText('変更あり')).toBeVisible();
    await expect(submitted().get('priceMin')).toBe('21');
    await userEvent.click(canvas.getByRole('button', { name: 'リセット' }));
    await expect(await canvas.findByText('変更なし')).toBeVisible();
    await expect(start).toHaveValue('20');
    await waitFor(() => expect(fillStartShare(start)).toBeCloseTo(0.2));
  },
});
