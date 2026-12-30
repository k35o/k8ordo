import { refuseOtherOrigins } from '../refuse-other-origins';
import type { Headers, Refusal } from '../refuse-other-origins';

export const parseResourceRequest = (
  headers: Headers,
  body: unknown,
): { uri: string } | Refusal => {
  const refusal = refuseOtherOrigins(headers);
  if (refusal !== null) {
    return refusal;
  }
  const uri =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>).uri
      : undefined;
  return typeof uri === 'string' && uri.startsWith('ui://')
    ? { uri }
    : { status: 400, message: 'uri must be a ui:// resource.' };
};
