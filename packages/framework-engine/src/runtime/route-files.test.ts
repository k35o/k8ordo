import { field } from '@k8ordo/field';
import type { Field, ObjectData } from '@k8ordo/field';
import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { ParamsDeclarationFor, ParsedParams } from './route-files';

type LocaleLayout = Field<
  { locale: 'en' | 'ja' | undefined; year: number | undefined },
  ObjectData
>;
type ArchivePage = Field<{ year: `${number}-${number}-${number}` }, ObjectData>;

type Archive = ParsedParams<
  '/:locale/:year/:slug',
  [LocaleLayout, ArchivePage]
>;

describe('ParsedParams', () => {
  it('types a param two declarations name by the later one, which runs last', () => {
    expectTypeOf<
      Archive['year']
    >().toEqualTypeOf<`${number}-${number}-${number}`>();
  });

  it('types a declared param as present, since a pattern’s param is never empty', () => {
    expectTypeOf<Archive['locale']>().toEqualTypeOf<'en' | 'ja'>();
  });

  it('keeps the type of a param only an outer declaration names', () => {
    expectTypeOf<Archive['locale']>().toEqualTypeOf<'en' | 'ja'>();
  });

  it('leaves a param no declaration names a string', () => {
    expectTypeOf<Archive['slug']>().toEqualTypeOf<string>();
    expectTypeOf<keyof Archive>().toEqualTypeOf<'locale' | 'year' | 'slug'>();
  });
});

describe('ParamsDeclarationFor', () => {
  it('takes what a segment spells, and refuses a form control or words of its own', () => {
    const id: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.integer({ min: 1 }),
    });
    const path: ParamsDeclarationFor<'/files/:path+'> = field.object({
      path: field.list(field.string()),
    });
    // @ts-expect-error a param is a segment, never a password
    const secret: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.password(),
    });
    // @ts-expect-error a refused param is a 404, which shows no words
    const worded: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.integer({ messages: { badInput: 'A number' } }),
    });
    // @ts-expect-error a param is never null
    const nullable: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.nullable(field.integer()),
    });
    // @ts-expect-error a param is always there
    const optional: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.optional(field.integer()),
    });
    // @ts-expect-error a param is always there
    const present: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.present(field.string()),
    });
    // @ts-expect-error a param is one string, whichever it would be read as
    const either: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.either([field.integer(), field.string()]),
    });
    // @ts-expect-error a param is one string
    const record: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.record(field.integer()),
    });
    // @ts-expect-error a param is one string, which field.string() reads
    const unknown: ParamsDeclarationFor<'/posts/:id'> = field.object({
      id: field.unknown(),
    });
    expect([
      id,
      path,
      secret,
      worded,
      nullable,
      optional,
      present,
      either,
      record,
      unknown,
    ]).toHaveLength(10);
  });
});
