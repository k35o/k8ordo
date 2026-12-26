import { localeSetSlot } from '@k8ordo/contracts';

localeSetSlot.set({
  default: 'ja',
  is: (value) => value === 'ja' || value === 'en',
});
