import type { FieldData } from '@k8ordo/field';

import type { Messages } from './messages';

const isTime = (field: FieldData): boolean =>
  field['~kind'] === 'date' ||
  field['~kind'] === 'time' ||
  field['~kind'] === 'datetime';

// 行の数とチェックボックスの組の数は、同じ tooFew と tooMany で拒む
const isGroup = (field: FieldData): boolean =>
  field['~kind'] === 'list' && field.item['~kind'] === 'enum';

// 上限や下限を書いていない integer は、正確に表せる整数の端で拒まれる
const bound = (field: FieldData, key: 'min' | 'max'): string => {
  const declared =
    key in field
      ? (field as Partial<Record<'min' | 'max', string | number>>)[key]
      : undefined;
  if (declared !== undefined) return String(declared);
  if (field['~kind'] !== 'integer') return '';
  return String(
    key === 'min' ? Number.MIN_SAFE_INTEGER : Number.MAX_SAFE_INTEGER,
  );
};

export const en: Messages = {
  valueMissing: (field) => {
    switch (field['~kind']) {
      case 'boolean':
        return 'Check this box.';
      case 'file':
        return 'Choose a file.';
      case 'enum':
        return 'Choose an option.';
      default:
        return 'Fill in this field.';
    }
  },
  typeMismatch: (field) => {
    switch (field['~kind']) {
      case 'email':
        return 'Enter an email address.';
      case 'url':
        return 'Enter a URL.';
      case 'enum':
        return 'Choose one of the options.';
      default:
        return 'Enter a valid value.';
    }
  },
  badInput: (field) => {
    switch (field['~kind']) {
      case 'date':
        return 'Enter a date.';
      case 'time':
        return 'Enter a time.';
      case 'datetime':
        return 'Enter a date and time.';
      default:
        return 'Enter a number.';
    }
  },
  patternMismatch: () => 'Match the requested format.',
  tooShort: (field) =>
    `Use at least ${'minLength' in field ? String(field.minLength) : ''} characters.`,
  tooLong: (field) =>
    `Use ${'maxLength' in field ? String(field.maxLength) : ''} characters or fewer.`,
  rangeUnderflow: (field) =>
    isTime(field)
      ? `Choose ${bound(field, 'min')} or later.`
      : `Enter ${bound(field, 'min')} or more.`,
  rangeOverflow: (field) =>
    isTime(field)
      ? `Choose ${bound(field, 'max')} or earlier.`
      : `Enter ${bound(field, 'max')} or less.`,
  stepMismatch: (field) =>
    field['~kind'] === 'integer'
      ? 'Enter a whole number.'
      : `Enter a multiple of ${'step' in field ? String(field.step) : ''}.`,
  tooFew: (field) =>
    `${isGroup(field) ? 'Choose' : 'Add'} at least ${bound(field, 'min')}.`,
  tooMany: (field) =>
    `${isGroup(field) ? 'Choose' : 'Add'} no more than ${bound(field, 'max')}.`,
};
