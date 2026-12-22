import { joined } from './bytes';

const textOf = (bytes: Uint8Array): string | null => {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(
      bytes,
      { stream: true },
    );
  } catch {
    return null;
  }
};

/**
 * A payload with every run of chunks that are text joined into one, so that
 * `rsc-html-stream`, which writes a script per chunk, writes one per run. A
 * chunk that is not text stays on its own: it is written whole as base64, and
 * would take the text joined to it along.
 */
export const joinedTextStream = (): TransformStream<Uint8Array, Uint8Array> => {
  const encoder = new TextEncoder();
  let text = '';
  // 塊の終わりで切れた文字の、届いている分。rsc-html-stream は次の塊まで
  // 持ち越し、その塊が読めないと失うので、読めない塊の側に付けて渡す
  let cut: Uint8Array = new Uint8Array(0);
  return new TransformStream({
    transform(chunk, controller) {
      const bytes = joined(cut, chunk);
      const read = textOf(bytes);
      if (read === null) {
        if (text !== '') controller.enqueue(encoder.encode(text));
        controller.enqueue(bytes);
        text = '';
        cut = new Uint8Array(0);
        return;
      }
      text += read;
      cut = bytes.subarray(encoder.encode(read).length);
    },
    flush(controller) {
      const held = joined(encoder.encode(text), cut);
      if (held.length > 0) controller.enqueue(held);
    },
  });
};
