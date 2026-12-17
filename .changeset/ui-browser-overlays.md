---
'@k8ordo/ui': major
---

開閉する部品が開いているかどうかを、ブラウザだけが持つようにしました。`Popover`と`DropdownMenu`は`auto`のpopoverになり、枠外のクリック（light dismiss）とEscape（close watcher）でブラウザが閉じます。サブメニューはメニューと一緒に閉じ、Escapeは一番内側の1枚だけを閉じます。`Dialog`、`Drawer`、`CommandPalette`の`<dialog>`も、開閉をReactのstateに写さなくなりました。

`isOpen`、`defaultOpen`、`onChange(isOpen)`は次のように働きます。

- `isOpen`を渡さないときは、Reactは開閉を覚えません。
- `isOpen`を渡したときは、Reactが`showPopover()`、`hidePopover()`、`showModal()`、`close()`で開け閉めします。ブラウザで起きた開閉は`onChange`で知らせ、`isOpen`がそれに従わなければ、開け閉めが済んだあとで`isOpen`のとおりに戻します。これまでは従わないと、`isOpen`と画面が食い違ったままでした。
- `onChange`は、ブラウザで開閉が起きたその場（`beforetoggle`）で呼びます。

起動ボタンの変わったところ:

- `Popover`と`DropdownMenu`の起動ボタンは、`aria-expanded`と`aria-controls`を書かなくなりました。開いているかは、ブラウザが`popovertarget`から支援技術へ伝えます。`PopoverTriggerProps`は`ref`、`popoverTarget`、`aria-haspopup`だけになり、`onClick`と`onKeyDown`が無くなりました。開け閉めは`popovertarget`がします。
- hydrateの前に開いたパネルは、hydrateしても開いたままです。`isOpen`を渡したときは`isOpen`に合わせます。
- `DatePicker`のカレンダーと`DataTable`の列の選択の起動ボタンは、hydrateしたあとに`popovertarget`を付けます。
- `Tooltip`の起動ボタンの`aria-describedby`は、開いていなくても中身を指すようになりました。

`ContextMenu`は`manual`のpopoverのままで、枠外のクリックは自分で受けます。macOSとLinuxでは右ボタンを押したときにメニューが開き、FirefoxとWebKitは`auto`のpopoverを、ボタンを離したときのlight dismissで閉じるためです。Escapeは、自前のキー操作の受け取りをやめて`CloseWatcher`で受けます。内側から順に閉じること、外側の`Dialog`や`Popover`を閉じないこと、閉じた後に開く前の要素へフォーカスを戻すことは変わりません。Androidの戻るボタンでも閉じるようになりました。ユーザーの操作なしに開いたメニュー（タイマーで`isOpen`を変えたときなど）は、同じくユーザーの操作なしに開いた`Dialog`や`Popover`と、ブラウザの決まりで1つにまとめられます。このときは1回のEscapeで両方が閉じます。

移行:

- テストで起動ボタンの`aria-expanded`を見ていたときは、`popovertarget`が指す要素の`:popover-open`で確かめてください。
- Escapeや枠外のクリックで閉じることを確かめるテストは、合成のイベント（Testing Libraryの`userEvent`や`fireEvent`、Storybookのplay）ではブラウザが閉じません。`ContextMenu`のEscapeも同じです。Playwrightなどの本物の入力で押してください。
- `PopoverTriggerProps`の`onClick`や`onKeyDown`を自分の要素に渡していたときは、消してください。propsは`<button>`に展開してください。
