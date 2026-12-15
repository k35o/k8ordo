import type { Match } from '@k8ordo/router';

import { endedBy } from './ended';
import type { SaidNotFound } from './ended';
import { inPhase } from './request-scope';

type AnyGuard = (context: {
  readonly request: Request;
  readonly params: Match['params'];
}) => unknown;

/**
 * Runs the guards along a pattern, outer first, one at a time: an outer guard
 * that ends the request leaves the inner ones unrun, which is what lets an
 * inner guard assume what an outer one checked.
 */
export const runGuards = async (
  guards: readonly AnyGuard[],
  context: Parameters<AnyGuard>[0],
): Promise<Response | SaidNotFound | null> => {
  for (const guard of guards) {
    // 外の guard が通してから内の guard を走らせる。並べて走らせると、外が
    // 断ったリクエストでも内の guard の副作用が起きる
    let answer: unknown;
    try {
      answer = await inPhase('guard', () => guard(context));
    } catch (error) {
      return endedBy(error);
    }
    if (answer === undefined) continue;
    if (!(answer instanceof Response)) {
      throw new TypeError(
        'guard.ts: a guard ends the request with redirect() or notFound(), or by returning a Response, and returns nothing to let it through',
      );
    }
    return answer;
  }
  return null;
};
