import { useState } from 'react';
import type { FC } from 'react';
import { expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { renderers } from './render';

const plans = [
  { value: 'free', label: '無料' },
  { value: 'pro', label: 'プロ' },
];

const PlanSelect: FC<{ onValue: (value: string) => void }> = ({ onValue }) => {
  const [value, setValue] = useState('');
  return renderers.Select({
    props: {
      name: 'plan',
      label: 'プラン',
      options: plans,
      placeholder: '選択してください',
    },
    value,
    setValue: (next) => {
      setValue(next);
      onValue(next);
    },
  });
};

const shownOption = (select: HTMLElement | SVGElement): string | null =>
  select instanceof HTMLSelectElement
    ? (select.selectedOptions[0]?.textContent ?? null)
    : null;

it('placeholder を書いた Select は、値が空のあいだ placeholder を見せる', async () => {
  await render(<PlanSelect onValue={() => {}} />);

  const select = page.getByRole('combobox', { name: 'プラン' });

  await expect.element(select).toHaveValue('');
  expect(shownOption(select.element())).toBe('選択してください');
});

const sizes = [
  { value: 's', label: 'S' },
  { value: 'm', label: 'M' },
];

it.each([
  [
    'Radio',
    renderers.Radio({
      props: { name: 'size', label: 'サイズ', options: sizes },
      value: '',
      setValue: () => {},
    }),
  ],
  [
    'RadioCard',
    renderers.RadioCard({
      props: { name: 'size', label: 'サイズ', options: sizes },
      value: '',
      setValue: () => {},
    }),
  ],
])('%s は、値が空のあいだどの選択肢も選ばれていない', async (_, field) => {
  await render(field);

  await expect
    .element(page.getByRole('radio', { name: 'S' }))
    .not.toBeChecked();
  await expect
    .element(page.getByRole('radio', { name: 'M' }))
    .not.toBeChecked();
});

it('placeholder を書いた Select は、選んだ値と、選び直した未選択の空文字を伝える', async () => {
  const onValue = vi.fn<(value: string) => void>();
  await render(<PlanSelect onValue={onValue} />);
  const select = page.getByRole('combobox', { name: 'プラン' });

  await select.selectOptions('プロ');

  expect(onValue).toHaveBeenLastCalledWith('pro');
  await expect.element(select).toHaveValue('pro');

  await select.selectOptions('選択してください');

  expect(onValue).toHaveBeenLastCalledWith('');
  await expect.element(select).toHaveValue('');
});
