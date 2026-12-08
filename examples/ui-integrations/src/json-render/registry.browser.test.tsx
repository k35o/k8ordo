import type { ActionBinding, Spec } from '@json-render/core';
import { ToastProvider } from '@k8ordo/ui';
import { expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { UnparsedContext } from '../catalog-props';
import type { UnparsedListener } from '../catalog-props';
import { JsonRenderUI } from './registry';

const profileSpec = (state: Record<string, unknown>): Spec => ({
  root: 'nickname',
  elements: {
    nickname: {
      type: 'TextField',
      props: {
        name: 'nickname',
        label: 'ニックネーム',
        defaultValue: { $bindState: '/profile/nickname' },
      },
      children: [],
    },
  },
  state,
});

it('spec の state を、結ばれた欄の最初の値にする', async () => {
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI spec={profileSpec({ profile: { nickname: 'k8o' } })} />
    </ToastProvider>,
  );

  await expect
    .element(screen.getByLabelText('ニックネーム'))
    .toHaveValue('k8o');
});

it('spec が書き足されても、spec が変えていない値は打ち込んだまま残る', async () => {
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI spec={profileSpec({ profile: { nickname: 'k8o' } })} />
    </ToastProvider>,
  );
  const nickname = screen.getByLabelText('ニックネーム');
  await nickname.fill('ordo');

  await screen.rerender(
    <ToastProvider>
      <JsonRenderUI
        spec={profileSpec({ profile: { nickname: 'k8o', plan: 'pro' } })}
      />
    </ToastProvider>,
  );

  await expect.element(nickname).toHaveValue('ordo');
});

it('required を書いた欄は、必須の印を出して入力を必須にする', async () => {
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI
        spec={{
          root: 'email',
          elements: {
            email: {
              type: 'TextField',
              props: { name: 'email', label: 'メール', required: true },
              children: [],
            },
          },
        }}
      />
    </ToastProvider>,
  );

  await expect
    .element(screen.getByRole('textbox', { name: 'メール' }))
    .toBeRequired();
  await expect.element(screen.getByText('必須')).toBeInTheDocument();
});

it('placeholder を書いた Select は未選択から始まり、press は空文字を伝える', async () => {
  const toAssistant = vi.fn();
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI
        onToAssistant={toAssistant}
        spec={{
          root: 'form',
          elements: {
            form: {
              type: 'Stack',
              props: { direction: 'column' },
              children: ['plan', 'save'],
            },
            plan: {
              type: 'Select',
              props: {
                name: 'plan',
                label: 'プラン',
                options: [
                  { value: 'free', label: '無料' },
                  { value: 'pro', label: 'プロ' },
                ],
                required: true,
                placeholder: '選択してください',
                defaultValue: { $bindState: '/form/plan' },
              },
              children: [],
            },
            save: {
              type: 'Button',
              props: { label: '保存' },
              on: {
                press: {
                  action: 'toAssistant',
                  params: { plan: { $state: '/form/plan' } },
                },
              },
              children: [],
            },
          },
          state: { form: { plan: '' } },
        }}
      />
    </ToastProvider>,
  );

  await expect
    .element(screen.getByRole('combobox', { name: 'プラン' }))
    .toHaveValue('');
  await screen.getByRole('button', { name: '保存' }).click();

  await expect.poll(() => toAssistant.mock.calls.length).toBe(1);
  expect(toAssistant).toHaveBeenCalledWith({ plan: '' });
});

it('defaultValue を書かない Radio は、どれも選ばれていない状態から始まる', async () => {
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI
        spec={{
          root: 'size',
          elements: {
            size: {
              type: 'Radio',
              props: {
                name: 'size',
                label: 'サイズ',
                options: [
                  { value: 's', label: 'S' },
                  { value: 'm', label: 'M' },
                ],
                required: true,
              },
              children: [],
            },
          },
        }}
      />
    </ToastProvider>,
  );

  await expect
    .element(screen.getByRole('radio', { name: 'S' }))
    .not.toBeChecked();
  await expect
    .element(screen.getByRole('radio', { name: 'M' }))
    .not.toBeChecked();
});

