import { field } from '@k8ordo/field';
import { defineLocales } from '@k8ordo/i18n';
import { resetLocales } from '@k8ordo/i18n/testing';
import { afterEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { en } from '../i18n/en';
import { registerMessages } from '../i18n/index';
import { defineForm } from '../rules/define-form';
import { sameAs } from '../rules/rules';
import { resetMessages } from '../testing';
import { prepareForm } from './prepare-form';

afterEach(() => {
  resetLocales();
  resetMessages();
});

const tokyo = { timeZone: 'Asia/Tokyo', dir: 'ltr' } as const;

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

  it('words every refusal the browser can report for the field, in English without a locale set', () => {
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
      valueMissing: 'Fill in this field.',
      tooLong: 'Use 5 characters or fewer.',
    });
    expect(fields.count.messages).toStrictEqual({
      valueMissing: 'Fill in this field.',
      badInput: 'Enter a number.',
      stepMismatch: 'Enter a whole number.',
      rangeUnderflow: 'Enter 1 or more.',
      rangeOverflow: 'Enter 9 or less.',
    });
    expect(fields.email.messages).toStrictEqual({
      typeMismatch: 'Enter an email address.',
    });
    expect(fields.day.messages).toStrictEqual({
      badInput: 'Enter a date.',
      rangeUnderflow: 'Choose 2026-01-01 or later.',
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
    defineLocales({ locales: { ja: tokyo } });
    const { fields } = prepareForm(
      defineForm({ fields: { title: field.string({ required: true }) } }),
    );
    expect(fields.title.messages).toStrictEqual({
      valueMissing: '入力してください',
    });
  });

  it('reads a registered dictionary ahead of the built-in one', () => {
    registerMessages('en', { ...en, valueMissing: () => 'Required.' });
    const { fields } = prepareForm(
      defineForm({ fields: { title: field.string({ required: true }) } }),
    );
    expect(fields.title.messages).toStrictEqual({ valueMissing: 'Required.' });
  });

  it('refuses a locale with no words, naming where to register them', () => {
    defineLocales({
      locales: { fr: { timeZone: 'Europe/Paris', dir: 'ltr' } },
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
    }).toThrow(/^registerMessages: "not a tag" is not a BCP 47 language tag$/u);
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
        message: 'Choose at least 1.',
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
