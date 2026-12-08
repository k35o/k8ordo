---
"@k8ordo/ui": minor
---

Viteの設定に渡すCSSのビルドの対象を、新しい入口`@k8ordo/ui/css-target`から読めるようにしました。`cssTarget`を`build.cssTarget`に、`css.transformer`が`'lightningcss'`なら`lightningcssTargets`も`css.lightningcss.targets`に渡します。

```ts
// vite.config.ts
import { cssTarget, lightningcssTargets } from '@k8ordo/ui/css-target';

export default defineConfig({
  build: { cssTarget },
  css: {
    transformer: 'lightningcss',
    lightningcss: { targets: lightningcssTargets },
  },
});
```

これまでは、GUIDEに書いたChrome 146、Edge 146、Firefox 151、Safari 26の版を設定に書き写していました。版は、設定を読み込んだときに`baseline-browser-mapping`から、browserslistの`baseline newly available`と同じ方法で求めます。`@k8ordo/framework`がアプリを向けるブラウザと同じで、ブラウザの新しい版が出るとそれに合わせて上がります。

Next.jsでは、`package.json`の`browserslist`を`["baseline newly available"]`にします。`@k8ordo/framework`のアプリは、これまでどおり何も書かなくて構いません。

ui自身のCSSも同じ版に向けてビルドします。Safari 27とiOS 27が対象になり、`styles.css`からSafari 26向けの`-webkit-text-decoration`が消えました。
