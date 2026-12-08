import { ToastProvider } from '@k8ordo/ui';
import { Renderer } from '@openuidev/react-lang';
import type { ActionEvent } from '@openuidev/react-lang';
import { expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';

import { library } from './library';

const mount = async (program: string) => {
  const onAction = vi.fn<(event: ActionEvent) => void>();
  const screen = await render(
    <ToastProvider>
      <Renderer library={library} onAction={onAction} response={program} />
    </ToastProvider>,
  );
  return { screen, onAction };
};

it('press に書いた @ToAssistant は、フォームの状態を付けて届く', async () => {
  const { screen, onAction } = await mount(
    [
      'root = Stack("column", "md", null, null, null, [nickname, save])',
      'nickname = TextField("nickname", "ニックネーム")',
      'save = Button("保存", null, null, null, null, null, @ToAssistant("保存した"))',
    ].join('\n'),
  );

  await screen.getByLabelText('ニックネーム').fill('ordo');
  await screen.getByRole('button', { name: '保存' }).click();

  await expect.poll(() => onAction.mock.calls.length).toBe(1);
  expect(onAction).toHaveBeenCalledWith(
    expect.objectContaining({
      type: 'continue_conversation',
      humanFriendlyMessage: '保存した',
    }),
  );
  expect(JSON.stringify(onAction.mock.lastCall)).toContain('ordo');
});

it('最後の引数に書いた required は、必須の印を出して入力を必須にする', async () => {
  const { screen } = await mount(
    'root = TextField("email", "メール", null, null, null, null, null, "email", null, true)',
  );

  await expect
    .element(screen.getByRole('textbox', { name: 'メール' }))
    .toBeRequired();
  await expect.element(screen.getByText('必須')).toBeInTheDocument();
});

it('最後の引数に書いた placeholder で、Select は未選択から始まる', async () => {
  const { screen } = await mount(
    'root = Select("plan", "プラン", [{value: "free", label: "無料"}, {value: "pro", label: "プロ"}], null, null, null, null, null, "選択してください")',
  );

  await expect
    .element(screen.getByRole('combobox', { name: 'プラン' }))
    .toHaveValue('');
});

it('defaultValue を書かない Radio は、どれも選ばれていない状態から始まる', async () => {
  const { screen } = await mount(
    'root = Radio("size", "サイズ", [{value: "s", label: "S"}, {value: "m", label: "M"}])',
  );

  await expect
    .element(screen.getByRole('radio', { name: 'S' }))
    .not.toBeChecked();
  await expect
    .element(screen.getByRole('radio', { name: 'M' }))
    .not.toBeChecked();
});

it('同じ name の欄に打った値が、もう一方の欄の受け取る型でなければ、その欄だけ描かない', async () => {
  const consoleError = vi.spyOn(console, 'error');
  const { screen } = await mount(
    [
      'root = Stack("column", "md", null, null, null, [note, amount])',
      'note = TextField("amount", "メモ")',
      'amount = NumberField("amount", "数量")',
    ].join('\n'),
  );

  await screen.getByRole('textbox', { name: 'メモ' }).fill('abc');

  await expect
    .poll(() => screen.getByLabelText('数量').elements())
    .toHaveLength(0);
  await expect
    .element(screen.getByRole('textbox', { name: 'メモ' }))
    .toHaveValue('abc');
  expect(consoleError).not.toHaveBeenCalled();
});

it('action の無いボタンは、ラベルを Claude に送る', async () => {
  const { screen, onAction } = await mount('root = Button("送信")');

  await screen.getByRole('button', { name: '送信' }).click();

  await expect.poll(() => onAction.mock.calls.length).toBe(1);
  expect(onAction.mock.calls[0]?.[0]).toMatchObject({
    type: 'continue_conversation',
    humanFriendlyMessage: '送信',
  });
});

it('action の無い Card は押せない', async () => {
  const { screen } = await mount(
    [
      'root = Card(null, null, null, null, [title])',
      'title = Heading("プラン", "h3")',
    ].join('\n'),
  );

  await expect
    .element(screen.getByRole('heading', { name: 'プラン' }))
    .toBeInTheDocument();
  expect(screen.getByRole('button').elements()).toHaveLength(0);
});

it('href を null で埋めて action を書いた Card は、リンクでなくボタンになる', async () => {
  const { screen } = await mount(
    [
      'root = Card(null, null, null, null, [title], @ToAssistant("開いた"))',
      'title = Heading("プラン", "h3")',
    ].join('\n'),
  );

  await expect.element(screen.getByRole('button')).toBeInTheDocument();
  expect(screen.container.querySelectorAll('a')).toHaveLength(0);
});

it('入れ子の項目で null にした href は、無いものとして描く', async () => {
  const { screen } = await mount(
    'root = Breadcrumb(null, [{label: "ホーム", href: null}, {label: "設定"}])',
  );

  await expect.element(screen.getByText('ホーム')).toBeInTheDocument();
  expect(screen.container.querySelectorAll('a')).toHaveLength(0);
});

it('スキーマに合わない要素は、ほかを描いたまま何も描かない', async () => {
  const consoleError = vi.spyOn(console, 'error');
  const { screen } = await mount(
    [
      'root = Stack("column", "md", null, null, null, [title, tools])',
      'title = Heading("編集", "h3")',
      'tools = Toolbar("書式", [null])',
    ].join('\n'),
  );

  await expect
    .element(screen.getByRole('heading', { name: '編集' }))
    .toBeInTheDocument();
  expect(screen.getByRole('toolbar').elements()).toHaveLength(0);
  expect(consoleError).not.toHaveBeenCalled();
});

it('// で始まる href の Anchor は、別のサイトへのリンクとして描かない', async () => {
  const { screen } = await mount(
    [
      'root = Stack("column", "md", null, null, null, [title, link])',
      'title = Heading("リンク", "h3")',
      'link = Anchor("x", "//evil.example")',
    ].join('\n'),
  );

  await expect
    .element(screen.getByRole('heading', { name: 'リンク' }))
    .toBeInTheDocument();
  expect(screen.container.querySelectorAll('a')).toHaveLength(0);
});

it('列の数と違う行のある Table は描かない', async () => {
  const { screen } = await mount(
    [
      'root = Stack("column", "md", null, null, null, [title, prices])',
      'title = Heading("料金", "h3")',
      'prices = Table(null, [{label: "プラン"}, {label: "料金"}], [["Free", "¥0"], ["Pro"]])',
    ].join('\n'),
  );

  await expect
    .element(screen.getByRole('heading', { name: '料金' }))
    .toBeInTheDocument();
  expect(screen.getByRole('table').elements()).toHaveLength(0);
});

it('列に知らないキーを書いた Table は描かない', async () => {
  const { screen } = await mount(
    [
      'root = Stack("column", "md", null, null, null, [title, prices])',
      'title = Heading("料金", "h3")',
      'prices = Table(null, [{label: "プラン"}, {label: "料金", width: 120}], [["Free", "¥0"]])',
    ].join('\n'),
  );

  await expect
    .element(screen.getByRole('heading', { name: '料金' }))
    .toBeInTheDocument();
  expect(screen.getByRole('table').elements()).toHaveLength(0);
});

it('Form の中の欄の値も、フォームの状態に乗って届く', async () => {
  const { screen, onAction } = await mount(
    [
      'root = Form([name, send])',
      'name = TextField("name", "お名前", "山田 太郎")',
      'send = Button("送信")',
    ].join('\n'),
  );

  await screen.getByLabelText('お名前').fill('テスト 花子');
  await screen.getByRole('button', { name: '送信' }).click();

  await expect.poll(() => onAction.mock.calls.length).toBe(1);
  expect(JSON.stringify(onAction.mock.lastCall)).toContain('テスト 花子');
});
