import { currentLocale } from '@k8ordo/contracts';

import { cached, cookies } from '../../../../src/runtime/server';

let loads = 0;

export const productOf = cached(
  async (id: number) => {
    loads += 1;
    await Promise.resolve();
    return `product ${String(id)}, load ${String(loads)}`;
  },
  { maxAge: 60 },
);

export const visitorOf = cached(() => cookies().get('visitor') ?? 'nobody', {
  maxAge: 60,
});

export const greetingOf = cached(() => `hello in ${String(currentLocale())}`, {
  maxAge: 60,
});
