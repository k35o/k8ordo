---
'@k8ordo/ui': patch
---

`Tree`・`Tabs`・`Toolbar`の矢印キーが、どの書字方向でも見た目の並びどおりに動くようになりました。`dir="rtl"`の`Tree`は左の矢印で開き、右の矢印で閉じます。閉じた親の印も左を指します。`vertical-lr`の`Tree`は右の矢印で次へ進み、縦書きで`dir="rtl"`の`Tabs`と`Toolbar`は下の矢印で下の項目へ移ります。縦書きの中に置いた`orientation="vertical"`の`Toolbar`も、項目の並ぶ右から左に従います。
