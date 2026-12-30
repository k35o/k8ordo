export type Refusal = { status: number; message: string };

export type Headers = {
  origin?: string | undefined;
  host?: string | undefined;
};

// 生成とチャットの口は手元の鍵で有料の API を呼ぶ。ほかのサイトのページから
// 投げられた要求で鍵を使わせないよう、同じオリジンからのものだけ通す
export const refuseOtherOrigins = (headers: Headers): Refusal | null =>
  headers.origin !== undefined &&
  URL.parse(headers.origin)?.host !== headers.host
    ? { status: 403, message: 'Requests from another origin are refused.' }
    : null;
