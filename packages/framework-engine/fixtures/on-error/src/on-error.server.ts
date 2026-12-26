import type { ServerErrorHandler } from '../../../src/runtime/route-files';

type Told = { readonly message: string; readonly pathname: string };

const { told, refuses } = globalThis as unknown as {
  told: Told[];
  refuses: { now: boolean };
};

const onError: ServerErrorHandler = (error, { request }) => {
  told.push({
    message: error instanceof Error ? error.message : String(error),
    pathname: new URL(request.url).pathname,
  });
  return refuses.now ? Promise.reject(new Error('the reporter is down')) : null;
};

export default onError;
