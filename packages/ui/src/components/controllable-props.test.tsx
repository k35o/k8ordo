import type { ComponentProps } from 'react';
import { describe, expectTypeOf, it } from 'vite-plus/test';

import { Message, PromptInput, Reasoning, ToolInvocation } from './ai';
import {
  Accordion,
  Calendar,
  Checkbox,
  CheckboxCard,
  CheckboxGroup,
  ColorPicker,
  Combobox,
  CommandPalette,
  ContextMenu,
  DatePicker,
  Dialog,
  Drawer,
  DropdownMenu,
  NumberField,
  Pagination,
  Popover,
  Radio,
  RadioCard,
  RangeSlider,
  ResizablePanels,
  Select,
  Slider,
  Stepper,
  Switch,
  Tabs,
  Tooltip,
  Tree,
} from './index';

const set = (): void => {};

describe('値を持つ部品は、制御か非制御のどちらか一方だけを受け取る', () => {
  it('Pagination', () => {
    expectTypeOf(Pagination).toBeCallableWith({ totalPages: 3, value: 2 });
    expectTypeOf(Pagination).toBeCallableWith({
      totalPages: 3,
      defaultValue: 2,
    });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Pagination).toBeCallableWith({
      totalPages: 3,
      value: 2,
      defaultValue: 2,
    });
  });

  it('Stepper', () => {
    expectTypeOf(Stepper).toBeCallableWith({ steps: [], value: 1 });
    expectTypeOf(Stepper).toBeCallableWith({ steps: [], defaultValue: 1 });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Stepper).toBeCallableWith({
      steps: [],
      value: 1,
      defaultValue: 1,
    });
  });

  it('Calendar', () => {
    expectTypeOf(Calendar).toBeCallableWith({ value: '2026-12-15' });
    expectTypeOf(Calendar).toBeCallableWith({ defaultValue: '2026-12-15' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Calendar).toBeCallableWith({
      value: '2026-12-15',
      defaultValue: '2026-12-15',
    });
  });

  it('DatePicker', () => {
    expectTypeOf(DatePicker).toBeCallableWith({ value: '2026-12-15' });
    expectTypeOf(DatePicker).toBeCallableWith({ defaultValue: '2026-12-15' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(DatePicker).toBeCallableWith({
      value: '2026-12-15',
      defaultValue: '2026-12-15',
    });
  });

  it('Tree の選択', () => {
    expectTypeOf(Tree).toBeCallableWith({
      label: 'ファイル',
      items: [],
      selectedId: 'a',
    });
    expectTypeOf(Tree).toBeCallableWith({
      label: 'ファイル',
      items: [],
      defaultSelectedId: 'a',
    });
    // @ts-expect-error -- selectedId と defaultSelectedId を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Tree).toBeCallableWith({
      label: 'ファイル',
      items: [],
      selectedId: 'a',
      defaultSelectedId: 'a',
    });
  });

  it('Tree の開いている枝', () => {
    expectTypeOf(Tree).toBeCallableWith({
      label: 'ファイル',
      items: [],
      expandedIds: ['a'],
    });
    expectTypeOf(Tree).toBeCallableWith({
      label: 'ファイル',
      items: [],
      defaultExpandedIds: ['a'],
    });
    // @ts-expect-error -- expandedIds と defaultExpandedIds を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Tree).toBeCallableWith({
      label: 'ファイル',
      items: [],
      expandedIds: ['a'],
      defaultExpandedIds: ['a'],
    });
  });

  it('ResizablePanels.Root', () => {
    expectTypeOf(ResizablePanels.Root).toBeCallableWith({ value: 30 });
    expectTypeOf(ResizablePanels.Root).toBeCallableWith({ defaultValue: 30 });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(ResizablePanels.Root).toBeCallableWith({
      value: 30,
      defaultValue: 30,
    });
  });

  it('PromptInput.Root', () => {
    expectTypeOf(PromptInput.Root).toBeCallableWith({
      children: null,
      value: '',
    });
    expectTypeOf(PromptInput.Root).toBeCallableWith({
      children: null,
      defaultValue: '',
    });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(PromptInput.Root).toBeCallableWith({
      children: null,
      value: '',
      defaultValue: '',
    });
  });

  it('Message.Feedback', () => {
    expectTypeOf(Message.Feedback).toBeCallableWith({ value: 'positive' });
    expectTypeOf(Message.Feedback).toBeCallableWith({
      defaultValue: 'positive',
    });
    const both = { value: 'positive', defaultValue: 'positive' } as const;
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Message.Feedback).toBeCallableWith(both);
  });

  it('DropdownMenu.RadioGroup', () => {
    expectTypeOf(DropdownMenu.RadioGroup).toBeCallableWith({
      label: '版',
      value: '1',
    });
    expectTypeOf(DropdownMenu.RadioGroup).toBeCallableWith({
      label: '版',
      defaultValue: '1',
    });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(DropdownMenu.RadioGroup).toBeCallableWith({
      label: '版',
      value: '1',
      defaultValue: '1',
    });
  });

  it('Tabs.Root', () => {
    expectTypeOf(Tabs.Root).toBeCallableWith({ selectedId: 'a' });
    expectTypeOf(Tabs.Root).toBeCallableWith({ defaultSelectedId: 'a' });
    // @ts-expect-error -- selectedId と defaultSelectedId を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Tabs.Root).toBeCallableWith({
      selectedId: 'a',
      defaultSelectedId: 'a',
    });
  });

  it('Select', () => {
    const base = { options: [], changeAction: set };
    expectTypeOf(Select).toBeCallableWith({ ...base, value: '' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Select).toBeCallableWith({
      ...base,
      value: '',
      defaultValue: '',
    });
  });

  it('Combobox', () => {
    const base = { changeAction: set };
    expectTypeOf(Combobox).toBeCallableWith({ ...base, value: '' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Combobox).toBeCallableWith({
      ...base,
      value: '',
      defaultValue: '',
    });
    const multiple = { multiple: true, changeAction: set } as const;
    expectTypeOf(Combobox).toBeCallableWith({ ...multiple, value: [] });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Combobox).toBeCallableWith({
      ...multiple,
      value: [],
      defaultValue: [],
    });
  });

  it('Radio', () => {
    const base = { 'aria-labelledby': 'label', options: [], changeAction: set };
    expectTypeOf(Radio).toBeCallableWith({ ...base, value: '' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Radio).toBeCallableWith({
      ...base,
      value: '',
      defaultValue: '',
    });
  });

  it('RadioCard', () => {
    const base = { 'aria-labelledby': 'label', options: [], changeAction: set };
    expectTypeOf(RadioCard).toBeCallableWith({ ...base, value: '' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(RadioCard).toBeCallableWith({
      ...base,
      value: '',
      defaultValue: '',
    });
  });

  it('CheckboxGroup', () => {
    const base = { 'aria-labelledby': 'label', options: [], changeAction: set };
    expectTypeOf(CheckboxGroup).toBeCallableWith({ ...base, value: [] });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(CheckboxGroup).toBeCallableWith({
      ...base,
      value: [],
      defaultValue: [],
    });
  });

  it('CheckboxCard', () => {
    const base = { 'aria-labelledby': 'label', options: [], changeAction: set };
    expectTypeOf(CheckboxCard).toBeCallableWith({ ...base, value: [] });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(CheckboxCard).toBeCallableWith({
      ...base,
      value: [],
      defaultValue: [],
    });
  });

  it('Checkbox', () => {
    const base = { label: '同意する', changeAction: set };
    expectTypeOf(Checkbox).toBeCallableWith({ ...base, checked: true });
    // @ts-expect-error -- checked と defaultChecked を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Checkbox).toBeCallableWith({
      ...base,
      checked: true,
      defaultChecked: true,
    });
  });

  it('Switch', () => {
    const base = { label: '通知', changeAction: set };
    expectTypeOf(Switch).toBeCallableWith({ ...base, checked: true });
    // @ts-expect-error -- checked と defaultChecked を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Switch).toBeCallableWith({
      ...base,
      checked: true,
      defaultChecked: true,
    });
  });

  it('Slider', () => {
    expectTypeOf(Slider).toBeCallableWith({ onChange: set, value: 1 });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Slider).toBeCallableWith({
      onChange: set,
      value: 1,
      defaultValue: 1,
    });
  });

  it('RangeSlider', () => {
    expectTypeOf(RangeSlider).toBeCallableWith({
      onChange: set,
      value: [1, 2],
    });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(RangeSlider).toBeCallableWith({
      onChange: set,
      value: [1, 2],
      defaultValue: [1, 2],
    });
  });

  it('NumberField', () => {
    expectTypeOf(NumberField).toBeCallableWith({ onChange: set, value: 1 });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(NumberField).toBeCallableWith({
      onChange: set,
      value: 1,
      defaultValue: 1,
    });
  });

  it('ColorPicker', () => {
    expectTypeOf(ColorPicker).toBeCallableWith({ onChange: set, value: '' });
    // @ts-expect-error -- value と defaultValue を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(ColorPicker).toBeCallableWith({
      onChange: set,
      value: '',
      defaultValue: '',
    });
  });
});

