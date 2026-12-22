export const joined = (held: Uint8Array, chunk: Uint8Array): Uint8Array => {
  const bytes = new Uint8Array(held.length + chunk.length);
  bytes.set(held);
  bytes.set(chunk, held.length);
  return bytes;
};
