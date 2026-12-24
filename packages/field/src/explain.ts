import type { FieldData } from './kinds';
import { boundsOf } from './read';
import type { Issue } from './read';

const boundOf = (field: FieldData, key: 'min' | 'max'): string => {
  if (field['~kind'] === 'number' || field['~kind'] === 'integer') {
    return String(boundsOf(field)[key]);
  }
  return key in field
    ? String((field as Partial<Record<'min' | 'max', string | number>>)[key])
    : '';
};

const NOUNS = {
  string: 'text',
  email: 'an email address',
  url: 'a URL',
  tel: 'text',
  password: 'text',
  boolean: 'true or false',
  list: 'a list',
  object: 'an object',
  record: 'an object',
  union: 'an object',
  unknown: 'a value',
  file: 'a file',
  number: 'a number',
  integer: 'a number',
  date: 'a date (YYYY-MM-DD)',
  time: 'a time (HH:MM)',
  datetime: 'a date and time (YYYY-MM-DDTHH:MM)',
} as const satisfies Record<
  Exclude<
    FieldData['~kind'],
    'enum' | 'either' | 'nullable' | 'optional' | 'present'
  >,
  string
>;

const nounOf = (field: Issue['field']): string => {
  switch (field['~kind']) {
    case 'enum':
      return `one of ${field.values.map((value) => JSON.stringify(value)).join(', ')}`;
    case 'either':
      return field.branches.map(nounOf).join(' or ');
    default:
      return NOUNS[field['~kind']];
  }
};

/**
 * What a refusal means, in English for the developer reading a log, without
 * the value that was refused — an environment variable may be a secret.
 */
export const explain = ({ field, flag }: Issue): string => {
  const kind = field['~kind'];
  switch (flag) {
    case 'valueMissing':
      return 'is missing';
    case 'typeMismatch':
    case 'badInput':
      return `is not ${nounOf(field)}`;
    case 'patternMismatch':
      return `does not match the pattern ${'pattern' in field ? String(field.pattern) : ''}`;
    case 'tooLong':
      return `is longer than ${'maxLength' in field ? String(field.maxLength) : ''} characters`;
    case 'tooShort':
      return `is shorter than ${'minLength' in field ? String(field.minLength) : ''} characters`;
    case 'rangeUnderflow':
      return `is below ${boundOf(field, 'min')}`;
    case 'rangeOverflow':
      return `is above ${boundOf(field, 'max')}`;
    case 'stepMismatch':
      return kind === 'integer'
        ? 'is not a whole number'
        : `is not a multiple of ${'step' in field ? String(field.step) : ''}`;
    case 'tooFew':
      return `has fewer than ${'min' in field ? String(field.min) : ''} items`;
    case 'tooMany':
      return `has more than ${'max' in field ? String(field.max) : ''} items`;
  }
};
