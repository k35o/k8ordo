import { describe, expect, it } from 'vite-plus/test';

import { actionBody } from './action-body';

const LIMIT = 8;

const posted = (
  body: BodyInit,
  headers: Readonly<Record<string, string>> = {},
): Request =>
  new Request('https://k8ordo.test/', {
    method: 'POST',
    headers,
    body,
    duplex: 'half',
  } as RequestInit);

/** A body sent in chunks, with no length declared, counting the ones read. */
const chunked = (...chunks: string[]) => {
  const read: string[] = [];
  const body = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        const chunk = chunks[read.length];
        if (chunk === undefined) {
          controller.close();
          return;
        }
        read.push(chunk);
        controller.enqueue(new TextEncoder().encode(chunk));
      },
    },
    { highWaterMark: 0 },
  );
  return { body, read };
};

describe('actionBody', () => {
  it('hands on a body as long as the limit, whole and under the type it was sent with', async () => {
    const body = await actionBody(
      posted(chunked('1234', '5678').body, { 'content-type': 'text/x-sent' }),
      LIMIT,
    );

    expect(await body?.text()).toBe('12345678');
    expect(body?.headers.get('content-type')).toBe('text/x-sent');
  });

  it('is null for a body one byte longer, read no further than where it passed the limit', async () => {
    const { body, read } = chunked('1234', '56789', 'never read');

    expect(await actionBody(posted(body), LIMIT)).toBeNull();
    expect(read).toStrictEqual(['1234', '56789']);
  });

  it('is null for a body that says it is longer, read not at all', async () => {
    const { body, read } = chunked('1234');

    expect(
      await actionBody(posted(body, { 'content-length': '9' }), LIMIT),
    ).toBeNull();
    expect(read).toStrictEqual([]);
  });

  it('is empty for a request without one', async () => {
    const body = await actionBody(
      new Request('https://k8ordo.test/', { method: 'POST' }),
      LIMIT,
    );

    expect(await body?.text()).toBe('');
  });
});
