import { waitUntil } from '../../../../../src/runtime/server';

export const GET = (): Response => {
  waitUntil(Promise.reject(new Error('the save failed')));
  return new Response('answered');
};
