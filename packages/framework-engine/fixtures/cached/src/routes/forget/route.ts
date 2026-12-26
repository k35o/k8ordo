import { productOf } from '../../lib/catalog';

export const POST = (): Response => {
  productOf.forget(1);
  return new Response(null, { status: 204 });
};
