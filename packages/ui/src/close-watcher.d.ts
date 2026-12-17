// TypeScript 7.0.2 の lib.dom には CloseWatcher がまだ無い。lib.dom に入ると
// 名前がぶつかって typecheck が落ちるので、そのときこのファイルを消す
declare class CloseWatcher extends EventTarget {
  destroy(): void;
}