it('state の値が入力欄の受け取る型でなければ、その欄だけ描かず、理由を伝える', async () => {
  const consoleError = vi.spyOn(console, 'error');
  const unparsed = vi.fn<UnparsedListener>();
  const screen = await render(
    <ToastProvider>
      <UnparsedContext value={unparsed}>
        <JsonRenderUI
          spec={{
            root: 'order',
            elements: {
              order: {
                type: 'Stack',
                props: { direction: 'column' },
                children: ['title', 'quantity'],
              },
              title: {
                type: 'Heading',
                props: { label: '注文', level: 'h3' },
                children: [],
              },
              quantity: {
                type: 'NumberField',
                props: {
                  name: 'quantity',
                  label: '数量',
                  defaultValue: { $bindState: '/form/quantity' },
                },
                children: [],
              },
            },
            state: { form: { quantity: '2' } },
          }}
        />
      </UnparsedContext>
    </ToastProvider>,
  );

  await expect
    .element(screen.getByRole('heading', { name: '注文' }))
    .toBeInTheDocument();
  await expect
    .poll(() => unparsed.mock.calls.map(([, issues]) => issues))
    .toContainEqual([
      'NumberField.defaultValue: Invalid input: expected number, received string (the value the state holds at "/form/quantity")',
    ]);
  expect(screen.getByLabelText('数量').elements()).toHaveLength(0);
  expect(consoleError).not.toHaveBeenCalled();
});

const withButton = (press: ActionBinding): Spec => ({
  root: 'form',
  elements: {
    form: {
      type: 'Stack',
      props: { direction: 'column' },
      children: ['nickname', 'save'],
    },
    nickname: {
      type: 'TextField',
      props: {
        name: 'nickname',
        label: 'ニックネーム',
        defaultValue: { $bindState: '/profile/nickname' },
      },
      children: [],
    },
    save: {
      type: 'Button',
      props: { label: '保存' },
      on: { press },
      children: [],
    },
  },
  state: { profile: { nickname: 'k8o' } },
});

it('press に結んだ toAssistant は、params の $state を今の値にして届く', async () => {
  const toAssistant = vi.fn();
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI
        onToAssistant={toAssistant}
        spec={withButton({
          action: 'toAssistant',
          params: { event: 'save', nickname: { $state: '/profile/nickname' } },
        })}
      />
    </ToastProvider>,
  );

  await screen.getByLabelText('ニックネーム').fill('ordo');
  await screen.getByRole('button', { name: '保存' }).click();

  await expect.poll(() => toAssistant.mock.calls.length).toBe(1);
  expect(toAssistant).toHaveBeenCalledWith({ event: 'save', nickname: 'ordo' });
});

it('json-render の組み込みの setState は、アプリを通らず画面の中で効く', async () => {
  const toAssistant = vi.fn();
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI
        onToAssistant={toAssistant}
        spec={withButton({
          action: 'setState',
          params: { statePath: '/profile/nickname', value: '' },
        })}
      />
    </ToastProvider>,
  );

  await screen.getByRole('button', { name: '保存' }).click();

  await expect.element(screen.getByLabelText('ニックネーム')).toHaveValue('');
  expect(toAssistant).not.toHaveBeenCalled();
});

it('href を null にして press を結んだ Button は、リンクでなくボタンになる', async () => {
  const toAssistant = vi.fn();
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI
        onToAssistant={toAssistant}
        spec={{
          root: 'save',
          elements: {
            save: {
              type: 'Button',
              props: { label: '保存', href: null },
              on: {
                press: { action: 'toAssistant', params: { event: 'save' } },
              },
              children: [],
            },
          },
        }}
      />
    </ToastProvider>,
  );

  await screen.getByRole('button', { name: '保存' }).click();

  await expect.poll(() => toAssistant.mock.calls.length).toBe(1);
  expect(screen.container.querySelectorAll('a')).toHaveLength(0);
});

it('onToAssistant を描き直しで差し替えると、差し替えたほうが呼ばれる', async () => {
  const first = vi.fn();
  const second = vi.fn();
  const spec = withButton({ action: 'toAssistant', params: { event: 'save' } });
  const screen = await render(
    <ToastProvider>
      <JsonRenderUI onToAssistant={first} spec={spec} />
    </ToastProvider>,
  );
  await screen.rerender(
    <ToastProvider>
      <JsonRenderUI onToAssistant={second} spec={spec} />
    </ToastProvider>,
  );

  await screen.getByRole('button', { name: '保存' }).click();

  await expect.poll(() => second.mock.calls.length).toBe(1);
  expect(first).not.toHaveBeenCalled();
});
