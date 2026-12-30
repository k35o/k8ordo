// 訪問者が去ったあとの描画の記録。ビルドはテストと同じプロセスで動くので、
// テストは globalThis から読む
export const record = (event: string): void => {
  const kept = globalThis as unknown as { k8ordoLeft?: string[] };
  kept.k8ordoLeft?.push(event);
};
