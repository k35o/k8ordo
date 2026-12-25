import { field, salvage } from '@k8ordo/field';
import type { FieldData } from '@k8ordo/field';

import { refuseUnheld } from '../fields';
import type { StoredFields } from '../fields';
import type { StateValues } from '../values';

export type StoredCodec = {
  keys: readonly string[];
  defaults: Readonly<StateValues>;
  parse: (stored: unknown) => StateValues;
  salvage: (values: Readonly<StateValues>) => StateValues;
};

export const createStoredCodec = (
  api: string,
  place: 'entry' | 'local' | 'session' | 'cookie',
  fields: StoredFields,
): StoredCodec => {
  for (const [key, declared] of Object.entries(fields)) {
    refuseUnheld(api, place, key, declared);
  }
  const object: FieldData = field.object(fields);
  const parse = (stored: unknown): StateValues =>
    salvage(object, stored) as StateValues;
  return {
    keys: Object.keys(fields),
    defaults: parse(undefined),
    parse,
    salvage: parse,
  };
};
