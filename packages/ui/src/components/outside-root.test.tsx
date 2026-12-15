import type { FC } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { Conversation, Message, PromptInput } from './ai';
import {
  Accordion,
  ContextMenu,
  DropdownMenu,
  FileField,
  Popover,
  ResizablePanels,
  Tabs,
  Toolbar,
  Tooltip,
  useToast,
} from './index';

const POPOVER =
  'Popover, DropdownMenu: no <Popover.Root> or <DropdownMenu.Root> above it';
const MENU =
  'DropdownMenu, ContextMenu: no <DropdownMenu.Root> or <ContextMenu.Root> above it';

const anchor = () => <button type="button">x</button>;

const ToastReader = () => {
  useToast();
  return null;
};

const OUTSIDE: ReadonlyArray<readonly [string, FC, string]> = [
  [
    'Toolbar.Item',
    () => <Toolbar.Item renderItem={anchor} />,
    'Toolbar: no <Toolbar.Root> above it',
  ],
  [
    'Toolbar.Separator',
    () => <Toolbar.Separator />,
    'Toolbar: no <Toolbar.Root> above it',
  ],
  [
    'FileField.Trigger',
    () => <FileField.Trigger renderItem={anchor} />,
    'FileField: no <FileField.Root> above it',
  ],
  [
    'FileField.Dropzone',
    () => <FileField.Dropzone />,
    'FileField: no <FileField.Root> above it',
  ],
  [
    'FileField.ItemList',
    () => <FileField.ItemList />,
    'FileField: no <FileField.Root> above it',
  ],
  [
    'Tooltip.Trigger',
    () => <Tooltip.Trigger renderItem={anchor} />,
    'Tooltip: no <Tooltip.Root> above it',
  ],
  [
    'Tooltip.Content',
    () => <Tooltip.Content />,
    'Tooltip: no <Tooltip.Root> above it',
  ],
  ['Popover.Trigger', () => <Popover.Trigger renderItem={anchor} />, POPOVER],
  [
    'Popover.Content',
    () => <Popover.Content label="x">x</Popover.Content>,
    POPOVER,
  ],
  ['DropdownMenu.Trigger', () => <DropdownMenu.Trigger label="x" />, POPOVER],
  ['DropdownMenu.Content', () => <DropdownMenu.Content />, MENU],
  [
    'DropdownMenu.Item',
    () => <DropdownMenu.Item label="x" onAction={() => {}} />,
    MENU,
  ],
  ['DropdownMenu.SubMenu', () => <DropdownMenu.SubMenu label="x" />, MENU],
  [
    'ContextMenu.Trigger',
    () => <ContextMenu.Trigger renderItem={() => <span />} />,
    'ContextMenu: no <ContextMenu.Root> above it',
  ],
  ['ContextMenu.Content', () => <ContextMenu.Content />, MENU],
  [
    'ResizablePanels.Panel',
    () => <ResizablePanels.Panel />,
    'ResizablePanels: no <ResizablePanels.Root> above it',
  ],
  [
    'ResizablePanels.Handle',
    () => <ResizablePanels.Handle />,
    'ResizablePanels: no <ResizablePanels.Root> above it',
  ],
  ['Tabs.List', () => <Tabs.List label="x" />, 'Tabs: no <Tabs.Root> above it'],
  ['Tabs.Tab', () => <Tabs.Tab id="x" />, 'Tabs: no <Tabs.Root> above it'],
  [
    'Tabs.Tab（Tabs.List の外）',
    () => (
      <Tabs.Root defaultSelectedId="x">
        <Tabs.Tab id="x" />
      </Tabs.Root>
    ),
    'Tabs: no <Tabs.List> above it',
  ],
  ['Tabs.Panel', () => <Tabs.Panel id="x" />, 'Tabs: no <Tabs.Root> above it'],
  [
    'Accordion.Button',
    () => <Accordion.Button level="h3" />,
    'Accordion: no <Accordion.Item> above it',
  ],
  [
    'Accordion.Panel',
    () => <Accordion.Panel />,
    'Accordion: no <Accordion.Item> above it',
  ],
  ['useToast', () => <ToastReader />, 'useToast: no <ToastProvider> above it'],
  [
    'Message.Content',
    () => <Message.Content>x</Message.Content>,
    'Message: no <Message.Root> above it',
  ],
  [
    'Message.Actions',
    () => <Message.Actions>x</Message.Actions>,
    'Message: no <Message.Root> above it',
  ],
  [
    'PromptInput.Textarea',
    () => <PromptInput.Textarea />,
    'PromptInput: no <PromptInput.Root> above it',
  ],
  [
    'PromptInput.Attachments',
    () => <PromptInput.Attachments />,
    'PromptInput: no <PromptInput.Root> above it',
  ],
  [
    'PromptInput.Attach',
    () => <PromptInput.Attach />,
    'PromptInput: no <PromptInput.Root> above it',
  ],
  [
    'PromptInput.Submit',
    () => <PromptInput.Submit />,
    'PromptInput: no <PromptInput.Root> above it',
  ],
  [
    'Conversation.Messages',
    () => <Conversation.Messages>x</Conversation.Messages>,
    'Conversation: no <Conversation.Root> above it',
  ],
  [
    'Conversation.ScrollButton',
    () => <Conversation.ScrollButton />,
    'Conversation: no <Conversation.Root> above it',
  ],
];

describe('Root の外に置いた部品', () => {
  it.each(OUTSIDE)(
    '%s は、利用者が書いた名前で始まり、足りない Root を名指して拒む',
    (_, Part, message) => {
      expect(() => renderToStaticMarkup(<Part />)).toThrow(new Error(message));
    },
  );
});
