import { field as builders, readText } from '@k8ordo/field';
import type { ValuesOf } from '@k8ordo/field';

import { declaredOf } from '../declared';
import type { Control } from '../declared';
import { messageFor } from '../derive/messages';
import type { FormDefinition } from '../rules/define-form';
import { breachOf } from '../rules/rules';
import type { FormState } from '../types';
import { nameOf, setPath } from './paths';

export type ParseResult<Output> =
  | { success: true; data: Output; state: FormState }
  | { success: false; data?: undefined; state: FormState };

/**
 * The submitted names are the only source for row counts, and anyone can POST
 * anything: without a ceiling, one forged `items[99999999].name` key makes the
 * reconstruction allocate an array that long before anything reads it. Rows
 * with a `max` are capped there; this bounds the rest.
 */
const MAX_ROWS = 1000;

let parseSeq = 0;

const rowsOf = (
  formData: FormData,
  path: string,
  max: number | undefined,
): { count: number; submitted: Set<number> } => {
  let highest = -1;
  const submitted = new Set<number>();
  for (const key of formData.keys()) {
    if (!key.startsWith(`${path}[`)) continue;
    const index = Number(
      key.slice(path.length + 1, key.indexOf(']', path.length)),
    );
    if (!Number.isInteger(index)) continue;
    if (index > highest) highest = index;
    const prefix = `${path}[${String(index)}]`;
    if (key === prefix || key.startsWith(`${prefix}.`)) submitted.add(index);
  }
  return {
    count: Math.min(highest + 1, Math.min(max ?? MAX_ROWS, MAX_ROWS)),
    submitted,
  };
};

// 何も選ばないことを送らずに表す欄。チェックの無い checkbox と、どれも
// 選んでいない radio と checkbox の組は、名前ごと送られない。ほかの欄は空でも
// 名前を送るので、名前が無ければ HTML と宣言の食い違い
const mayBeAbsent = ({ field, group }: Control): boolean =>
  group || field['~kind'] === 'boolean' || field['~kind'] === 'enum';

const describeMissing = (missing: readonly string[]): string => {
  const shown = missing.slice(0, 5).join(', ');
  return missing.length > 5
    ? `${shown} … and ${String(missing.length - 5)} more`
    : shown;
};

/**
 * Reads a submission the way the form's fields declare it. Only the
 * structure is laid out here — an unchecked box arrives as no entry, a
 * repeated name as several, a row's names carry its index — and every
 * value is read and checked by the declaration, the same reading the
 * browser's constraint validation does. A refused field is reported under
 * its name with the words `prepareForm` showed for it; a broken rule wins
 * over the field's own refusal, as it does in the browser.
 */
export const parseForm = <Definition extends FormDefinition>(
  definition: Definition,
  formData: FormData,
): ParseResult<ValuesOf<Definition['fields']>> => {
  const api = 'parseForm';
  const { controls, rows: repeated } = declaredOf(api, definition.fields);
  const raw: Record<string, unknown> = {};
  const unechoed = new Set<string>();
  const groups = new Set<string>();
  const missing: string[] = [];
  const rows: Record<string, number> = {};

  const take = (
    into: Record<string, unknown>,
    key: string,
    name: string,
    control: Control,
  ): void => {
    const { field, group } = control;
    if (field['~kind'] === 'password' || field['~kind'] === 'file') {
      unechoed.add(name);
    }
    const entries = formData.getAll(name);
    if (group) {
      groups.add(name);
      setPath(into, key, entries);
      return;
    }
    if (entries.length === 0 && !mayBeAbsent(control)) missing.push(name);
    setPath(into, key, entries[0]);
  };

  for (const [name, control] of controls) take(raw, name, name, control);
  for (const [path, { list, item }] of repeated) {
    const { count, submitted } = rowsOf(formData, path, list.max);
    rows[path] = count;
    const list_: unknown[] = Array.from({ length: count });
    for (let index = 0; index < count; index += 1) {
      const prefix = `${path}[${String(index)}]`;
      // 消した行の穴は詰めない。詰めると、後ろの行のエラーが 1 行ずつずれる
      if (!submitted.has(index)) continue;
      const one = item.get('');
      if (one !== undefined) {
        const row: Record<string, unknown> = {};
        take(row, 'value', prefix, one);
        list_[index] = row.value;
        continue;
      }
      const row: Record<string, unknown> = {};
      for (const [key, control] of item) {
        take(row, key, `${prefix}.${key}`, control);
      }
      list_[index] = row;
    }
    setPath(raw, path, list_);
  }

  if (missing.length > 0) {
    throw new Error(
      `${api}: the submission has no entry for these fields: ${describeMissing(missing)}. Render each one, with the name from its props.`,
    );
  }

  const strings = (name: string): string[] =>
    formData.getAll(name).filter((value) => typeof value === 'string');

  const breaches: Record<string, string> = {};
  for (const rule of definition.rules) {
    if (Object.hasOwn(breaches, rule.field)) continue;
    const message = breachOf(rule, strings);
    if (message !== undefined) breaches[rule.field] = message;
  }

  const values: Record<string, string | string[]> = {};
  for (const name of groups) values[name] = strings(name);
  for (const [name, value] of formData.entries()) {
    if (typeof value !== 'string' || unechoed.has(name) || groups.has(name)) {
      continue;
    }
    const existing = values[name];
    if (existing === undefined) values[name] = value;
    else if (typeof existing === 'string') values[name] = [existing, value];
    else existing.push(value);
  }

  parseSeq += 1;
  const token = `${String(Date.now())}.${String(parseSeq)}`;

  const reading = readText(builders.object(definition.fields), raw);
  if (reading.issues.length === 0 && Object.keys(breaches).length === 0) {
    return {
      success: true,
      data: reading.value as ValuesOf<Definition['fields']>,
      state: { values, rows, token },
    };
  }

  const errors: Record<string, string> = { ...breaches };
  for (const issue of reading.issues) {
    const name = nameOf(issue.path);
    const group = name.replace(/\[\d+\]$/u, '');
    errors[groups.has(group) ? group : name] ??= messageFor(
      api,
      issue.field,
      issue.flag,
    );
  }
  return { success: false, state: { errors, values, rows, token } };
};
