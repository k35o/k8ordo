---
'@k8ordo/ui': patch
---

縦書きの`DropdownMenu`と`ContextMenu`で、矢印キーとサブメニューが項目の並ぶ向きに合っていなかったのを直しました。項目は一覧の書字方向に合わせ、`vertical-rl`ではArrowLeftで次へ、`vertical-lr`ではArrowRightで次へ移ります。ArrowDownとArrowUpでは項目を移らず、サブメニューを開け閉めします。サブメニューは親のパネルに重ならないよう行の終わり（下）に開き、サブメニューの中でも次の項目へ移れます。印も下を向きます。
