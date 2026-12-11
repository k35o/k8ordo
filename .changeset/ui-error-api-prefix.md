---
'@k8ordo/ui': major
---

複合コンポーネントの部品をRootの外に置いたときのエラー文を、内部のhookの名前ではなく、利用者が書いた部品の名前で始まる形にしました。文は足りない部品も名指します。

- `Toolbar: no <Toolbar.Root> above it`。`FileField`、`Tooltip`、`ContextMenu`、`ResizablePanels`、`Tabs`、`Message`、`PromptInput`、`Conversation`も同じ形です。
- `Tabs.Tab`を`Tabs.List`の外に置いたときは`Tabs: no <Tabs.List> above it`、`Accordion.Button`と`Accordion.Panel`を`Accordion.Item`の外に置いたときは`Accordion: no <Accordion.Item> above it`です。
- `ContextMenu`は`DropdownMenu`の`Content`、`Item`、`SubMenu`をそのまま使うので、この3つの文は`DropdownMenu, ContextMenu: no <DropdownMenu.Root> or <ContextMenu.Root> above it`です。`Popover`の部品と`DropdownMenu`の`Trigger`、`IconTrigger`の文は`Popover, DropdownMenu: no <Popover.Root> or <DropdownMenu.Root> above it`です。
- これまで`Tooltip.Trigger`と`Tooltip.Content`、`SubMenu`はPopoverの文で拒んでいました。いまは`Tooltip`とメニューの文で拒みます。
- `useToast`を`ToastProvider`の外で呼んだときの文は`useToast: no <ToastProvider> above it`です。

`Calendar`と`DatePicker`が`YYYY-MM-DD`の暦日でない値で投げるエラーは、`RangeError`から`TypeError`にし、文も`Calendar: "2023-02-30" is not a YYYY-MM-DD calendar date`のように`Calendar:`で始まる形にしました。渡した値の誤りは、どのパッケージでも`TypeError`で拒みます。`Calendar`がサーバーで描かずにブラウザに任せる理由の文は、日本語から英語の`Calendar: decides today in the visitor's time zone`にしました。

エラー文を文字列で照らし合わせているテストは、新しい文に合わせてください。
