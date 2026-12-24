import { currentLocale, localeSetSlot } from '@k8ordo/contracts';
import { field } from '@k8ordo/field';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { parseCatchAllParams, parseParams } from './params';

afterEach(() => {
  localeSetSlot.set(undefined);
});

const numericId = field.object({ id: field.integer({ min: 0 }) });
const knownLocale = field.object({ locale: field.enum(['ja', 'en']) });

const localeSet = {
  default: 'ja',
  is: (value: unknown): boolean => value === 'ja' || value === 'en',
};

const later = async (): Promise<string | null> => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 1);
  });
  return currentLocale();
};

describe('parseParams', () => {
  it('replaces the strings a declaration names with what it read', () => {
    expect(
      parseParams([numericId], { id: '42', locale: 'ja' })?.params,
    ).toStrictEqual({ id: 42, locale: 'ja' });
  });

  it('reads the stack outer-first, each keeping what it does not declare', () => {
    expect(
      parseParams([knownLocale, numericId], { locale: 'en', id: '7' })?.params,
    ).toStrictEqual({ locale: 'en', id: 7 });
  });

  it('gives a param two declarations name the value of the later one', () => {
    const idAsText = field.object({ id: field.string({ pattern: '\\d+' }) });
    expect(
      parseParams([numericId, idAsText], { id: '7' })?.params,
    ).toStrictEqual({ id: '7' });
  });

  it('reads a rest param’s segments as a list', () => {
    const path = field.object({
      path: field.list(field.enum(['guide', 'intro'])),
    });
    expect(
      parseParams([path], { path: ['guide', 'intro'] })?.params,
    ).toStrictEqual({ path: ['guide', 'intro'] });
  });

  it('answers null the moment a declaration refuses', () => {
    expect(
      parseParams([knownLocale, numericId], { locale: 'fr', id: '7' }),
    ).toBeNull();
    expect(parseParams([numericId], { id: 'shoes' })).toBeNull();
    expect(parseParams([numericId], { id: '-1' })).toBeNull();
  });

  it('leaves params untouched when there is no declaration', () => {
    expect(parseParams([], { id: '42' })?.params).toStrictEqual({ id: '42' });
  });

  it('refuses an export that is not field.object, naming params', () => {
    expect(() =>
      parseParams([{ '~standard': { validate: () => ({ value: {} }) } }], {}),
    ).toThrow(
      /^params: a route file exports an object as params, which takes field\.object/u,
    );
    expect(() => parseParams([field.string()], {})).toThrow(/^params: /u);
    expect(() => parseParams([undefined], {})).toThrow(
      /exports a undefined as params/u,
    );
  });

  it('refuses a param declared as a form control or with words of its own, naming it', () => {
    expect(() =>
      parseParams([field.object({ id: field.password() })], { id: 'x' }),
    ).toThrow(
      /^params: param "id" is a password, which only a form's control is$/u,
    );
    expect(() =>
      parseParams([field.object({ path: field.list(field.file()) })], {
        path: ['a'],
      }),
    ).toThrow(
      /^params: param "path" is a file, which only a form's control is$/u,
    );
    expect(() =>
      parseParams(
        [
          field.object({
            id: field.integer({ messages: { badInput: 'A number' } }),
          }),
        ],
        { id: '1' },
      ),
    ).toThrow(
      /^params: param "id" has messages — a refused param is a 404, which shows no words of its own$/u,
    );
    expect(() =>
      parseParams([field.object({ id: field.nullable(field.integer()) })], {
        id: '1',
      }),
    ).toThrow(/^params: param "id" is nullable, and a param is never null$/u);
    expect(() =>
      parseParams([field.object({ id: field.optional(field.integer()) })], {
        id: '1',
      }),
    ).toThrow(/^params: param "id" is optional, and a param is always there$/u);
    expect(() =>
      parseParams([field.object({ id: field.present(field.string()) })], {
        id: '1',
      }),
    ).toThrow(/^params: param "id" is present, and a param is always there$/u);
    expect(() =>
      parseParams([field.object({ id: field.record(field.integer()) })], {
        id: '1',
      }),
    ).toThrow(/^params: param "id" is a record, and a param is one string$/u);
    expect(() =>
      parseParams(
        [
          field.object({
            id: field.union('kind', { a: field.object({}) }),
          }),
        ],
        { id: '1' },
      ),
    ).toThrow(/^params: param "id" is a union, and a param is one string$/u);
    expect(() =>
      parseParams(
        [
          field.object({
            id: field.either([field.integer(), field.string()]),
          }),
        ],
        { id: '1' },
      ),
    ).toThrow(/^params: param "id" is an either, and a param is one string$/u);
    expect(() =>
      parseParams([field.object({ id: field.unknown() })], { id: '1' }),
    ).toThrow(/^params: param "id" is unknown, and a param is one string$/u);
  });

  it('keeps the locale a declaration accepted for the render of the stack that answered, and from the caller', async () => {
    localeSetSlot.set(localeSet);

    expect(
      parseParams([knownLocale, numericId], { locale: 'en', id: 'shoes' }),
    ).toBeNull();
    expect(currentLocale()).toBe('ja');

    const accepted = parseParams([knownLocale, numericId], {
      locale: 'en',
      id: '7',
    });
    expect(currentLocale()).toBe('ja');
    const rendered = accepted?.enter(later);
    expect(currentLocale()).toBe('ja');
    expect(await rendered).toBe('en');
  });

  it('takes no locale from a param no declaration read', async () => {
    localeSetSlot.set(localeSet);
    const accepted = parseParams([numericId], { locale: 'en', id: '7' });
    expect(await accepted?.enter(later)).toBe('ja');
  });
});

describe('parseCatchAllParams', () => {
  it('keeps the strings the pathname carried, whether the declarations accept or refuse', () => {
    expect(
      parseCatchAllParams([knownLocale, numericId], {
        locale: 'en',
        id: '7',
        '*': 'missing',
      }).params,
    ).toStrictEqual({ locale: 'en', id: '7', '*': 'missing' });
    expect(
      parseCatchAllParams([knownLocale], { locale: 'fr', '*': 'missing' })
        .params,
    ).toStrictEqual({ locale: 'fr', '*': 'missing' });
  });

  it('renders in the locale the declarations accepted when they all accept, and in none when one refuses', async () => {
    localeSetSlot.set(localeSet);
    const accepted = parseCatchAllParams([knownLocale], {
      locale: 'en',
      '*': 'missing',
    });
    const refused = parseCatchAllParams([knownLocale, numericId], {
      locale: 'en',
      id: 'shoes',
    });

    expect(currentLocale()).toBe('ja');
    expect(await accepted.enter(later)).toBe('en');
    expect(await refused.enter(later)).toBe('ja');
  });
});
