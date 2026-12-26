import { visitorOf } from '../../lib/catalog';

export const GET = async (): Promise<Response> =>
  new Response(await visitorOf());
