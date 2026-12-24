import { field } from '@k8ordo/field';
import { defineLocales } from '@k8ordo/i18n';
import { resetLocales } from '@k8ordo/i18n/testing';
import { afterEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { en } from '../i18n/en';
import { registerMessages } from '../i18n/index';
import { ja } from '../i18n/ja';
import { defineForm } from '../rules/define-form';
import { sameAs } from '../rules/rules';
import { resetMessages } from '../testing';
import { prepareForm } from './prepare-form';

afterEach(() => {
  resetLocales();
  resetMessages();
});

const utc = { timeZone: 'UTC' } as const;

describe('prepareForm', () => {
  it('derives the attributes HTML spells each kind with', () => {
    const { fields } = prepareForm(
      defineForm({
        fields: {
          title: field.string({
            required: true,
            minLength: 2,
            maxLength: 120,
            pattern: '[a-z ]+',
          }),
          email: field.email(),
          site: field.url(),
          phone: field.tel(),
          secret: field.password(),
          price: field.number({ min: 0, max: 99.5 }),
          count: field.integer({ min: 1 }),
          step: field.number({ step: 0.5 }),
          agree: field.boolean(),
          track: field.enum(['web', 'infra'], { required: true }),
          day: field.date({ min: '2026-01-01' }),
          at: field.time({ max: '18:00' }),
          starts: field.datetime(),
          slides: field.file({ accept: 'application/pdf' }),
        },
      }),
    );

    expect(fields.title.input).toStrictEqual({
      name: 'title',
      required: true,
      minLength: 2,
      maxLength: 120,
      pattern: '[a-z ]+',
    });
    expect(fields.email.input).toStrictEqual({ name: 'email', type: 'email' });
    expect(fields.site.input).toStrictEqual({ name: 'site', type: 'url' });
    expect(fields.phone.input).toStrictEqual({ name: 'phone', type: 'tel' });
    expect(fields.secret.input).toStrictEqual({
      name: 'secret',
      type: 'password',
    });
    expect(fields.price.input).toStrictEqual({
      name: 'price',
      type: 'number',
      min: 0,
      max: 99.5,
      step: 'any',
    });
    expect(fields.count.input).toStrictEqual({
      name: 'count',
      type: 'number',
      min: 1,
      step: 1,
    });
    expect(fields.step.input).toStrictEqual({
      name: 'step',
      type: 'number',
      step: 0.5,
    });
    expect(fields.agree.input).toStrictEqual({
      name: 'agree',
      type: 'checkbox',
      value: 'true',
    });
    expect(fields.track.input).toStrictEqual({ name: 'track', required: true });
    expect(fields.day.input).toStrictEqual({
      name: 'day',
      type: 'date',
      min: '2026-01-01',
    });
    expect(fields.at.input).toStrictEqual({
      name: 'at',
      type: 'time',
      max: '18:00',
    });
    expect(fields.starts.input).toStrictEqual({
      name: 'starts',
      type: 'datetime-local',
    });
    expect(fields.slides.input).toStrictEqual({
      name: 'slides',
      type: 'file',
      accept: 'application/pdf',
    });
  });

  it('marks a password secret, so it is never echoed back', () => {
    const { fields } = prepareForm(
      defineForm({
        fields: { secret: field.password(), note: field.string() },
      }),
    );
    expect(fields.secret.secret).toBe(true);
    expect(fields.note.secret).toBe(false);
  });

  it('words every refusal the browser can report for the field, in Japanese without a locale set', () => {
    const { fields } = prepareForm(
      defineForm({
        fields: {
          title: field.string({ required: true, maxLength: 5 }),
          count: field.integer({ required: true, min: 1, max: 9 }),
          email: field.email(),
          day: field.date({ min: '2026-01-01' }),
        },
      }),
    );

    expect(fields.title.messages).toStrictEqual({
      valueMissing: '入力してください',
      tooLong: '5文字以内で入力してください',
    });
    expect(fields.count.messages).toStrictEqual({
      valueMissing: '入力してください',
      badInput: '数値を入力してください',
      stepMismatch: '整数を入力してください',
      rangeUnderflow: '1以上の値を入力してください',
      rangeOverflow: '9以下の値を入力してください',
    });
    expect(fields.email.messages).toStrictEqual({
      typeMismatch: 'メールアドレスを入力してください',
    });
    expect(fields.day.messages).toStrictEqual({
      badInput: '日付を入力してください',
      rangeUnderflow: '2026-01-01以降を選んでください',
    });
  });

  it('puts a field’s own words ahead of the built-in ones, calling a function where it derives', () => {
    let calls = 0;
    const { fields } = prepareForm(
      defineForm({
        fields: {
          message: field.string({
            required: true,
            maxLength: 255,
            messages: {
              tooLong: '255文字を超えています',
              valueMissing: () => {
                calls += 1;
                return 'お問い合わせの内容を入力してください';
              },
            },
          }),
        },
      }),
    );
    expect(fields.message.messages).toStrictEqual({
      valueMissing: 'お問い合わせの内容を入力してください',
      tooLong: '255文字を超えています',
    });
    expect(calls).toBe(1);
  });

  it('words a refusal in the current locale of @k8ordo/i18n', () => {
    defineLocales({ locales: { en: utc } });
    const { fields } = prepareForm(
      defineForm({ fields: { title: field.string({ required: true }) } }),
    );
    expect(fields.title.messages).toStrictEqual({
      valueMissing: 'Fill in this field.',
    });
  });

  it('reads a registered dictionary ahead of the built-in one', () => {
    registerMessages('ja', { ...ja, valueMissing: () => '必須です' });
    const { fields } = prepareForm(
      defineForm({ fields: { title: field.string({ required: true }) } }),
    );
    expect(fields.title.messages).toStrictEqual({ valueMissing: '必須です' });
  });

  it('refuses a locale with no words, naming where to register them', () => {
    defineLocales({
      locales: { fr: { timeZone: 'Europe/Paris' } },
    });
    expect(() =>
      prepareForm(defineForm({ fields: { title: field.string() } })),
    ).not.toThrow();
    expect(() =>
      prepareForm(
        defineForm({ fields: { title: field.string({ required: true }) } }),
      ),
    ).toThrow(
      /^prepareForm: no words for "fr" — register them with registerMessages\("fr", …\) from '@k8ordo\/form\/i18n'$/u,
    );
  });

  it("takes only a locale of @k8ordo/i18n's registered set", () => {
    expectTypeOf(registerMessages).toBeCallableWith('fr', en);
    // @ts-expect-error -- de is not in the set the tests register
    expectTypeOf(registerMessages).toBeCallableWith('de', en);
  });

  it('refuses a dictionary under a tag that is not BCP 47', () => {
    expect(() => {
      // @ts-expect-error -- a tag that is not BCP 47 is no locale of a set either; at run time it is refused by name
      registerMessages('not a tag', en);
    }).toThrow(
      new TypeError(
        'registerMessages: "not a tag" is not a BCP 47 language tag',
      ),
    );
  });

  it('spells the values a form starts from as a submission echoes them', () => {
    const { initial } = prepareForm(
      defineForm({
        fields: {
          title: field.string(),
          count: field.integer({ default: 1 }),
          open: field.boolean(),
          closed: field.boolean(),
          topics: field.list(field.enum(['a', 'b'])),
          author: field.object({ email: field.email() }),
          items: field.list(field.object({ name: field.string() })),
          notes: field.string(),
        },
      }),
      {
        values: {
          title: 'Talk',
          count: 1,
          open: true,
          closed: false,
          topics: ['b'],
          author: { email: 'k8o@example.com' },
          items: [{ name: 'one' }, { name: 'two' }],
        },
      },
    );
    expect(initial).toStrictEqual({
      values: {
        title: 'Talk',
        count: '1',
        open: 'true',
        topics: ['b'],
        'author.email': 'k8o@example.com',
        'items[0].name': 'one',
        'items[1].name': 'two',
      },
      rows: { items: 2 },
    });
  });

  it('spells a value equal to the default, and leaves an empty value empty whatever the default', () => {
    const { initial } = prepareForm(
      defineForm({
        fields: {
          title: field.string({ default: 'Untitled' }),
          name: field.string({ default: 'k8o' }),
          count: field.integer({ default: 1 }),
          sort: field.enum(['new', 'old'], { default: 'new' }),
          done: field.boolean({ default: false }),
          topics: field.list(field.enum(['a', 'b']), { default: ['a'] }),
          picks: field.list(field.enum(['a', 'b']), { default: ['a'] }),
        },
      }),
      {
        values: {
          title: '',
          name: 'k8o',
          count: 1,
          sort: 'new',
          done: false,
          topics: ['a'],
          picks: [],
        },
      },
    );
    expect(initial).toStrictEqual({
      values: {
        name: 'k8o',
        count: '1',
        sort: 'new',
        topics: ['a'],
        picks: [],
      },
      rows: {},
    });
  });

  it('derives no values to start from when it is handed none', () => {
    expect(
      prepareForm(defineForm({ fields: { title: field.string() } })),
    ).not.toHaveProperty('initial');
  });

  it('refuses a value for a password, which a page never carries back', () => {
    expect(() =>
      prepareForm(defineForm({ fields: { secret: field.password() } }), {
        values: { secret: 'hunter2' },
      }),
    ).toThrow(
      /^prepareForm: values hold "secret", a password field, which a page never carries a value back into$/u,
    );
  });

  it('names a field and the value it cannot spell', () => {
    expect(() =>
      prepareForm(defineForm({ fields: { count: field.integer() } }), {
        // @ts-expect-error past the types, a string for an integer
        values: { count: 'many' },
      }),
    ).toThrow(
      /^prepareForm: values hold "many" for "count", which field.integer\(\) cannot spell$/u,
    );
  });

  it('names nested fields with their path', () => {
    const { fields } = prepareForm(
      defineForm({
        fields: {
          address: field.object({
            city: field.string({ required: true }),
            zip: field.object({ code: field.string() }),
          }),
        },
      }),
    );
    expect(Object.keys(fields)).toStrictEqual([
      'address.city',
      'address.zip.code',
    ]);
    expect(fields['address.city'].input.name).toBe('address.city');
  });

  it('derives a list of an enum as a checkbox group, its count as rules', () => {
    const { fields, rules } = prepareForm(
      defineForm({
        fields: {
          tags: field.list(field.enum(['a', 'b', 'c']), {
            min: 1,
            max: 2,
            messages: { tooMany: 'Two at most.' },
          }),
        },
      }),
    );
    expect(fields.tags.input).toStrictEqual({ name: 'tags' });
    expect(fields.tags.group).toStrictEqual({ minItems: 1, maxItems: 2 });
    expect(rules).toStrictEqual([
      {
        kind: 'minChecked',
        field: 'tags',
        min: 1,
        message: '1個以上選んでください',
      },
      { kind: 'maxChecked', field: 'tags', max: 2, message: 'Two at most.' },
    ]);
  });

  it('derives any other list as repeated rows, the index left for the row to fill', () => {
    const { arrays } = prepareForm(
      defineForm({
        fields: {
          speakers: field.list(
            field.object({ name: field.string({ required: true }) }),
            { min: 1, max: 3 },
          ),
          links: field.list(field.url()),
        },
      }),
    );
    expect(arrays.speakers.minItems).toBe(1);
    expect(arrays.speakers.maxItems).toBe(3);
    expect(arrays.speakers.item.name.input).toStrictEqual({
      name: 'speakers[{index}].name',
      required: true,
    });
    const [link] = Object.values(arrays.links.item);
    expect(link?.input).toStrictEqual({
      name: 'links[{index}]',
      type: 'url',
    });
  });

  it('hands the rules over with their messages already worded', () => {
    const { rules } = prepareForm(
      defineForm({
        fields: { password: field.password(), confirm: field.password() },
        rules: [sameAs('confirm', 'password', () => 'Passwords differ.')],
      }),
    );
    expect(rules).toStrictEqual([
      {
        kind: 'sameAs',
        field: 'confirm',
        other: 'password',
        message: 'Passwords differ.',
      },
    ]);
  });
});

describe('defineForm', () => {
  it('refuses a shape no control can submit, naming the field', () => {
    expect(() =>
      defineForm({
        fields: {
          rows: field.list(field.object({ tags: field.list(field.string()) })),
        },
      }),
    ).toThrow(
      /^defineForm: field "tags" is a list inside a repeated row, which no form can submit$/u,
    );
    expect(() =>
      defineForm({ fields: { grid: field.list(field.list(field.string())) } }),
    ).toThrow(/^defineForm: field "grid" is a list of lists/u);
    expect(() =>
      // @ts-expect-error no control submits null
      defineForm({ fields: { note: field.nullable(field.string()) } }),
    ).toThrow(
      /^defineForm: field "note" is nullable, and no form can submit null$/u,
    );
    expect(() =>
      // @ts-expect-error an empty control submits an empty value
      defineForm({ fields: { note: field.optional(field.string()) } }),
    ).toThrow(
      /^defineForm: field "note" is optional, and a form submits an empty control as an empty value$/u,
    );
    expect(() =>
      // @ts-expect-error a control that is left empty submits '' as well
      defineForm({ fields: { note: field.present(field.string()) } }),
    ).toThrow(
      /^defineForm: field "note" is present, and a form cannot tell an absent value from an empty one$/u,
    );
    expect(() =>
      defineForm({
        // @ts-expect-error nor does a repeated row
        fields: { notes: field.list(field.present(field.string())) },
      }),
    ).toThrow(
      /^defineForm: field "notes" is a list of present items, which no form can submit$/u,
    );
    expect(() =>
      defineForm({
        // @ts-expect-error nor does a repeated row
        fields: { ids: field.list(field.nullable(field.integer())) },
      }),
    ).toThrow(
      /^defineForm: field "ids" is a list of nullable items, which no form can submit$/u,
    );
    expect(() =>
      // @ts-expect-error no control submits a key of its own
      defineForm({ fields: { labels: field.record(field.string()) } }),
    ).toThrow(
      /^defineForm: field "labels" is a record, and a form has no control for its keys$/u,
    );
    expect(() =>
      defineForm({
        // @ts-expect-error nor does a repeated row
        fields: { rows: field.list(field.record(field.string())) },
      }),
    ).toThrow(
      /^defineForm: field "rows" is a list of records, which no form can submit$/u,
    );
    expect(() =>
      // @ts-expect-error a control is of some kind
      defineForm({ fields: { body: field.unknown() } }),
    ).toThrow(
      /^defineForm: field "body" is unknown, and a control submits a value of some kind$/u,
    );
    expect(() =>
      defineForm({
        // @ts-expect-error nor does a repeated row
        fields: { rows: field.list(field.unknown()) },
      }),
    ).toThrow(
      /^defineForm: field "rows" is a list of unknown items, which no form can submit$/u,
    );
    const id = field.either([field.integer(), field.string()]);
    expect(() =>
      // @ts-expect-error a control has one type
      defineForm({ fields: { id } }),
    ).toThrow(
      /^defineForm: field "id" is an either, and a field of a form is one kind$/u,
    );
    expect(() =>
      // @ts-expect-error nor does a repeated row
      defineForm({ fields: { ids: field.list(id) } }),
    ).toThrow(
      /^defineForm: field "ids" is a list of eithers, which no form can submit$/u,
    );
    const target = field.union('kind', {
      text: field.object({ quote: field.string() }),
    });
    expect(() =>
      // @ts-expect-error which controls there are is not known until it is submitted
      defineForm({ fields: { target } }),
    ).toThrow(
      /^defineForm: field "target" is a union, and a form has one set of controls$/u,
    );
    expect(() =>
      // @ts-expect-error nor does a repeated row
      defineForm({ fields: { rows: field.list(target) } }),
    ).toThrow(
      /^defineForm: field "rows" is a list of unions, which no form can submit$/u,
    );
    expect(() => defineForm({ fields: { 'a.b': field.string() } })).toThrow(
      /^defineForm: field "a\.b" has a name with \. \[ or \]/u,
    );
  });

  it('types the rules against the fields’ own paths', () => {
    defineForm({
      fields: { password: field.password(), confirm: field.password() },
      // @ts-expect-error there is no field named confrim
      rules: [sameAs('confrim', 'password', 'x')],
    });
    expect(defineForm).toBeInstanceOf(Function);
  });
});

describe('defineForm and a boolean', () => {
  it('refuses a boolean that defaults to true, which an unchecked box could never turn false', () => {
    expect(() =>
      // @ts-expect-error an unchecked box reads as the default, so a true one could never be false
      defineForm({ fields: { open: field.boolean({ default: true }) } }),
    ).toThrow(
      /^defineForm: field "open" is a boolean that defaults to true — an unchecked box submits nothing/u,
    );
  });
});
