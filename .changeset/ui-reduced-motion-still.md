---
'@k8ordo/ui': patch
---

動きを減らす設定（`prefers-reduced-motion: reduce`）で、`Skeleton`の明滅を止め、地だけを描くようにしました。`Accordion`、`SideNav.Sub`、`Tree`の矢印も、開閉のときに回らず向きだけを変えます。これまではこの設定でも明滅と回転が続いていました。動きを減らさない設定では、これまでどおり動きます。`Spinner`は処理が続いている印なので、この設定でも回ります。
