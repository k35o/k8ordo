import {
  createFromFetch,
  createFromReadableStream,
  createTemporaryReferenceSet,
  encodeReply,
  setServerCallback,
} from '@vitejs/plugin-rsc/browser';

import { answerAction, setPayloadReader } from './app-router';
import { isPayload } from './is-payload';
import { ACTION_ID_HEADER } from './payload';
import type { Payload } from './payload';
import { navigationsApplied } from './recover';

/**
 * Hands app-router the browser's Flight client: how a fetched payload is
 * read, and where a Server Action is sent. Called by the browser entry
 * before anything renders.
 */
export const connectAppRouter = (): void => {
  setPayloadReader((stream) => createFromReadableStream<Payload>(stream));
  setServerCallback(async (id: string, args: unknown[]) => {
    const sent = navigationsApplied();
    const url = location.href;
    const temporaryReferences = createTemporaryReferenceSet();
    const response = await fetch(url, {
      method: 'POST',
      headers: { [ACTION_ID_HEADER]: id },
      body: await encodeReply(args, { temporaryReferences }),
    });
    // ペイロードとして読ませると、何が断ったのか分からない
    // 「Connection closed.」になる
    if (!isPayload(response)) {
      throw new Error(
        `framework: a Server Action was answered ${String(response.status)}, with no payload`,
      );
    }
    const payload = await createFromFetch<Payload>(Promise.resolve(response), {
      temporaryReferences,
    });
    return answerAction(payload, sent, url);
  });
};
