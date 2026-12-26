import { field } from '@k8ordo/field';

import { greetingOf } from '../../lib/catalog';

export const params = field.object({ locale: field.enum(['ja', 'en']) });

export const GET = async (): Promise<Response> =>
  new Response(await greetingOf());
