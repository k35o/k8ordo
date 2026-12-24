import { field } from '@k8ordo/field';
import { describe, expect, it } from 'vite-plus/test';

import { readEnv } from './env-schema';

const VITE = ['VITE_'];

describe('readEnv', () => {
  it('reads the variables the server declaration names, as their kinds', () => {
    const server = field.object({
      DATABASE_URL: field.url({ required: true }),
      POOL_SIZE: field.integer({ min: 1, default: 10 }),
      VERBOSE: field.boolean(),
    });
    expect(
      readEnv(
        'server',
        server,
        { DATABASE_URL: 'postgres://db', VERBOSE: 'true', UNDECLARED: 'x' },
        VITE,
      ),
    ).toStrictEqual({
      values: { DATABASE_URL: 'postgres://db', POOL_SIZE: 10, VERBOSE: true },
    });
  });

  it('reads the public variables the client declaration names', () => {
    const client = field.object({ VITE_PAGE_SIZE: field.integer() });
    expect(
      readEnv(
        'client',
        client,
        { DATABASE_URL: 'postgres://db', VITE_PAGE_SIZE: '20' },
        VITE,
      ),
    ).toStrictEqual({ values: { VITE_PAGE_SIZE: 20 } });
  });

  it('reads only the variables the declaration names, never the whole environment', () => {
    const listing = new Proxy(
      { DATABASE_URL: 'postgres://db' },
      {
        ownKeys: () => {
          throw new Error('the environment was listed');
        },
      },
    );
    const server = field.object({ DATABASE_URL: field.string() });
    expect(readEnv('server', server, listing, VITE)).toStrictEqual({
      values: { DATABASE_URL: 'postgres://db' },
    });
  });

  it('names every variable it refused, and why, without its value', () => {
    const server = field.object({
      DATABASE_URL: field.url({ required: true }),
      SECRET: field.string({ minLength: 32 }),
      PORT: field.integer({ max: 65_535 }),
    });
    expect(
      readEnv('server', server, { SECRET: 's3cr3t-token', PORT: '8o' }, VITE),
    ).toStrictEqual({
      problem: [
        'src/env.ts: the environment does not satisfy the server declaration:',
        '  DATABASE_URL: is missing',
        '  SECRET: is shorter than 32 characters',
        '  PORT: is not a number',
      ].join('\n'),
    });
  });

  it('refuses a public name in the server declaration, before reading anything', () => {
    const server = field.object({ VITE_API_KEY: field.string() });
    expect(
      readEnv('server', server, { VITE_API_KEY: 'key' }, VITE),
    ).toStrictEqual({
      problem: [
        'src/env.ts: the server declaration declares what it cannot read:',
        '  VITE_API_KEY: starts with envPrefix (VITE_), which makes it public — declare it in client and read it as import.meta.env.VITE_API_KEY',
      ].join('\n'),
    });
  });

  it('refuses a name in the client declaration the browser is not handed', () => {
    const client = field.object({
      API_URL: field.url({ default: 'https://api.example.com' }),
    });
    expect(readEnv('client', client, {}, ['VITE_', 'PUBLIC_'])).toStrictEqual({
      problem: [
        'src/env.ts: the client declaration declares what it cannot read:',
        '  API_URL: does not start with envPrefix (VITE_ or PUBLIC_), which a variable the browser reads is named with — rename it, or declare it in server',
      ].join('\n'),
    });
  });

  it('refuses a list, an object, a record, a union, an either, an unknown, a nullable, an optional or a present, which no variable holds', () => {
    const server = field.object({
      HOSTS: field.list(field.string()),
      DB: field.object({ URL: field.string() }),
      LABELS: field.record(field.string()),
      TARGET: field.union('kind', { a: field.object({}) }),
      PORT: field.either([field.integer(), field.string()]),
      ANY: field.unknown(),
      ID: field.nullable(field.string()),
      TAG: field.optional(field.string()),
      NOTE: field.present(field.string()),
    });
    expect(readEnv('server', server, {}, VITE)).toStrictEqual({
      problem: [
        'src/env.ts: the server declaration declares what it cannot read:',
        '  HOSTS: is a list, and a variable holds one string',
        '  DB: is an object, and a variable holds one string',
        '  LABELS: is a record, and a variable holds one string',
        '  TARGET: is a union, and a variable holds one string',
        '  PORT: is an either, and a variable holds one string',
        '  ANY: is unknown, and a variable holds one string',
        '  ID: is nullable, and a variable holds one string',
        '  TAG: is optional, and an unset variable already reads as an empty value',
        '  NOTE: is present, and an unset variable reads as an empty one — a variable that has to be set is required: true',
      ].join('\n'),
    });
  });

  it('refuses a form control or words of its own, which no variable shows', () => {
    const server = field.object({
      SECRET: field.password(),
      UPLOAD: field.file(),
      PORT: field.integer({ messages: { badInput: 'A port' } }),
    });
    expect(readEnv('server', server, {}, VITE)).toStrictEqual({
      problem: [
        'src/env.ts: the server declaration declares what it cannot read:',
        "  SECRET: is a password, which only a form's control is",
        "  UPLOAD: is a file, which only a form's control is",
        '  PORT: has messages — a refusal is worded for the log, in English',
      ].join('\n'),
    });
  });

  it('refuses an export that is not field.object', () => {
    expect(readEnv('client', { VITE_PAGE_SIZE: 20 }, {}, VITE)).toStrictEqual({
      problem:
        "src/env.ts: it exports client, which is not a declaration — it takes field.object({ … }) from '@k8ordo/field'",
    });
    expect(readEnv('server', field.string(), {}, VITE)).toStrictEqual({
      problem:
        "src/env.ts: it exports server, which is not a declaration — it takes field.object({ … }) from '@k8ordo/field'",
    });
  });
});
