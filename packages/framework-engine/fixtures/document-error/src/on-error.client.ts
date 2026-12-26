import type { ClientErrorHandler } from '../../../src/runtime/route-files';

const onError: ClientErrorHandler = (error, { recovered }) => {
  const told = (globalThis as { told?: unknown[] }).told ?? [];
  told.push([error instanceof Error ? error.message : error, recovered]);
  Object.assign(globalThis, { told });
};

export default onError;
