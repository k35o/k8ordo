---
'@k8ordo/ui': major
---

`DropdownMenu.IconTrigger`をなくし、`DropdownMenu.Trigger`が`icon`と`iconOnly`を受け取るようにしました。アイコンだけのボタンは、ライブラリのほかの部品（`CopyButton`）と同じく`iconOnly`で表します。

`icon`だけを渡すと、名前の前にアイコンを描きます。`iconOnly`を付けると、これまでの`IconTrigger`と同じアイコンだけのボタンになり、`label`は読み上げの名前になります。開いたメニューと重ならないよう、ツールチップは出しません。`icon`の無い`iconOnly`と、アイコンのボタンに無い`variant="outline"`は型エラーです。

```tsx
// Before
<DropdownMenu.IconTrigger icon={<MoonIcon />} label="テーマ" />

// After
<DropdownMenu.Trigger icon={<MoonIcon />} iconOnly label="テーマ" />
```
