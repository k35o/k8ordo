import { field, readText, write } from '@k8ordo/field';

import type { UrlField } from '../fields';

export const writerOf = (
  declared: UrlField,
): ((value: unknown) => readonly string[] | null) => {
  // url の list は既定値を持てない（refuseUnheld）ので、write が書かない []
  // がそのまま既定値になる
  if (declared['~kind'] === 'list') return (value) => write(declared, value);
  const fallback = readText(declared, undefined).value;
  // write は '' と false を何も書かないが、既定値がそれと違えば、書かないと
  // 既定値に読まれる。list の項目は空の値も綴られるので、1 項目の list で書く
  const one = field.list(declared);
  return (value) =>
    value === undefined || Object.is(value, fallback)
      ? []
      : write(one, [value]);
};
