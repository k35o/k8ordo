---
'@k8ordo/framework': minor
---

画像を`import photo from './photo.png?img'`のように読み込むと、AVIFに変換した画像と、それより幅の狭い版を配るようにしました。importした値は`src`・`srcSet`・`width`・`height`を持つので、`<img {...photo} alt="…" sizes="…" />`と書けます。

- 変換には`sharp`を使います。`?img`を使うアプリケーションは、devDependenciesに足します。
- SVGとアニメーションする画像は、名前を挙げてビルドを止めます。
- Storybookやテストのようにフレームワークが動かないところでは、`@k8ordo/framework/vite`の`images()`を入れます。
- `ImportedImage`は、importした値の型です。
