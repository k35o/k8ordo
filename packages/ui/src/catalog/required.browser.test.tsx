import type { ReactNode } from 'react';
import { expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { renderers } from './render';

const sizes = [
  { value: 's', label: 'S' },
  { value: 'm', label: 'M' },
];
const ignore = (): void => {};

const radio = (required: boolean): ReactNode =>
  renderers.Radio({
    props: { name: 'size', label: 'Size', options: sizes, required },
    value: '',
    setValue: ignore,
  });
const radioCard = (required: boolean): ReactNode =>
  renderers.RadioCard({
    props: { name: 'size', label: 'Size', options: sizes, required },
    value: '',
    setValue: ignore,
  });
const checkboxGroup = (required: boolean): ReactNode =>
  renderers.CheckboxGroup({
    props: { name: 'sizes', label: 'Size', options: sizes, required },
    value: [],
    setValue: ignore,
  });
const checkboxCard = (required: boolean): ReactNode =>
  renderers.CheckboxCard({
    props: { name: 'sizes', label: 'Size', options: sizes, required },
    value: [],
    setValue: ignore,
  });

it.each([
  ['Radio', radio],
  ['RadioCard', radioCard],
])(
  'required を書いた %s は、グループの名前がラベルだけで、各ラジオが必須になる',
  async (_, field) => {
    await render(field(true));

    await expect
      .element(page.getByRole('radiogroup', { name: 'Size', exact: true }))
      .toBeVisible();
    await expect.element(page.getByRole('radio', { name: 'S' })).toBeRequired();
    await expect.element(page.getByRole('radio', { name: 'M' })).toBeRequired();
  },
);

it.each([
  ['CheckboxGroup', checkboxGroup],
  ['CheckboxCard', checkboxCard],
])(
  'required を書いた %s は、グループの名前が必須の文言で終わり、チェックボックスは必須にならない',
  async (_, field) => {
    await render(field(true));

    await expect
      .element(page.getByRole('group', { name: 'Size 必須', exact: true }))
      .toBeVisible();
    await expect
      .element(page.getByRole('checkbox', { name: 'S' }))
      .not.toBeRequired();
  },
);

it.each([
  ['Radio', 'radiogroup', radio],
  ['RadioCard', 'radiogroup', radioCard],
  ['CheckboxGroup', 'group', checkboxGroup],
  ['CheckboxCard', 'group', checkboxCard],
] as const)(
  'required を書かない %s は、グループの名前がラベルだけになる',
  async (_, role, field) => {
    await render(field(false));

    await expect
      .element(page.getByRole(role, { name: 'Size', exact: true }))
      .toBeVisible();
  },
);
