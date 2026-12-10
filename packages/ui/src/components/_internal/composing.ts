import type { KeyboardEvent } from 'react';

/**
 * Safari は変換を確定する Enter の keydown を compositionend のあとに届ける
 * （WebKit bug 165004）ので、isComposing はもう false に戻っている。変換中の
 * keydown の keyCode は 229 なので、それでも見分ける。229 を見るのは Enter
 * だけにする。スマートフォンの仮想キーボードは変換中でなくても 229 を送るので、
 * ほかのキーに広げると Backspace や矢印キーが効かなくなる
 */
export const isComposing = (event: KeyboardEvent): boolean =>
  event.nativeEvent.isComposing ||
  // oxlint-disable-next-line typescript/no-deprecated -- 上のとおり
  (event.key === 'Enter' && event.keyCode === 229);
