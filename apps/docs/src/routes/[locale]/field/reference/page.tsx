import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../components/api-entry';
import { DocPage } from '../../../../components/doc-page';
const FROM = '@k8ordo/field';

export default function FieldReferencePage() {
  const readDeclaration = text({
    ja: '読むときの宣言。',
    en: 'The declaration to read with.',
  });

  const fieldOptions = [
    {
      name: 'required',
      type: 'boolean',
      description: text({
        ja: '値が無いことを`valueMissing`として拒みます。`field.list()`と`field.object()`は取りません。',
        en: 'Refuses an absent value as `valueMissing`. `field.list()` and `field.object()` do not take it.',
      }),
    },
    {
      name: 'default',
      type: 'value',
      description: text({
        ja: '値が無いときに読む値。',
        en: 'What an absent value reads as.',
      }),
    },
    {
      name: 'minLength / maxLength',
      type: 'number',
      description: text({
        ja: '文字列の種類の長さ。UTF-16のコード単位で数えます。',
        en: 'The length of a text kind, counted in UTF-16 code units.',
      }),
    },
    {
      name: 'pattern',
      type: 'string',
      description: text({
        ja: '文字列の種類の値全体に当てはめる正規表現。`v`フラグで読みます。',
        en: 'A regular expression a text kind’s whole value must match, read with the `v` flag.',
      }),
    },
    {
      name: 'min / max',
      type: 'number | string',
      description: text({
        ja: '数値の範囲、日付や時刻の範囲（`"2026-01-01"`のような文字列）、`field.list()`の個数。',
        en: 'A number’s range, a date’s or a time’s range (a string such as `"2026-01-01"`), or the item count of a `field.list()`.',
      }),
    },
    {
      name: 'step',
      type: 'number',
      description: text({
        ja: '数値の刻み。`min`から数えます。',
        en: 'A number’s step, counted from `min`.',
      }),
    },
    {
      name: 'accept',
      type: 'string',
      description: text({
        ja: '`field.file()`の`accept`。フォームの入力欄の属性になるだけで、ファイルの種類は確かめません。',
        en: 'The `accept` of `field.file()`. It becomes the form control’s attribute; the type is not checked.',
      }),
    },
    {
      name: 'messages',
      type: 'FieldMessages',
      description: text({
        ja: '値を拒む理由ごとの文言。キーは`valueMissing`や`tooLong`、リストの`tooFew`と`tooMany`です。文字列か、文字列を返す関数を書きます。',
        en: 'A message per reason a value is refused, keyed by `valueMissing`, `tooLong` and the rest, or a list’s `tooFew` and `tooMany`. Each is a string, or a function that returns one.',
      }),
    },
  ] as const;

  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/field`がexportする関数と型の一覧です。どれも`@k8ordo/field`からimportします。',
        en: 'The functions and types `@k8ordo/field` exports, all imported from `@k8ordo/field`.',
      })}
      path="/:locale/field/reference"
    >
      <ApiEntry
        caveats={[
          text({
            ja: '`required: true`か`default`のある数値、選択肢、日付、時刻は、値の型から`undefined`が外れます。`required: true`のファイルも同じです。',
            en: 'A number, choice, date or time with `required: true` or a `default` drops `undefined` from its value type, as does a file with `required: true`.',
          }),
          text({
            ja: '矛盾した宣言は、その場で`field.<kind>: …`のエラーになります。その種類が取らないオプション、`max`より大きい`min`、自分の制約に合わない`default`がそうです。',
            en: 'A declaration that contradicts itself throws where it is written, as `field.<kind>: …`: an option its kind does not take, `min` above `max`, a `default` its own constraints refuse.',
          }),
          text({
            ja: '宣言の型は、渡した`required: true`と`messages`、真偽値の`default: true`を持ちます。宣言を受け取るパッケージは、これで受け付けない宣言を型エラーにします。',
            en: 'A declaration’s type keeps `required: true`, `messages` and a boolean’s `default: true` as given, which is how a package that takes declarations refuses one by type.',
          }),
        ]}
        fields={fieldOptions}
        from={FROM}
        id="field"
        name="field"
        signature={`field.string(options?)    field.email(options?)
field.url(options?)       field.tel(options?)
field.password(options?)
field.number(options?)    field.integer(options?)
field.boolean(options?)   field.enum(values, options?)
field.date(options?)      field.time(options?)
field.datetime(options?)  field.file(options?)
field.list(item, options?)
field.object(fields)`}
        summary={text({
          ja: '値を1つ宣言します。関数の名前が種類を、オプションが制約と既定値を表します。戻り値は凍結したデータです。',
          en: 'Declares one value: the builder names its kind, and the options its constraints and default. What it returns is frozen data.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="read"
        name="read"
        params={[
          {
            name: 'declaration',
            type: 'FieldData',
            description: readDeclaration,
          },
          {
            name: 'input',
            type: 'unknown',
            description: text({
              ja: '文字列、文字列の配列、または値そのもの。',
              en: 'A string, a list of strings, or the value itself.',
            }),
          },
        ]}
        returns={{
          type: '{ value: unknown; issues: readonly Issue[] }',
          description: text({
            ja: '拒んだ部分を既定値に置き換えた`value`と、拒んだ理由の`issues`。',
            en: 'The `value`, with every refused part replaced by its default, and the `issues`.',
          }),
        }}
        signature="read(declaration, input): Reading"
        summary={text({
          ja: '置き場所が持つものを、宣言のとおりに読みます。エラーは投げません。',
          en: 'Reads what a place holds the way the declaration says. It never throws.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="write"
        name="write"
        params={[
          {
            name: 'declaration',
            type: 'FieldData',
            description: readDeclaration,
          },
          {
            name: 'value',
            type: 'unknown',
            description: text({ ja: '書く値。', en: 'The value to spell.' }),
          },
        ]}
        returns={{
          type: 'readonly string[] | null',
          description: text({
            ja: '既定値なら空の配列、リストなら要素ごとに1つ。宣言で書けない値には`null`。',
            en: 'None at the default, one per item of a list, and `null` for a value the declaration cannot spell.',
          }),
        }}
        signature="write(declaration, value): readonly string[] | null"
        summary={text({
          ja: '値を、URLのパラメータに書く文字列の配列にします。',
          en: 'Spells a value as the strings a URL parameter holds.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="explain"
        name="explain"
        params={[
          {
            name: 'issue',
            type: 'Issue',
            description: text({
              ja: '`read`が返した`issues`の1つ。',
              en: 'One of the `issues` `read` returned.',
            }),
          },
        ]}
        returns={{
          type: 'string',
          description: text({
            ja: '`is below 1`のような英語の文。',
            en: 'An English phrase such as `is below 1`.',
          }),
        }}
        signature="explain(issue): string"
        summary={text({
          ja: '拒んだ理由を、開発者向けに英語で説明します。拒んだ値は書きません。',
          en: 'Words a refusal in English for the developer, without the refused value.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'path',
            type: 'ReadonlyArray<string | number>',
            description: text({
              ja: '読んだ値から、拒んだ値までのキーとリストの位置。',
              en: 'The keys and list indexes from the value read down to the one refused.',
            }),
          },
          {
            name: 'flag',
            type: 'Flag',
            description: text({
              ja: '拒んだ理由。HTMLの`ValidityState`と同じ名前に、`tooFew`と`tooMany`を足したもの。',
              en: 'Why it was refused: a `ValidityState` flag, or `tooFew` and `tooMany`.',
            }),
          },
          {
            name: 'field',
            type: 'FieldData',
            description: text({
              ja: '拒んだ宣言。',
              en: 'The declaration that refused it.',
            }),
          },
        ]}
        from={FROM}
        id="issue"
        name="Issue"
        signature="type Issue = { path; flag; field }"
        summary={text({
          ja: '`read`が拒んだ理由の1つです。',
          en: 'One refusal `read` returned.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="values-of"
        name="ValuesOf"
        signature={`type ValuesOf<Fields>
type ValueOf<F>`}
        summary={text({
          ja: '宣言のオブジェクトが読む値の型です。1つの宣言には`ValueOf`を使います。',
          en: 'The type of the values a record of declarations reads. For one declaration, use `ValueOf`.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="field-type"
        name="Field"
        signature="type Field<Value = unknown, Data extends FieldData = FieldData>"
        summary={text({
          ja: '読む値の型と、宣言のデータの型を持つ宣言の型です。宣言を受け取る関数の引数に使います。',
          en: 'The type of a declaration: the value it reads, and the data it is. Use it for a parameter that takes a declaration.',
        })}
      />
    </DocPage>
  );
}
