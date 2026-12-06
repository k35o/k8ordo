import { field } from '@k8ordo/field';
import { describe, expect, it, vi } from 'vite-plus/test';

import { prepareForm } from '../derive/prepare-form';
import { parseForm } from '../parse/parse-form';
import { defineForm } from './define-form';
import { breachOf, requiredWhen, sameAs } from './rules';

const signup = defineForm({
  fields: {
    password: field.string({
      required: true,
      minLength: 8,
      messages: { tooShort: '8文字以上で入力してください' },
    }),
    confirm: field.string(),
  },
  rules: [sameAs('confirm', 'password', 'パスワードが一致しません')],
});

const formDataOf = (entries: Array<[string, string]>): FormData => {
  const formData = new FormData();
  for (const [key, value] of entries) {
    formData.append(key, value);
  }
  return formData;
};

const valuesOf =
  (formData: FormData) =>
  (name: string): string[] =>
    formData.getAll(name).filter((value) => typeof value === 'string');

describe('cross-field rules', () => {
  it('crosses to the client as plain data', () => {
    const { rules } = prepareForm(signup);

    expect(rules).toStrictEqual([
      {
        kind: 'sameAs',
        field: 'confirm',
        other: 'password',
        message: 'パスワードが一致しません',
      },
    ]);
    expect(structuredClone(rules)).toStrictEqual(rules);
  });

  it('reaches the same verdict on both sides, from the same evaluator', () => {
    const mismatched = formDataOf([
      ['password', 'hunter2hunter2'],
      ['confirm', 'something-else'],
    ]);

    // What the browser would compute from the live form...
    const client = breachOf(signup.rules[0]!, valuesOf(mismatched));
    // ...and what the server computes from the submission.
    const server = parseForm(signup, mismatched);

    expect(client).toBe('パスワードが一致しません');
    expect(server.success).toBe(false);
    expect(server.state.errors?.confirm).toBe(client);
  });

  it('lets a submission through once the rule holds', () => {
    const result = parseForm(
      signup,
      formDataOf([
        ['password', 'hunter2hunter2'],
        ['confirm', 'hunter2hunter2'],
      ]),
    );

    expect(result.success).toBe(true);
    expect(result.data?.password).toBe('hunter2hunter2');
  });

  it("reports a field's own refusal and a rule breach together", () => {
    const result = parseForm(
      signup,
      formDataOf([
        ['password', 'short'],
        ['confirm', 'different'],
      ]),
    );

    expect(result.state.errors).toStrictEqual({
      password: '8文字以上で入力してください',
      confirm: 'パスワードが一致しません',
    });
  });

  it('keeps the first broken rule for a field on the server, as the browser does', () => {
    const layered = defineForm({
      fields: { a: field.string(), b: field.string(), c: field.string() },
      rules: [sameAs('a', 'b', 'first'), requiredWhen('a', 'c', 'x', 'second')],
    });

    const result = parseForm(
      layered,
      formDataOf([
        ['a', ''],
        ['b', 'y'],
        ['c', 'x'],
      ]),
    );

    expect(result.state.errors).toStrictEqual({ a: 'first' });
  });

  it('runs the count a checkbox group declares, in its own words', () => {
    const tagsForm = defineForm({
      fields: {
        tags: field.list(field.enum(['a', 'b', 'c']), {
          min: 2,
          max: 2,
          messages: { tooFew: '2つ以上選んでください', tooMany: '2つまでです' },
        }),
      },
    });
    const { rules } = prepareForm(tagsForm);
    const one = formDataOf([['tags', 'a']]);
    const two = formDataOf([
      ['tags', 'a'],
      ['tags', 'b'],
    ]);
    const three = formDataOf([
      ['tags', 'a'],
      ['tags', 'b'],
      ['tags', 'c'],
    ]);

    expect(rules).toStrictEqual([
      {
        kind: 'minChecked',
        field: 'tags',
        min: 2,
        message: '2つ以上選んでください',
      },
      { kind: 'maxChecked', field: 'tags', max: 2, message: '2つまでです' },
    ]);
    expect(rules.map((rule) => breachOf(rule, valuesOf(one)))).toStrictEqual([
      '2つ以上選んでください',
      undefined,
    ]);
    expect(rules.map((rule) => breachOf(rule, valuesOf(two)))).toStrictEqual([
      undefined,
      undefined,
    ]);
    expect(rules.map((rule) => breachOf(rule, valuesOf(three)))).toStrictEqual([
      undefined,
      '2つまでです',
    ]);
    expect(parseForm(tagsForm, one).state.errors?.tags).toBe(
      '2つ以上選んでください',
    );
    expect(parseForm(tagsForm, three).state.errors?.tags).toBe('2つまでです');
  });

  it('words the count of a checkbox group in the built-in words when it declares none', () => {
    const { rules } = prepareForm(
      defineForm({
        fields: {
          tags: field.list(field.enum(['a', 'b', 'c']), { min: 1, max: 2 }),
        },
      }),
    );

    expect(rules.map((rule) => rule.message)).toStrictEqual([
      'Choose at least 1.',
      'Choose no more than 2.',
    ]);
  });

  it('words the count of a checkbox group in the locale of each prepareForm call', () => {
    const texts = { ja: '1つ以上選んでください', en: 'Pick at least one' };
    let locale: keyof typeof texts = 'ja';
    const tagsForm = defineForm({
      fields: {
        tags: field.list(field.enum(['a', 'b']), {
          min: 1,
          messages: { tooFew: () => texts[locale] },
        }),
      },
    });

    const ja = prepareForm(tagsForm).rules[0]?.message;
    locale = 'en';
    const en = prepareForm(tagsForm).rules[0]?.message;

    expect([ja, en]).toStrictEqual([
      '1つ以上選んでください',
      'Pick at least one',
    ]);
  });

  it('still refuses the count of a group inside repeated rows on the server, under the name in its row', () => {
    const people = defineForm({
      fields: {
        people: field.list(
          field.object({
            name: field.string(),
            tags: field.list(field.enum(['a', 'b']), { min: 1 }),
          }),
        ),
      },
    });

    const result = parseForm(people, formDataOf([['people[0].name', 'k8o']]));

    expect(result.success).toBe(false);
    expect(result.state.errors).toStrictEqual({
      'people[0].tags': 'Choose at least 1.',
    });
  });

  it('only requires a field while the other field holds the value', () => {
    const rule = requiredWhen('reason', 'status', 'rejected', '理由が必要です');

    expect(
      breachOf(
        rule,
        valuesOf(
          formDataOf([
            ['status', 'rejected'],
            ['reason', ''],
          ]),
        ),
      ),
    ).toBe('理由が必要です');
    expect(
      breachOf(
        rule,
        valuesOf(
          formDataOf([
            ['status', 'approved'],
            ['reason', ''],
          ]),
        ),
      ),
    ).toBeUndefined();
  });

  it('calls a function message when the rule is reported, not where it is declared', () => {
    // i18n の文言のように、呼んだ時点のロケールで文を返す関数。定義は
    // モジュールの先頭で 1 回だけ作り、ロケールはリクエストごとに変わる
    const texts = {
      ja: 'パスワードが一致しません',
      en: 'Passwords do not match',
    };
    let locale: keyof typeof texts = 'ja';
    const mismatch = (): string => texts[locale];
    const localized = defineForm({
      fields: { password: field.string(), confirm: field.string() },
      rules: [sameAs('confirm', 'password', mismatch)],
    });
    const mismatched = formDataOf([
      ['password', 'hunter2hunter2'],
      ['confirm', 'something-else'],
    ]);

    locale = 'en';

    expect(prepareForm(localized).rules[0]?.message).toBe(
      'Passwords do not match',
    );
    expect(parseForm(localized, mismatched).state.errors?.confirm).toBe(
      'Passwords do not match',
    );
  });

  it('hands the client a function message already called, as plain data', () => {
    const { rules } = prepareForm(
      defineForm({
        fields: { status: field.string(), reason: field.string() },
        rules: [
          requiredWhen('reason', 'status', 'rejected', () => '理由が必要です'),
        ],
      }),
    );

    expect(rules).toStrictEqual([
      {
        kind: 'requiredWhen',
        field: 'reason',
        when: 'status',
        equals: 'rejected',
        message: '理由が必要です',
      },
    ]);
    expect(structuredClone(rules)).toStrictEqual(rules);
  });

  it('calls a function message only for a rule the server finds broken', () => {
    const message = vi.fn<() => string>(() => '理由が必要です');
    const review = defineForm({
      fields: { status: field.string(), reason: field.string() },
      rules: [requiredWhen('reason', 'status', 'rejected', message)],
    });

    parseForm(
      review,
      formDataOf([
        ['status', 'approved'],
        ['reason', ''],
      ]),
    );

    expect(message).not.toHaveBeenCalled();
  });

  it('derives no rules for a form defined without any', () => {
    const { rules } = prepareForm(
      defineForm({ fields: { title: field.string() } }),
    );

    expect(rules).toStrictEqual([]);
  });
});
