import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../../components/api-entry';
import { DocPage } from '../../../../../components/doc-page';
const FROM_SERVER = '@k8ordo/form/server';
const FROM = '@k8ordo/form';
const FROM_I18N = '@k8ordo/form/i18n';

export default function FormReferenceServerPage() {
  const ruleParams = {
    field: {
      name: 'field',
      type: 'FieldPath',
      description: text({
        ja: 'ルールを適用する入力欄のパス。ルールに違反したときのエラーは、この入力欄に表示されます。',
        en: 'The path of the field the rule applies to. When the rule fails, the error is shown on this field.',
      }),
    },
    message: {
      name: 'message',
      type: 'string | (() => string)',
      description: text({
        ja: 'ルールを満たさないときの文言。関数を渡すと、エラーを報告するときに呼ばれます。',
        en: 'The message shown when the rule fails. A function is called when the error is reported.',
      }),
    },
  } as const;

  const ruleReturns = {
    type: 'Rule',
    description: text({
      ja: '`defineForm`の`rules`に並べます。',
      en: 'List it in `defineForm`’s `rules`.',
    }),
  } as const;

  const formState = [
    {
      name: 'errors',
      type: 'Record<string, string>',
      description: text({
        ja: '入力欄ごとのエラー。キーは`items[1].name`のようなパスです。',
        en: 'Errors per field, keyed by a path such as `items[1].name`.',
      }),
    },
    {
      name: 'values',
      type: 'Record<string, string | string[]>',
      description: text({
        ja: '送信された値。送信に失敗したあとは、入力欄の既定値になります。',
        en: 'The submitted values. After a failed submission they become the fields’ default values.',
      }),
    },
    {
      name: 'rows',
      type: 'Record<string, number>',
      description: text({
        ja: '配列ごとの行数。JavaScriptが無くても、送信時と同じ数の行で描画できます。',
        en: 'How many rows each array had, so the form renders the same number of rows without JavaScript.',
      }),
    },
    {
      name: 'formError',
      type: 'string',
      description: text({
        ja: 'どの入力欄にも属さないエラー。`parseForm`は設定せず、Server Actionが設定します。',
        en: 'An error that belongs to no field. `parseForm` never sets it; a Server Action does.',
      }),
    },
    {
      name: 'token',
      type: 'string',
      description: text({
        ja: '1回の検証を見分けるための値。同じ内容の失敗が続いても、別の応答として扱えます。',
        en: 'Identifies one parse, so two identical failures still count as two responses.',
      }),
    },
  ] as const;

  return (
    <DocPage
      introduction={text({
        ja: 'フォームの定義を作る関数と、その定義をサーバーで読む関数の一覧です。`prepareForm`と`parseForm`は`@k8ordo/form/server`から、`registerMessages`は`@k8ordo/form/i18n`から、それ以外は`@k8ordo/form`からimportします。',
        en: 'The functions that build a form’s definition, and the ones that read it on the server. `prepareForm` and `parseForm` come from `@k8ordo/form/server`, `registerMessages` from `@k8ordo/form/i18n`, and the rest from `@k8ordo/form`.',
      })}
      path="/:locale/form/reference/server"
    >
      <ApiEntry
        caveats={[
          text({
            ja: 'Server Componentの描画の中で呼びます。戻り値はJSONなので、propsでClient Componentに渡せます。',
            en: 'Call it in a Server Component’s render. The result is JSON, so it can be passed to a Client Component as props.',
          }),
          text({
            ja: '文言は呼んだ時点で決まります。関数で書いた文言もここで呼ばれます。モジュールのトップレベルで呼ぶと、どのリクエストにも読み込んだときのロケールの文言が出ます。',
            en: 'Messages are fixed when it runs, and a message written as a function is called here. Called at module scope, every request gets them in the locale current when the module loaded.',
          }),
          text({
            ja: '今のロケールの文言が組み込みにも登録にも無いと、`prepareForm: no words for "fr"`のエラーになります。`registerMessages`で登録します。',
            en: 'When neither the built-in messages nor a registration cover the current locale, it fails with `prepareForm: no words for "fr"`. Register them with `registerMessages`.',
          }),
          text({
            ja: '`values`で`password`か`file`のフィールドに値を渡すと、`which a page never carries a value back into`を含むエラーになります。',
            en: 'A `values` entry for a `password` or a `file` field fails with an error containing `which a page never carries a value back into`.',
          }),
        ]}
        from={FROM_SERVER}
        id="form-fields"
        name="prepareForm"
        params={[
          {
            name: 'definition',
            type: 'FormDefinition',
            description: text({
              ja: '`defineForm`で作った定義。',
              en: 'A definition made with `defineForm`.',
            }),
          },
          {
            name: 'options.values',
            type: 'Partial<ValuesOf<fields>>',
            description: text({
              ja: 'フォームが始まる値。型は宣言から決まります。GETの絞り込みなら`parseUrl`で読んだクエリを、編集フォームなら保存したレコードを渡します。各入力欄は、サーバーのHTMLからこの値で始まります。あとの描画で違う値を渡すと、`useForm`がフォームをその値に戻します。省くと、どの入力欄も空から始まります。',
              en: 'The values the form starts from, typed by the declaration: for a GET filter, the query read with `parseUrl`; for an edit form, the saved record. Every field starts from them, in the server’s HTML too. When a later render passes different values, `useForm` puts the form back to them. Left out, every field starts empty.',
            }),
          },
        ]}
        returns={{
          type: 'PreparedForm<typeof definition>',
          description: text({
            ja: '`fields`、`arrays`、`rules`を持つJSON。そのまま`useForm`に渡します。',
            en: 'JSON holding `fields`, `arrays` and `rules`. Pass it to `useForm` as it is.',
          }),
        }}
        signature={`prepareForm(
  definition: FormDefinition,
  options?: { values?: Partial<ValuesOf<fields>> },
): PreparedForm<typeof definition>`}
        summary={text({
          ja: '定義から入力欄ごとの属性、文言、ルールを作ります。',
          en: 'Derives each field’s attributes, messages and rules from the definition.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '送信された値は、ブラウザの制約の検証と同じ判定で読みます。数値は数に、チェックボックスは真偽値になり、日付や時刻は送られた文字列のままです。',
            en: 'Submitted values are read with the same verdicts as the browser’s constraint validation. A number becomes a number and a checkbox a boolean, while a date or a time stays the string submitted.',
          }),
          text({
            ja: '空の数値、日付、選択肢は`undefined`に、チェックの無いチェックボックスは`false`に、チェックボックスの集まりは配列になります。`default`を宣言した欄は、空欄をその値として読みます。',
            en: 'An empty number, date or choice reads as `undefined`, an unchecked checkbox as `false`, and a checkbox group as an array. A field with a `default` reads a blank as that value.',
          }),
          text({
            ja: '定義にある入力欄が`FormData`に無いと、`parseForm: the submission has no entry for these fields: フィールド名`のエラーになります。`props`を入力欄に渡し忘れたときに出ます。チェックボックスとラジオボタン、チェックボックスの集まりは、何も選ばなければ値を送らないので対象外です。',
            en: 'A field in the definition that is missing from the `FormData` fails with `parseForm: the submission has no entry for these fields: field`. It appears when `props` was never passed to the control. Checkboxes, radio buttons and checkbox groups are exempt, since they send nothing when nothing is chosen.',
          }),
          text({
            ja: 'パスワードとファイルの値は、`state.values`に入りません。',
            en: 'Passwords and files are never included in `state.values`.',
          }),
          text({
            ja: '`formError`は返しません。送信全体についてのエラーは、Server Actionが`{ ...parsed.state, formError }`として返します。',
            en: 'It never returns `formError`. An error about the submission as a whole is returned by the Server Action, as `{ ...parsed.state, formError }`.',
          }),
        ]}
        from={FROM_SERVER}
        id="parse-form"
        name="parseForm"
        params={[
          {
            name: 'definition',
            type: 'FormDefinition',
            description: text({
              ja: '`prepareForm`に渡したものと同じ定義。',
              en: 'The same definition you passed to `prepareForm`.',
            }),
          },
          {
            name: 'formData',
            type: 'FormData',
            description: text({
              ja: 'Server Actionが受け取った`FormData`。',
              en: 'The `FormData` the Server Action received.',
            }),
          },
        ]}
        returns={{
          type: 'ParseResult',
          description: text({
            ja: '成功なら`{ success: true, data, state }`、失敗なら`{ success: false, state }`。`data`は定義から決まる値の型です。',
            en: '`{ success: true, data, state }` on success, `{ success: false, state }` on failure. `data` has the value type the definition declares.',
          }),
        }}
        signature="parseForm(definition: FormDefinition, formData: FormData): ParseResult"
        summary={text({
          ja: '送信された`FormData`を、定義で検証します。',
          en: 'Validates a submitted `FormData` against the definition.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'ブラウザとサーバーは、同じ処理でルールを判定します。1つの入力欄が複数のルールを満たさないときは、先に宣言したルールの文言が表示されます。',
            en: 'The browser and the server evaluate the rules with the same code. When several rules fail on one field, the message of the rule declared first is shown.',
          }),
          text({
            ja: 'どの入力欄でも送れない形は、`defineForm: field "名前" …`のエラーになります。リストのリスト、繰り返し行の中のリスト、`.`や`[`、`]`を含むキー、`default: true`の真偽値がそうです。',
            en: 'A shape no control can submit fails with `defineForm: field "name" …`: a list of lists, a list inside a repeated row, a key holding `.`, `[` or `]`, and a boolean whose `default` is `true`.',
          }),
        ]}
        from={FROM}
        id="define-form"
        name="defineForm"
        params={[
          {
            name: 'fields',
            type: 'Record<string, Field>',
            description: text({
              ja: '入力欄の名前ごとの宣言。`field`で作るか、page stateの`url`の宣言をそのまま渡します。',
              en: 'A declaration per field name, built with `field`, or a page state’s `url` declaration as it is.',
            }),
          },
          {
            name: 'rules',
            type: 'Rule[]',
            description: text({
              ja: '`sameAs`と`requiredWhen`で作ったルール。入力欄のパスは型で確かめられます。',
              en: 'Rules made with `sameAs` and `requiredWhen`. Field paths are type-checked.',
            }),
          },
        ]}
        returns={{
          type: 'FormDefinition',
          description: text({
            ja: '`prepareForm`と`parseForm`に渡します。propsの型は、`PreparedForm<typeof talkForm>`のように定義の型で書きます。',
            en: 'Pass it to `prepareForm` and `parseForm`. Type a prop by the definition’s type, as in `PreparedForm<typeof talkForm>`.',
          }),
        }}
        signature="defineForm({ fields, rules }: { fields: Record<string, Field>; rules?: Rule[] }): FormDefinition"
        summary={text({
          ja: '入力欄の宣言と、複数の入力欄にまたがるルールから、フォームの定義を作ります。',
          en: 'Builds a form’s definition from its field declarations and the rules that span several fields.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="same-as"
        name="sameAs"
        params={[
          ruleParams.field,
          {
            name: 'other',
            type: 'FieldPath',
            description: text({
              ja: '比べる相手の入力欄のパス。',
              en: 'The path of the field to compare with.',
            }),
          },
          ruleParams.message,
        ]}
        returns={ruleReturns}
        signature="sameAs(field: FieldPath, other: FieldPath, message: string | (() => string)): Rule"
        summary={text({
          ja: '`field`の値が`other`の値と同じであることを求めます。パスワードの確認に使います。',
          en: 'Requires `field` to equal `other`. Use it to confirm a password.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="required-when"
        name="requiredWhen"
        params={[
          ruleParams.field,
          {
            name: 'when',
            type: 'FieldPath',
            description: text({
              ja: '条件にする入力欄のパス。',
              en: 'The path of the field the condition reads.',
            }),
          },
          {
            name: 'equals',
            type: 'string',
            description: text({
              ja: '`field`を必須にする、`when`の値。',
              en: 'The value of `when` that makes `field` required.',
            }),
          },
          ruleParams.message,
        ]}
        returns={ruleReturns}
        signature="requiredWhen(field: FieldPath, when: FieldPath, equals: string, message: string | (() => string)): Rule"
        summary={text({
          ja: '`when`の値が`equals`であるあいだだけ、`field`を必須にします。',
          en: 'Makes `field` required only while the value of `when` is `equals`.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'サーバーとブラウザの両方が読み込むモジュールで呼びます。`@k8ordo/i18n`を使うアプリなら、`defineLocales`の横です。',
            en: 'Call it in a module both the server and the browser import: next to `defineLocales` in an application on `@k8ordo/i18n`.',
          }),
          text({
            ja: "登録した辞書は組み込みの辞書より優先され、同じロケールでは最後の登録が使われます。組み込みの`en`と`ja`も`@k8ordo/form/i18n`から読めるので、`{ ...en, valueMissing: () => 'Required.' }`のように一部だけ差し替えられます。",
            en: "A registered dictionary wins over the built-in one, and the last registration for a locale wins. The built-in `en` and `ja` are exported from `@k8ordo/form/i18n` too, so `{ ...en, valueMissing: () => 'Required.' }` replaces only part of them.",
          }),
          text({
            ja: 'BCP 47でないタグは、`registerMessages: "not a tag" is not a BCP 47 language tag`のエラーになります。',
            en: 'A tag that is not BCP 47 fails with `registerMessages: "not a tag" is not a BCP 47 language tag`.',
          }),
        ]}
        from={FROM_I18N}
        id="register-messages"
        name="registerMessages"
        params={[
          {
            name: 'locale',
            type: 'RegisteredLocale',
            description: text({
              ja: '`@k8ordo/i18n`の`Register`が宣言したロケールの1つ。集合に無いロケールは型エラーになります。',
              en: 'One of the locales `@k8ordo/i18n`’s `Register` declares. A locale outside the set is a type error.',
            }),
          },
          {
            name: 'messages',
            type: 'Messages',
            description: text({
              ja: '値を拒む理由ごとに、文言を返す関数を持つ辞書。関数は拒んだ欄の宣言を受け取るので、`field.maxLength`のような上限を文言に入れられます。',
              en: 'A dictionary with a function per reason a value is refused. Each takes the declaration that refused it, so the message can name a bound such as `field.maxLength`.',
            }),
          },
        ]}
        signature="registerMessages(locale: RegisteredLocale, messages: Messages): void"
        summary={text({
          ja: '1つのロケールの文言を登録します。組み込みに無い言語を足すときと、組み込みの文言を差し替えるときに使います。',
          en: 'Registers the messages for one locale, to add a language the built-in ones lack or to replace some built-in wording.',
        })}
      />

      <ApiEntry
        fields={formState}
        from={FROM}
        id="form-state"
        name="FormState"
        signature={`type FormState = {
  errors?: Record<string, string>;
  values?: Record<string, string | string[]>;
  rows?: Record<string, number>;
  formError?: string;
  token?: string;
};`}
        summary={text({
          ja: 'Server Actionがフォームに返す値です。`parseForm`が作り、`useForm`が読みます。',
          en: 'What a Server Action returns to the form. `parseForm` builds it and `useForm` reads it.',
        })}
      />
    </DocPage>
  );
}