describe('開閉の状態を持つ部品は、isOpen か defaultOpen のどちらか一方だけを受け取る', () => {
  it('Dialog', () => {
    expectTypeOf(Dialog).toBeCallableWith({ title: '設定', isOpen: true });
    expectTypeOf(Dialog).toBeCallableWith({ title: '設定', defaultOpen: true });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Dialog).toBeCallableWith({
      title: '設定',
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('Drawer', () => {
    expectTypeOf(Drawer).toBeCallableWith({ title: 'メニュー', isOpen: true });
    expectTypeOf(Drawer).toBeCallableWith({
      title: 'メニュー',
      defaultOpen: true,
    });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Drawer).toBeCallableWith({
      title: 'メニュー',
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('Popover.Root', () => {
    expectTypeOf(Popover.Root).toBeCallableWith({ isOpen: true });
    expectTypeOf(Popover.Root).toBeCallableWith({ defaultOpen: true });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Popover.Root).toBeCallableWith({
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('Tooltip.Root', () => {
    expectTypeOf(Tooltip.Root).toBeCallableWith({ isOpen: true });
    expectTypeOf(Tooltip.Root).toBeCallableWith({ defaultOpen: true });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Tooltip.Root).toBeCallableWith({
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('DropdownMenu.Root', () => {
    expectTypeOf(DropdownMenu.Root).toBeCallableWith({ isOpen: true });
    expectTypeOf(DropdownMenu.Root).toBeCallableWith({ defaultOpen: true });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(DropdownMenu.Root).toBeCallableWith({
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('ContextMenu.Root', () => {
    expectTypeOf(ContextMenu.Root).toBeCallableWith({ isOpen: true });
    expectTypeOf(ContextMenu.Root).toBeCallableWith({ defaultOpen: true });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(ContextMenu.Root).toBeCallableWith({
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('CommandPalette', () => {
    expectTypeOf(CommandPalette).toBeCallableWith({ items: [], isOpen: true });
    expectTypeOf(CommandPalette).toBeCallableWith({
      items: [],
      defaultOpen: true,
    });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(CommandPalette).toBeCallableWith({
      items: [],
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('Accordion.Item', () => {
    expectTypeOf(Accordion.Item).toBeCallableWith({ isOpen: true });
    expectTypeOf(Accordion.Item).toBeCallableWith({ defaultOpen: true });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Accordion.Item).toBeCallableWith({
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('Reasoning', () => {
    expectTypeOf(Reasoning).toBeCallableWith({ children: null, isOpen: true });
    expectTypeOf(Reasoning).toBeCallableWith({
      children: null,
      defaultOpen: true,
    });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(Reasoning).toBeCallableWith({
      children: null,
      isOpen: true,
      defaultOpen: true,
    });
  });

  it('ToolInvocation', () => {
    const base = { name: 'search', state: 'output-available' } as const;
    expectTypeOf(ToolInvocation).toBeCallableWith({ ...base, isOpen: true });
    expectTypeOf(ToolInvocation).toBeCallableWith({
      ...base,
      defaultOpen: true,
    });
    // @ts-expect-error -- isOpen と defaultOpen を一緒に渡すと、どちらが効くかが読めない
    expectTypeOf(ToolInvocation).toBeCallableWith({
      ...base,
      isOpen: true,
      defaultOpen: true,
    });
  });
});

describe('文字列の値で何も選んでいないことは、null ではなく空文字で表す', () => {
  it('Calendar の value', () => {
    expectTypeOf<ComponentProps<typeof Calendar>['value']>().toEqualTypeOf<
      string | undefined
    >();
  });

  it('Tree の selectedId', () => {
    expectTypeOf<ComponentProps<typeof Tree>['selectedId']>().toEqualTypeOf<
      string | undefined
    >();
    expectTypeOf<
      ComponentProps<typeof Tree>['defaultSelectedId']
    >().toEqualTypeOf<string | undefined>();
  });

  it('Message.Feedback の value と、評価を取り消したときに changeAction が受け取る値', () => {
    expectTypeOf<
      ComponentProps<typeof Message.Feedback>['value']
    >().toEqualTypeOf<'positive' | 'negative' | '' | undefined>();
    expectTypeOf<
      Parameters<
        NonNullable<ComponentProps<typeof Message.Feedback>['changeAction']>
      >[0]
    >().toEqualTypeOf<'positive' | 'negative' | ''>();
  });
});
