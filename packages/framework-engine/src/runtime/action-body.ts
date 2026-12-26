/**
 * A Server Action's body, read whole, or null when it is longer than `limit`
 * bytes. Nothing of one that says so in its `Content-Length` is read, and
 * one that does not say is left where it passed the limit.
 */
export const actionBody = async (
  request: Request,
  limit: number,
): Promise<Response | null> => {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null;
  const chunks: Array<Uint8Array<ArrayBuffer>> = [];
  let size = 0;
  const reader = (request.body ?? new Blob().stream()).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      // cancel すると Node のサーバーは接続ごと切り、413 を送れない
      reader.releaseLock();
      return null;
    }
    chunks.push(value);
  }
  return new Response(new Blob(chunks), {
    headers: { 'content-type': request.headers.get('content-type') ?? '' },
  });
};
