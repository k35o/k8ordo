import { reportCaught } from './page-boundary';
import type { ClientErrorHandler } from './route-files';

type Info = {
  readonly componentStack?: string | undefined;
  readonly errorBoundary?: unknown;
};

type RootErrorOptions = {
  readonly onCaughtError: (error: unknown, info: Info) => void;
  readonly onUncaughtError: (error: unknown, info: Info) => void;
  readonly onRecoverableError: (error: unknown, info: Info) => void;
};

/**
 * What the root does with an error, by how React met it: reports it as React
 * does on its own, and tells the application's `src/on-error.client.ts`,
 * once however many boundaries pass it on. What that throws is logged and
 * goes no further: being told of a failure is not allowed to be another one.
 */
export const rootErrorOptions = (
  handler: ClientErrorHandler | null,
): RootErrorOptions => {
  // 境界が受けて投げ直した同じエラーは、React が境界ごとに知らせてくる
  const told = new WeakSet<object>();
  const tell = (error: unknown, info: Info, recovered: boolean): void => {
    if (handler === null) return;
    if (typeof error === 'object' && error !== null) {
      if (told.has(error)) return;
      told.add(error);
    }
    try {
      handler(error, { componentStack: info.componentStack, recovered });
    } catch (failure) {
      console.error('k8ordo: src/on-error.client.ts threw', failure);
    }
  };
  return {
    onCaughtError: (error, info) => {
      if (reportCaught(error, info)) tell(error, info, false);
    },
    onUncaughtError: (error, info) => {
      tell(error, info, false);
      reportError(error);
    },
    onRecoverableError: (error, info) => {
      tell(error, info, true);
      reportError(error);
    },
  };
};
