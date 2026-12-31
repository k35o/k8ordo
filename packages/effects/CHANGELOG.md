# @k8ordo/effects

## 7.0.0

## 6.2.2

## 6.2.1

## 6.2.0

## 6.1.0

## 6.0.0

## 5.4.0

## 5.3.0

## 5.2.0

## 5.1.0

### Patch Changes

- `useFullscreen`を消しました。このhookが使うFullscreen APIは、iPhoneのSafariに無く、Baseline newly availableに入っていません。iPhoneでは値が`false`のままで、`setFullscreen(true)`はrejectしていました。k8ordoはBaseline newly availableの機能だけで作るので、iPhoneで動かないhookは持ちません。5.0.0で消すはずだったものなので、patchとして出します。

  移行: 全画面がどうしても要るアプリケーションは、クリックのハンドラで`document.documentElement.requestFullscreen()`と`document.exitFullscreen()`を呼び、全画面かどうかは`useDocumentEvent('fullscreenchange', …)`で`document.fullscreenElement`を読み直します。iPhoneのSafariにはこのAPIが無いので、`@k8ordo/lint`の`baseline`プリセットはそれを報告します。使い続けるなら、理由を書いて無効化してください。

## 5.0.0

### Minor Changes

- `@k8ordo/effects`を追加しました。Reactの外にあるシステムとの同期を扱うパッケージで、アプリのコンポーネントが`useEffect`を書かずに済むようにします。

  - ブラウザの状態：`useOnline`、`useFullscreen`、`useScrollDirection`。サーバーの描画とhydrateの描画ではサーバーの値を返すので、hydrateの食い違いは起きません。
  - `window`と`document`のイベント：`useWindowEvent`と`useDocumentEvent`。1つ目の引数が`null`の間はリスナーを登録しません。
  - ほかのタブ：`useBroadcastChannel`。受け取った値は、必須の`parse`を通してから`onMessage`に渡します。
  - 時計：`useInterval(ms, callback)`、`useTimeout(ms, callback)`、`useAnimationFrame(running, callback)`。何を見るかを先に、callbackを最後に書きます。止めるときは最初の引数を`null`（`useAnimationFrame`は`false`）にします。`useAnimationFrame`の`running`は省略できません。`useTimeout`は待ち直す`restart`を返し、`useAnimationFrame`は描画のフレームごとに呼びます。
  - 繰り返しの問い合わせ：`usePolling`。次に呼ぶまでの間隔は`poll`の返り値で決めます。
  - ブラウザで読む値：`defineResource`と`useResource`。`use()`とSuspenseで読み、サーバーでは最も近い`<Suspense>`のfallbackを描きます。`defineResource`は`'use client'`の無いモジュールにあるので、Server Componentのモジュールからも定義をimportできます。読むのはClient Componentの`useResource`です。テストの後片付けには`@k8ordo/effects/testing`の`resetResources()`を使います。

  渡す関数は、どれも呼ばれる時点の最新の描画のものです。どのhookも、つながる相手のシステムを名前で示します。`useMount`のように相手を示さないhookは、名前を変えた`useEffect`になるので入れていません。ハイドレーションが済んだかを返すhookも入れていません。ブラウザでしか描画できない部分は、React 19.3の`use(browser())`（`react-dom`）と`<Suspense>`で描画します。

  npmに`@k8ordo/external@5.0.0`として出したものを、この名前で出し直しました。`external`ではReactのEffectを扱うパッケージだと伝わらないためです。`@k8ordo/external`は今後更新しません。移るときは、importを`@k8ordo/effects`に書き換え、`useInterval`、`useTimeout`、`useAnimationFrame`の引数の順を入れ替えます（`@k8ordo/external`ではcallbackが先でした）。`useAnimationFrame`には`running`を渡します。`@k8ordo/external`では、Server Componentのモジュールが`defineResource`の定義をimportすると、ビルドが`Attempted to call defineResource() from the server`で失敗していました。
