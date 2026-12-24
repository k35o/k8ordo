import type {
  Field,
  FieldData,
  ListData,
  ObjectData,
  ScalarData,
  ValuesOf,
} from '@k8ordo/field';

// 型で拒むもの：password と file（フォームの入力欄の種類）、record、union、either、unknown、
// nullable、optional、present、required の印。
// url のほかでは messages の印も拒む。訪問者に文言を見せるのは、url の宣言を
// 欄にした GET フォームだけ
type Unrequired = { readonly required?: never };
type Unworded = { readonly messages?: never };

type UrlScalar = Field<unknown, ScalarData & Unrequired>;

/**
 * A value a URL param holds: one string, or a list of them. It may carry
 * `messages`, for a GET form whose fields are the url declaration.
 */
export type UrlField =
  | UrlScalar
  | Field<unknown, ListData & { readonly item: UrlScalar }>;

export type UrlFields = Readonly<Record<string, UrlField>>;

/** The one value a URL's fragment holds. */
export type HashField = Field<unknown, ScalarData & Unrequired & Unworded>;

/** A value a history entry, Web Storage or a cookie holds: anything JSON keeps. */
export type StoredField =
  | HashField
  | Field<unknown, ListData & { readonly item: StoredField } & Unworded>
  | Field<unknown, ObjectData & { readonly fields: StoredFields }>;

export type StoredFields = Readonly<Record<string, StoredField>>;

const isScalar = (declared: FieldData): boolean =>
  declared['~kind'] !== 'list' &&
  declared['~kind'] !== 'object' &&
  declared['~kind'] !== 'record' &&
  declared['~kind'] !== 'union' &&
  declared['~kind'] !== 'either' &&
  declared['~kind'] !== 'unknown' &&
  declared['~kind'] !== 'nullable' &&
  declared['~kind'] !== 'optional' &&
  declared['~kind'] !== 'present' &&
  declared['~kind'] !== 'file' &&
  declared['~kind'] !== 'password';

export const refuseUnheld = (
  api: string,
  place: 'url' | 'hash' | 'entry' | 'local' | 'session' | 'cookie',
  name: string,
  declared: FieldData,
): void => {
  const refuse = (problem: string): never => {
    throw new TypeError(`${api}: ${place} field "${name}" ${problem}`);
  };
  const kind = declared['~kind'];
  if (
    kind === 'file' ||
    kind === 'password' ||
    kind === 'record' ||
    kind === 'union'
  ) {
    refuse(`is a ${kind}, which a state never holds`);
  }
  if (kind === 'either') refuse('is an either, which a state never holds');
  if (
    kind === 'unknown' ||
    kind === 'nullable' ||
    kind === 'optional' ||
    kind === 'present'
  ) {
    refuse(`is ${kind}, which a state never holds`);
  }
  if ('required' in declared && declared.required === true) {
    refuse('is required — a state reads an absent value as its default');
  }
  if (
    place !== 'url' &&
    'messages' in declared &&
    declared.messages !== undefined
  ) {
    refuse(
      'has messages — a state shows a visitor no refusal; only a GET form whose fields are a url declaration does',
    );
  }
  if (place === 'url' || place === 'hash') {
    if (kind === 'list' && place === 'url') {
      if (!isScalar(declared.item)) {
        refuse(
          `is a list of ${declared.item['~kind']}, which a URL cannot spell`,
        );
      }
      if (declared.default !== undefined) {
        refuse(
          'is a list with a default — an absent param and an empty list are the same URL, so its default is always []',
        );
      }
    } else if (!isScalar(declared)) {
      refuse(
        `is a${kind === 'object' ? 'n' : ''} ${kind}, which a ${place === 'url' ? 'URL param' : 'fragment'} cannot spell`,
      );
    }
    return;
  }
  if (kind === 'list') {
    refuseUnheld(api, place, `${name}[]`, declared.item);
  } else if (kind === 'object') {
    for (const [key, child] of Object.entries(declared.fields)) {
      refuseUnheld(api, place, `${name}.${key}`, child);
    }
  }
};

/**
 * The values a definition's fields read as. For the wide definition type
 * (what a store takes) it has no keys: a method taking values is
 * contravariant, and a record of every name would refuse each concrete
 * definition.
 */
export type FieldValues<Fields> = StoredFields extends Fields
  ? // oxlint-disable-next-line typescript/no-generated-empty-object-type -- 広い型ではキーの無い値にする。object では具体的な定義の値を受けられない
    Record<never, never>
  : ValuesOf<Fields>;
