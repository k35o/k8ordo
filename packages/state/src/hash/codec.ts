import { readText } from '@k8ordo/field';

import { refuseUnheld } from '../fields';
import type { HashField } from '../fields';
import { writerOf } from '../url/writer';
import { describeValue } from '../values';

export type HashCodec = {
  fallback: unknown;
  /** Reads `location.hash`: `''`, or the fragment with its `#`. */
  parse: (hash: string) => unknown;
  /** The fragment a value is written as, without `#`; `''` at the default. */
  fragment: (value: unknown, caller: string) => string;
  /** The value as it will come back: written to a fragment and read again. */
  salvage: (value: unknown, caller: string) => unknown;
};

const decodeOrKeep = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/**
 * The fragment is one string, so the hash slot is one field rather than an
 * object of them. A fragment the field rejects is not this state's — an
 * anchor, most likely — and reads as the default.
 */
export const createHashCodec = (
  api: string,
  declared: HashField,
): HashCodec => {
  refuseUnheld(api, 'hash', 'hash', declared);
  const fallback = readText(declared, undefined).value;
  const write = writerOf(declared);

  const parse = (hash: string): unknown =>
    hash.length <= 1
      ? fallback
      : readText(declared, decodeOrKeep(hash.slice(1))).value;

  const fragment = (value: unknown, caller: string): string => {
    const spelled = write(value);
    if (spelled === null) {
      throw new TypeError(
        `${caller}: hash holds ${describeValue(value)}, which field.${declared['~kind']}() cannot write to a fragment`,
      );
    }
    const [one] = spelled;
    return one === undefined ? '' : encodeURIComponent(one);
  };

  return {
    fallback,
    parse,
    fragment,
    salvage: (value, caller) => parse(`#${fragment(value, caller)}`),
  };
};
