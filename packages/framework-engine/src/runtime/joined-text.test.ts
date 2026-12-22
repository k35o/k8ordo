import { injectRSCPayload } from 'rsc-html-stream/server';
import { describe, expect, it } from 'vite-plus/test';

import { payloadIn } from '../../fixtures/written-payload';
import { joinedTextStream } from './joined-text';

const bytesOf = (...parts: ReadonlyArray<number | string>): Uint8Array =>
  new Uint8Array(
    Buffer.concat(
      parts.map((part) =>
        typeof part === 'string' ? Buffer.from(part) : Buffer.of(part),
      ),
    ),
  );

const joined = (chunks: readonly Uint8Array[]): ReadableStream<Uint8Array> =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  }).pipeThrough(joinedTextStream());

const cutAt = (bytes: Uint8Array, ...places: readonly number[]): Uint8Array[] =>
  [0, ...places].map((from, index) => bytes.slice(from, places[index]));

describe('joinedTextStream', () => {
  it('gives a payload that is text whole, wherever it was cut, inside a character included', async () => {
    const payload = bytesOf('0:"本文"\n');

    for (let at = 1; at < payload.length; at += 1) {
      expect(await Array.fromAsync(joined(cutAt(payload, at)))).toStrictEqual([
        payload,
      ]);
    }
  });

  it('leaves each chunk that is not text on its own, and joins the text on either side of them', async () => {
    const first = bytesOf('2:o1,', 0xff);
    const second = bytesOf('3:o1,', 0xfe);

    expect(
      await Array.fromAsync(
        joined([
          bytesOf('0:"a"\n'),
          bytesOf('1:"b"\n'),
          first,
          second,
          bytesOf('4:"c"\n'),
          bytesOf('5:"d"\n'),
        ]),
      ),
    ).toStrictEqual([
      bytesOf('0:"a"\n1:"b"\n'),
      first,
      second,
      bytesOf('4:"c"\n5:"d"\n'),
    ]);
  });

  // rsc-html-stream は塊の境目で切れた文字を次の塊まで持ち越し、その塊が読めないと
  // 失う。文字の途中、バイナリの途中、多バイト文字を始めるバイトで終わる
  // バイナリの直後の、どこで切れても失われないことを確かめる
  it('has the HTML carry what reads back as the payload, wherever one with bytes that are not text was cut', async () => {
    const payload = bytesOf('0:"本文"\n1:o3,', 0xff, 0x41, 0xe3, '2:"続き"\n');
    const cuts = Array.from({ length: payload.length - 1 }, (_, index) =>
      Array.from({ length: index }, (__, before) => [before + 1, index + 1]),
    ).flat();

    const read = await Promise.all(
      cuts.map(async (places) => {
        const html = new Response('<html><body>page</body></html>')
          .body as ReadableStream<Uint8Array>;
        const written = html.pipeThrough(
          injectRSCPayload(joined(cutAt(payload, ...places))),
        );
        return {
          places,
          payload: payloadIn(await new Response(written).text()),
        };
      }),
    );

    expect(read).toStrictEqual(cuts.map((places) => ({ places, payload })));
  });
});
