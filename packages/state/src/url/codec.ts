import { readText } from '@k8ordo/field';

import { refuseUnheld } from '../fields';
import type { UrlFields } from '../fields';
import { describeValue } from '../values';
import type { StateValues } from '../values';
import { writerOf } from './writer';

/** `URLSearchParams`, or the object shape frameworks hand to a page. */
export type UrlInput =
  | URLSearchParams
  | Readonly<Record<string, string | readonly string[] | undefined>>;

export type UrlCodec = {
  keys: readonly string[];
  defaults: Readonly<StateValues>;
  parse: (input: UrlInput) => StateValues;
  search: (values: Readonly<Partial<StateValues>>, caller: string) => string;
  salvage: (values: Readonly<StateValues>, caller: string) => StateValues;
};

const readAll = (input: UrlInput, key: string): readonly string[] => {
  if (input instanceof URLSearchParams) return input.getAll(key);
  const value = input[key];
  if (value === undefined) return [];
  return typeof value === 'string' ? [value] : value;
};

export const createUrlCodec = (api: string, fields: UrlFields): UrlCodec => {
  const entries = Object.entries(fields);
  for (const [key, declared] of entries) {
    refuseUnheld(api, 'url', key, declared);
  }
  const keys = entries.map(([key]) => key);
  const defaults: StateValues = {};
  for (const [key, declared] of entries) {
    defaults[key] = readText(declared, undefined).value;
  }
  const writers = entries.map(
    ([key, declared]) => [key, declared, writerOf(declared)] as const,
  );

  const parse = (input: UrlInput): StateValues => {
    const values: StateValues = {};
    for (const [key, declared] of entries) {
      values[key] = readText(declared, readAll(input, key)).value;
    }
    return values;
  };

  const search = (
    values: Readonly<Partial<StateValues>>,
    caller: string,
  ): string => {
    const params = new URLSearchParams();
    for (const [key, declared, writeParam] of writers) {
      if (!(key in values)) continue;
      const spelled = writeParam(values[key]);
      if (spelled === null) {
        throw new TypeError(
          `${caller}: url field "${key}" holds ${describeValue(values[key])}, which field.${declared['~kind']}() cannot write to a URL`,
        );
      }
      for (const each of spelled) params.append(key, each);
    }
    return params.toString();
  };

  return {
    keys,
    defaults,
    parse,
    search,
    // 書いて読み直した値が正規形。型の付いた値をそのまま読むと、URL に
    // 載らない違い（-0 と 0、範囲の外の数）がエコーに残る
    salvage: (values, caller) =>
      parse(new URLSearchParams(search(values, caller))),
  };
};
