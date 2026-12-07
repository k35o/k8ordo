import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../../components/callout';
import { DocPage, DocSection } from '../../../../../components/doc-page';
import { Rich } from '../../../../../components/rich';

const List = ({ items }: { items: readonly string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>
        <Rich>{item}</Rich>
      </li>
    ))}
  </ul>
);

export default function FormReferenceSchemaPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`field`の関数ごとの入力欄の種類と属性、空のときに読む値の一覧です。ブラウザで確かめない検証と、エラーになる宣言も分かります。',
        en: 'The control and attributes each `field` builder derives, and what an empty control reads as. It also lists the checks the browser skips and the declarations that are rejected.',
      })}
      path="/:locale/form/reference/schema"
    >
      <DocSection
        id="types"
        title={text({ ja: '入力欄の種類', en: 'Control types' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`field`の関数ごとに、`props`の`type`は次のとおりです。',
              en: 'The `type` in `props` for each `field` builder:',
            })}
          </Rich>
        </p>
        <List
          items={[
            text({
              ja: '`field.string()`：`type`なし（テキストの入力欄）',
              en: '`field.string()`: no `type` (a text input)',
            }),
            text({
              ja: '`field.email()`、`field.url()`、`field.tel()`：`type="email"`、`type="url"`、`type="tel"`',
              en: '`field.email()`, `field.url()`, `field.tel()`: `type="email"`, `type="url"`, `type="tel"`',
            }),
            text({
              ja: '`field.date()`、`field.time()`：`type="date"`、`type="time"`',
              en: '`field.date()`, `field.time()`: `type="date"`, `type="time"`',
            }),
            text({
              ja: '`field.datetime()`：`type="datetime-local"`',
              en: '`field.datetime()`: `type="datetime-local"`',
            }),
            text({
              ja: '`field.number()`、`field.integer()`：`type="number"`',
              en: '`field.number()`, `field.integer()`: `type="number"`',
            }),
            text({
              ja: '`field.boolean()`：`type="checkbox"`と、チェックしたときに送る`value="true"`',
              en: '`field.boolean()`: `type="checkbox"` with `value="true"`, what a checked box submits',
            }),
            text({
              ja: '`field.file()`：`type="file"`',
              en: '`field.file()`: `type="file"`',
            }),
            text({
              ja: '`field.password()`：`type="password"`',
              en: '`field.password()`: `type="password"`',
            }),
            text({
              ja: '`field.enum([…])`：`type`なし。`<select>`に展開します',
              en: '`field.enum([…])`: no `type`; spread it onto a `<select>`',
            }),
            text({
              ja: '`field.list(field.enum([…]))`：`type`なし。選択肢ごとのチェックボックスにします',
              en: '`field.list(field.enum([…]))`: no `type`; one checkbox per option',
            }),
            text({
              ja: '選択肢以外の`field.list(…)`：繰り返しの行。`form.fields`の中で`rows`を持ちます',
              en: 'A `field.list(…)` of anything else: repeated rows, held in `rows` in `form.fields`',
            }),
            text({
              ja: '`field.object({…})`：中の入力欄ごとに、`address.city`のようなパスで扱います',
              en: '`field.object({…})`: a control per field inside it, reached by a path such as `address.city`',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: '`form.fields`は、種類ごとに`props`の型を絞ります。数値は`NumberInput`、真偽値は`CheckboxInput`、ファイルは`FileInput`、チェックボックスの集まりは`CheckboxGroupInput`、それ以外は`FieldInput`です。',
              en: '`form.fields` narrows the type of `props` by kind: `NumberInput` for a number, `CheckboxInput` for a boolean, `FileInput` for a file, `CheckboxGroupInput` for a checkbox group, and `FieldInput` for everything else.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="attributes"
        title={text({ ja: '制約と属性', en: 'Constraints and attributes' })}
      >
        <p>
          <Rich>
            {text({
              ja: '宣言のオプションは、次の属性になります。',
              en: 'Declaration options become these attributes:',
            })}
          </Rich>
        </p>
        <List
          items={[
            text({
              ja: '文字列の種類の`minLength`、`maxLength`：同じ名前の属性',
              en: '`minLength`, `maxLength` on a text kind: the attributes of the same names',
            }),
            text({
              ja: '`pattern`：同じ名前の属性。値全体に当てはまり、`v`フラグの正規表現として読みます',
              en: '`pattern`: the attribute of the same name, matched against the whole value with the `v` flag',
            }),
            text({
              ja: '数値、日付、時刻の`min`、`max`：同じ名前の属性',
              en: '`min`, `max` on a number, a date or a time: the attributes of the same names',
            }),
            text({
              ja: '`step`：同じ名前の属性。宣言が無ければ、`field.integer()`は`step="1"`、`field.number()`は`step="any"`',
              en: '`step`: the attribute of the same name. Without one, `field.integer()` gives `step="1"` and `field.number()` gives `step="any"`',
            }),
            text({
              ja: '`field.file()`の`accept`：同じ名前の属性',
              en: '`accept` on `field.file()`: the attribute of the same name',
            }),
            text({
              ja: '`required: true`：`required`。チェックボックスの集まりには付かず、`min`が個数のルールになります',
              en: '`required: true`: `required`. A checkbox group gets none; its `min` becomes a count rule instead',
            }),
            text({
              ja: '`default`：属性にはならず、空欄を読むときの値になります',
              en: '`default`: no attribute; it is what a blank reads as',
            }),
          ]}
        />
      </DocSection>

      <DocSection
        id="empty"
        title={text({ ja: '空のときに読む値', en: 'Empty values' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`parseForm`は、空の入力欄を次の値として読みます。',
              en: '`parseForm` reads an empty control as these values:',
            })}
          </Rich>
        </p>
        <List
          items={[
            text({
              ja: 'テキストの入力欄（`string`、`email`、`url`、`tel`、`password`）：`""`',
              en: 'A text control (`string`, `email`, `url`, `tel`, `password`): `""`',
            }),
            text({
              ja: 'チェックの無い`field.boolean()`：`false`',
              en: 'An unchecked `field.boolean()`: `false`',
            }),
            text({
              ja: '数値、日付、時刻の空欄と、選ばれていないファイル：`undefined`。ファイル以外は、`default`を宣言していればその値',
              en: 'An empty number, date or time, and a file input with no file: `undefined`, or the declared `default` for all but the file',
            }),
            text({
              ja: '未選択のラジオと、空の選択肢のままの`<select>`：`undefined`。`default`を宣言していればその値',
              en: 'A radio group with nothing selected, or a `<select>` left on its empty option: `undefined`, or the declared `default`',
            }),
            text({
              ja: 'チェックの無いチェックボックスの集まり：`[]`',
              en: 'A checkbox group with nothing checked: `[]`',
            }),
            text({
              ja: '`required: true`の欄は、空のテキストもチェックの無いボックスも、何も選ばれていない欄も`valueMissing`として拒みます',
              en: 'A field with `required: true` refuses empty text, an unchecked box and an empty choice alike, as `valueMissing`',
            }),
          ]}
        />
      </DocSection>

      <DocSection
        id="dropped"
        title={text({
          ja: 'ブラウザで確かめない検証',
          en: 'Checks the browser skips',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '宣言した制約とルールは、ブラウザとサーバーの両方で確かめます。次の検証だけは、ブラウザでは確かめません。',
              en: 'Declared constraints and rules are checked in the browser and on the server alike. Only these are not checked in the browser:',
            })}
          </Rich>
        </p>
        <List
          items={[
            text({
              ja: '繰り返し行の中のチェックボックスの集まりの`min`と`max`。行ごとの名前を指すルールが無いので、サーバーだけで確かめます',
              en: '`min` and `max` on a checkbox group inside repeated rows, which no rule can target; they run on the server only',
            }),
            text({
              ja: '`<textarea>`に展開した欄の`pattern`。`<textarea>`は`pattern`属性を無視します',
              en: '`pattern` on a field drawn as a `<textarea>`, which ignores the attribute',
            }),
            text({
              ja: '`type="text"`で描画した数値の欄の`min`と`max`。ブラウザはテキストの入力欄の範囲を確かめません',
              en: '`min` and `max` on a number drawn as `type="text"`; the browser checks no range on a text input',
            }),
            text({
              ja: 'Server Actionの中で書いた検証',
              en: 'Checks written in the Server Action',
            }),
          ]}
        />
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'ファイルの種類と大きさは、ブラウザも`parseForm`も確かめません。宣言には、関数で値を確かめる検証も、値の変換も、いくつかの形のどれかを受け付けるunionもありません。zodの`.refine()`や`.transform()`で書いていた検証は、Server Actionの中に書きます。',
                en: 'Neither the browser nor `parseForm` checks a file’s type or size. A declaration has no check written as a function, no transform and no union of shapes. What zod’s `.refine()` or `.transform()` did belongs in the Server Action.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="refused"
        title={text({ ja: 'エラーになる宣言', en: 'Rejected declarations' })}
      >
        <p>
          <Rich>
            {text({
              ja: '次の宣言は、型チェックを通っても`defineForm`がエラーにします。エラー文には入力欄の名前と理由が入ります（例：`defineForm: field "grid" is a list of lists, which no form can submit`）。',
              en: '`defineForm` throws on these declarations, though they pass type checking. The message names the field and the reason, for example `defineForm: field "grid" is a list of lists, which no form can submit`.',
            })}
          </Rich>
        </p>
        <List
          items={[
            text({
              ja: 'リストのリスト：`name`が1つに決まりません',
              en: 'A list of lists: there is no single `name` to submit under',
            }),
            text({
              ja: '繰り返し行の中のリスト：`name`の添字が1つに決まりません。チェックボックスの集まりは行の1つの欄なので使えます',
              en: 'A list inside a repeated row: the indexes in `name` cannot be determined. A checkbox group is fine, as one field of the row',
            }),
            text({
              ja: '`.`や`[`、`]`を含むキー：`name`の中の区切りと区別できません',
              en: 'Keys holding `.` or brackets: they cannot be told apart from the separators in `name`',
            }),
            text({
              ja: '`field.boolean({ default: true })`：チェックを外しても`false`を送れません',
              en: '`field.boolean({ default: true })`: unchecking the box could never submit `false`',
            }),
          ]}
        />
        <p>
          <Rich>
            {text({
              ja: '宣言そのものの矛盾は、`field`の関数がその場で`field.<kind>: …`というエラーにします。その種類が取らないオプション、`max`より大きい`min`、値の無い`enum`、`v`フラグで読めない`pattern`、自分の制約に合わない`default`がそうです。',
              en: 'A declaration that contradicts itself throws in the `field` builder where it is written, as `field.<kind>: …`: an option its kind does not take, `min` above `max`, an `enum` with no values, a `pattern` the `v` flag rejects, a `default` its own constraints refuse.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="not-yet"
        title={text({ ja: 'まだできないこと', en: 'Not supported yet' })}
      >
        <List
          items={[
            text({
              ja: '1つの入力欄で複数のファイルを受け取ること。`field.list(field.file())`は、ファイル1つずつの行の繰り返しになります',
              en: 'Several files in one control. `field.list(field.file())` derives repeated single-file rows',
            }),
            text({
              ja: '繰り返し行の中の入力欄に、ルールを宣言すること',
              en: 'Rules on fields inside repeated rows',
            }),
            text({
              ja: '入力のマスク。値は書き換えられますが、カーソル位置は保ちません',
              en: 'Input masking. The value can be rewritten, but the caret position is not kept',
            }),
          ]}
        />
      </DocSection>
    </DocPage>
  );
}
