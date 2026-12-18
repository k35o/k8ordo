---
'@k8ordo/effects': patch
---

`useFullscreen`を消しました。このhookが使うFullscreen APIは、iPhoneのSafariに無く、Baseline newly availableに入っていません。iPhoneでは値が`false`のままで、`setFullscreen(true)`はrejectしていました。k8ordoはBaseline newly availableの機能だけで作るので、iPhoneで動かないhookは持ちません。5.0.0で消すはずだったものなので、patchとして出します。

移行: 全画面がどうしても要るアプリケーションは、クリックのハンドラで`document.documentElement.requestFullscreen()`と`document.exitFullscreen()`を呼び、全画面かどうかは`useDocumentEvent('fullscreenchange', …)`で`document.fullscreenElement`を読み直します。iPhoneのSafariにはこのAPIが無いので、`@k8ordo/lint`の`baseline`プリセットはそれを報告します。使い続けるなら、理由を書いて無効化してください。
