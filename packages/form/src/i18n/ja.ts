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

export const ja: Messages = {
  valueMissing: (field) => {
    switch (field['~kind']) {
      case 'boolean':
        return 'チェックを入れてください';
      case 'file':
        return 'ファイルを選んでください';
      case 'enum':
        return '選んでください';
      default:
        return '入力してください';
    }
  },
  typeMismatch: (field) => {
    switch (field['~kind']) {
      case 'email':
        return 'メールアドレスを入力してください';
      case 'url':
        return 'URLを入力してください';
      case 'enum':
        return '選択肢から選んでください';
      default:
        return '正しい値を入力してください';
    }
  },
  badInput: (field) => {
    switch (field['~kind']) {
      case 'date':
        return '日付を入力してください';
      case 'time':
        return '時刻を入力してください';
      case 'datetime':
        return '日時を入力してください';
      default:
        return '数値を入力してください';
    }
  },
  patternMismatch: () => '指定された形式で入力してください',
  tooShort: (field) =>
    `${'minLength' in field ? String(field.minLength) : ''}文字以上で入力してください`,
  tooLong: (field) =>
    `${'maxLength' in field ? String(field.maxLength) : ''}文字以内で入力してください`,
  rangeUnderflow: (field) =>
    isTime(field)
      ? `${bound(field, 'min')}以降を選んでください`
      : `${bound(field, 'min')}以上の値を入力してください`,
  rangeOverflow: (field) =>
    isTime(field)
      ? `${bound(field, 'max')}以前を選んでください`
      : `${bound(field, 'max')}以下の値を入力してください`,
  stepMismatch: (field) =>
    field['~kind'] === 'integer'
      ? '整数を入力してください'
      : `${'step' in field ? String(field.step) : ''}の倍数を入力してください`,
  tooFew: (field) =>
    isGroup(field)
      ? `${bound(field, 'min')}個以上選んでください`
      : `${bound(field, 'min')}件以上入力してください`,
  tooMany: (field) =>
    isGroup(field)
      ? `${bound(field, 'max')}個以内で選んでください`
      : `${bound(field, 'max')}件以内にしてください`,
};
