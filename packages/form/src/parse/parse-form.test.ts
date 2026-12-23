import { field } from '@k8ordo/field';
import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { defineForm } from '../rules/define-form';
import { requiredWhen, sameAs } from '../rules/rules';
import { parseForm } from './parse-form';

const form = (entries: ReadonlyArray<[string, string | File]>): FormData => {
  const formData = new FormData();
  for (const [name, value] of entries) formData.append(name, value);
  return formData;
};

const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 10 }),
    attendees: field.integer({ min: 1 }),
    track: field.enum(['web', 'infra']),
    agree: field.boolean({ required: true }),
    day: field.date(),
  },
});

describe('an integer without a bound of its own', () => {
  it('is refused past the integers a number holds, with the end it stops at', () => {
    const order = defineForm({ fields: { id: field.integer() } });
    const errorOf = (id: string) =>
      parseForm(order, form([['id', id]])).state.errors?.id;

    expect(errorOf('9007199254740991')).toBeUndefined();
    expect(errorOf('9007199254740993')).toBe(
      '9007199254740991以下の値を入力してください',
    );
    expect(errorOf('-1e300')).toBe(
      '-9007199254740991以上の値を入力してください',
    );
  });
});

describe('parseForm', () => {
  it('reads a submission into the values the fields declare', () => {
    const result = parseForm(
      talkForm,
      form([
        ['title', 'Hello'],
        ['attendees', '12'],
        ['track', 'web'],
        ['agree', 'true'],
        ['day', '2026-12-03'],
      ]),
    );
    expect(result.success).toBe(true);
    expect(result.data).toStrictEqual({
      title: 'Hello',
      attendees: 12,
      track: 'web',
      agree: true,
      day: '2026-12-03',
    });
    expectTypeOf(result.data).toEqualTypeOf<
      | {
          title: string;
          attendees: number | undefined;
          track: 'web' | 'infra' | undefined;
          agree: boolean;
          day: string | undefined;
        }
      | undefined
    >();
  });

  it('reads an empty number, an unselected choice and an empty date as nothing entered, never as 0', () => {
    const result = parseForm(
      talkForm,
      form([
        ['title', 'Hello'],
        ['attendees', ''],
        ['agree', 'true'],
        ['day', ''],
      ]),
    );
    expect(result.data).toStrictEqual({
      title: 'Hello',
      attendees: undefined,
      track: undefined,
      agree: true,
      day: undefined,
    });
  });

  it('refuses each field under its name, in the words prepareForm showed', () => {
    const result = parseForm(
      talkForm,
      form([
        ['title', 'A title too long'],
        ['attendees', '0'],
        ['track', 'mobile'],
        ['day', '2026-02-30'],
      ]),
    );
    expect(result.success).toBe(false);
    expect(result.state.errors).toStrictEqual({
      title: '10文字以内で入力してください',
      attendees: '1以上の値を入力してください',
      track: '選択肢から選んでください',
      agree: 'チェックを入れてください',
      day: '日付を入力してください',
    });
  });

  it('puts a field’s own words ahead of the built-in ones', () => {
    const contact = defineForm({
      fields: {
        message: field.string({
          required: true,
          messages: {
            valueMissing: () => 'お問い合わせの内容を入力してください',
          },
        }),
      },
    });
    expect(
      parseForm(contact, form([['message', '']])).state.errors,
    ).toStrictEqual({ message: 'お問い合わせの内容を入力してください' });
  });

  it('lets a broken rule win over the field’s own refusal, as the browser does', () => {
    const signup = defineForm({
      fields: {
        password: field.password({ required: true, minLength: 8 }),
        confirm: field.password({ required: true, minLength: 8 }),
        plan: field.enum(['free', 'team']),
        team: field.string(),
      },
      rules: [
        sameAs('confirm', 'password', 'Passwords differ.'),
        requiredWhen('team', 'plan', 'team', 'Name the team.'),
      ],
    });
    const result = parseForm(
      signup,
      form([
        ['password', 'long enough'],
        ['confirm', 'short'],
        ['plan', 'team'],
        ['team', ''],
      ]),
    );
    expect(result.state.errors).toStrictEqual({
      confirm: 'Passwords differ.',
      team: 'Name the team.',
    });
  });

  it('raises a wiring error when an input never carried the name', () => {
    expect(() => parseForm(talkForm, form([['agree', 'true']]))).toThrow(
      /^parseForm: the submission has no entry for these fields: title, attendees, day\. Render each one, with the name from its props\.$/u,
    );
  });

  it('gives back the submitted values so a no-JS retry keeps the input, never a secret or a file', () => {
    const upload = defineForm({
      fields: {
        name: field.string({ required: true }),
        secret: field.password(),
        slides: field.file(),
      },
    });
    const result = parseForm(
      upload,
      form([
        ['name', ''],
        ['secret', 'hunter2'],
        ['slides', new File(['x'], 'deck.pdf')],
      ]),
    );
    expect(result.state.values).toStrictEqual({ name: '' });
  });

  it('reads an unfilled file input as nothing entered, and a chosen one as its File', () => {
    const upload = defineForm({
      fields: { slides: field.file({ required: true }) },
    });
    const empty = parseForm(upload, form([['slides', new File([], '')]]));
    expect(empty.state.errors).toStrictEqual({
      slides: 'ファイルを選んでください',
    });
    const deck = new File(['x'], 'deck.pdf');
    expect(parseForm(upload, form([['slides', deck]])).data).toStrictEqual({
      slides: deck,
    });
  });

  it('reads the numbers of an enum from the options that submit them', () => {
    const search = defineForm({
      fields: {
        perPage: field.enum([10, 20]),
        ratings: field.list(field.enum([1, 2])),
      },
    });
    const read = (perPage: string) =>
      parseForm(
        search,
        form([
          ['perPage', perPage],
          ['ratings', '1'],
          ['ratings', '2'],
        ]),
      );

    expect(read('20').data).toStrictEqual({ perPage: 20, ratings: [1, 2] });
    expect(read('30').state.errors).toStrictEqual({
      perPage: '選択肢から選んでください',
    });
  });

  it('reads a checkbox group through its shared name, and words its count under that name', () => {
    const picks = defineForm({
      fields: { tags: field.list(field.enum(['a', 'b', 'c']), { max: 2 }) },
    });
    expect(parseForm(picks, form([])).data).toStrictEqual({ tags: [] });
    expect(
      parseForm(
        picks,
        form([
          ['tags', 'a'],
          ['tags', 'c'],
        ]),
      ).data,
    ).toStrictEqual({ tags: ['a', 'c'] });
    const tooMany = parseForm(
      picks,
      form([
        ['tags', 'a'],
        ['tags', 'b'],
        ['tags', 'c'],
      ]),
    );
    expect(tooMany.state.errors).toStrictEqual({
      tags: '2個以内で選んでください',
    });
    expect(tooMany.state.values).toStrictEqual({ tags: ['a', 'b', 'c'] });
    expect(parseForm(picks, form([['tags', 'z']])).state.errors).toStrictEqual({
      tags: '選択肢から選んでください',
    });
  });

  it('reads nested fields by their dotted names', () => {
    const address = defineForm({
      fields: {
        address: field.object({ city: field.string({ required: true }) }),
      },
    });
    expect(
      parseForm(address, form([['address.city', 'Tokyo']])).data,
    ).toStrictEqual({ address: { city: 'Tokyo' } });
    expect(
      parseForm(address, form([['address.city', '']])).state.errors,
    ).toStrictEqual({ 'address.city': '入力してください' });
  });

  it('reads repeated rows by their index, an error under the row’s own name', () => {
    const order = defineForm({
      fields: {
        items: field.list(
          field.object({
            name: field.string({ required: true }),
            count: field.integer({ min: 1 }),
          }),
          { min: 1 },
        ),
        links: field.list(field.url()),
      },
    });
    const result = parseForm(
      order,
      form([
        ['items[0].name', 'Pen'],
        ['items[0].count', '2'],
        ['items[1].name', ''],
        ['items[1].count', '1'],
        ['links[0]', 'https://example.com'],
      ]),
    );
    expect(result.state.errors).toStrictEqual({
      'items[1].name': '入力してください',
    });
    expect(result.state.rows).toStrictEqual({ items: 2, links: 1 });
    expect(
      parseForm(
        order,
        form([
          ['items[0].name', 'Pen'],
          ['items[0].count', ''],
          ['links[0]', 'https://example.com'],
        ]),
      ).data,
    ).toStrictEqual({
      items: [{ name: 'Pen', count: undefined }],
      links: ['https://example.com'],
    });
  });

  it('words a row count the declaration refuses under the list’s name', () => {
    const order = defineForm({
      fields: {
        items: field.list(field.object({ name: field.string() }), { min: 1 }),
      },
    });
    expect(parseForm(order, form([])).state.errors).toStrictEqual({
      items: '1件以上入力してください',
    });
  });

  it('keeps the rows after a removed one at their own index', () => {
    const order = defineForm({
      fields: { items: field.list(field.object({ name: field.string() })) },
    });
    const result = parseForm(
      order,
      form([
        ['items[0].name', 'Pen'],
        ['items[2].name', 'Ink'],
      ]),
    );
    expect(result.state.rows).toStrictEqual({ items: 3 });
    expect(result.data?.items[2]).toStrictEqual({ name: 'Ink' });
  });

  it('caps reconstructed rows instead of allocating what a forged key claims', () => {
    const order = defineForm({
      fields: { items: field.list(field.string(), { max: 3 }) },
    });
    const result = parseForm(order, form([['items[99999999]', 'x']]));
    expect(result.state.rows).toStrictEqual({ items: 3 });
  });

  it('stamps each parse with its own token so identical results stay distinct', () => {
    const submission = (): FormData =>
      form([
        ['title', ''],
        ['attendees', ''],
        ['day', ''],
      ]);
    const first = parseForm(talkForm, submission());
    const second = parseForm(talkForm, submission());
    expect(first.state.token).not.toBe(second.state.token);
  });
});
