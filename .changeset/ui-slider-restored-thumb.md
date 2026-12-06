---
"@k8ordo/ui": patch
---

非制御の`Slider`と`RangeSlider`で、再読み込みでFirefoxが戻したつまみや、hydrateの前に動かしたつまみに、塗りと`aria-valuenow`（`RangeSlider`では向かいのつまみの`aria-valuemin`・`aria-valuemax`）が合うようになりました。これまではサーバーが描いた値のまま残り、つまみと塗りが食い違い、読み上げも古い値でした。hydrateの前の変更を知らせるのはReactの役目なので、`onChange`は呼びません。
