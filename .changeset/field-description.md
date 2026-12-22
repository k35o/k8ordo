---
'@k8ordo/field': minor
---

すべての種類の宣言に、値の説明を書く`description`を足しました。`toStandardSchema`がinputとoutputの両方のJSON Schemaに書くので、AIに渡すツールの引数を説明できます。

`field.list`では`options`に、`field.object`では新しい第2引数に書きます。`description`に書かれる制約（`An absolute URL.`など）がある種類では、宣言の説明が先、制約の文が後になります。値の読み取りやフォームの表示は変わりません。
