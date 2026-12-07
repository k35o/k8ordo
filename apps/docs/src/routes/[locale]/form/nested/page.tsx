import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { orderForm } from '../../../../demos/form/nested/order-definition';
import { OrderDemo } from '../../../../demos/form/nested/order-demo';

const NESTED_DEFINITION = `export const profileForm = defineForm({
  fields: {
    user: field.object({
      email: field.email({ required: true }),
    }),
  },
});`;

const NESTED_FIELD = `const email = form.fields.user.email;

<input {...email.props} />`;

const ROWS_DEFINITION = `export const orderForm = defineForm({
  fields: {
    items: field.list(
      field.object({
        name: field.string({ required: true }),
        quantity: field.integer({ required: true, min: 1 }),
      }),
      { min: 1, max: 3 },
    ),
  },
});`;

const ROWS_FORM = `const { items } = form.fields;

{items.rows.map((row) => (
  <fieldset key={row.key}>
    <input {...row.fields.name.props} />
    <input {...row.fields.quantity.props} />
    {items.canRemove && (
      <button onClick={row.remove} type="button">
        Remove
      </button>
    )}
  </fieldset>
))}
{items.canAdd && (
  <button onClick={items.add} type="button">
    Add a row
  </button>
)}`;

const ARRAY_ERROR = `<form {...form.props} action={formAction}>
  {items.error !== undefined && (
    <p {...items.errorProps}>{items.error}</p>
  )}
  {items.rows.map((row) => (
    <fieldset key={row.key}>{/* fields */}</fieldset>
  ))}
</form>`;

const NAMES = `row.fields.name.props.name;
// 'items[0].name'

state.errors;
// { 'items[1].quantity': 'Order at least one' }`;

const SCALAR = `const { tags } = form.fields;

{tags.rows.map((row) => (
  <input key={row.key} {...row.field.props} />
))}`;

export default function FormNestedPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const orderFields = prepareForm(orderForm);

  return (
    <DocPage
      introduction={text({
        ja: '定義の中の`field.object()`と`field.list()`を、`form.fields`の中の入れ子と行として扱えるようになります。どちらも、パスがそのまま送信される`name`です。',
        en: 'Work with a `field.object()` and a `field.list()` inside the definition as a nested node and as rows in `form.fields`. In both cases the path is the `name` the browser submits.',
      })}
      path="/:locale/form/nested"
    >
      <DocSection
        id="nested"
        title={text({ ja: '入れ子のオブジェクト', en: 'Nested objects' })}
      >
        <CodeBlock
          code={NESTED_DEFINITION}
          lang="ts"
          title="profile-definition.ts"
        />
        <CodeBlock
          code={NESTED_FIELD}
          lang="tsx"
          marks={{ 1: 'highlight' }}
          title="profile-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`field.object()`の欄は、`form.fields`の中で入れ子になります。送信される`name`も、`state.errors`のキーも、ドットでつないだ同じパスです。',
              en: 'The fields of a `field.object()` nest under it in `form.fields`. The submitted `name` and the key in `state.errors` are the same dotted path.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`field.object()`自体は`required`も`default`も取りません。中の入力欄ごとに宣言します。',
              en: '`field.object()` itself takes no `required` and no `default`: declare them on the fields inside it.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '中の入力欄は必ず描画してください。`name`が`FormData`に無いと、`parseForm`は`parseForm: the submission has no entry for these fields: user.email`というエラーになります。',
                en: 'Render every field inside it. When a `name` is missing from the `FormData`, `parseForm` throws `parseForm: the submission has no entry for these fields: user.email`.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="rows"
        title={text({ ja: '繰り返し行', en: 'Repeated rows' })}
      >
        <CodeBlock
          code={ROWS_DEFINITION}
          lang="ts"
          marks={{ 8: 'highlight' }}
          title="order-definition.ts"
        />
        <CodeBlock
          callouts={{
            4: text({
              ja: '行を見分ける`key`',
              en: 'The `key` that tells rows apart',
            }),
          }}
          code={ROWS_FORM}
          lang="tsx"
          marks={{
            1: 'highlight',
            4: 'highlight',
            7: 'highlight',
            14: 'highlight',
          }}
          title="order-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`field.list()`の欄は、`rows`に行を持ちます。行ごとの入力欄は`row.fields`から取り出し、`row.key`を`key`に渡します。',
              en: 'A `field.list()` field holds its rows in `rows`. Take each row’s fields from `row.fields`, and pass `row.key` to `key`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '行数が`field.list()`の`max`に達すると`canAdd`が、`min`に達すると`canRemove`が`false`になります。ボタンは、サーバーが受け付ける行数の範囲でだけ出ます。',
              en: '`canAdd` turns false once the row count reaches the list’s `max`, and `canRemove` once it reaches its `min`. The buttons only allow counts the server accepts.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '行についてReactのstateが持つのは`key`だけです。行を追加や削除しても、入力した値はstateに入りません。',
              en: 'Per row, React state keeps only the `key`. Adding or removing a row never puts the typed values into state.',
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: '1行から3行まで入力できる注文フォームで、送信した`name`と値を一覧にします。',
          en: 'An order form that takes one to three rows and lists the submitted `name`s and values.',
        })}
        id="demo"
        steps={[
          text({
            ja: '「行を足す」を2回押すと、3行目でボタンが消えます。`field.list()`の`max: 3`が効いています。',
            en: 'Press “Add a row” twice. The button disappears at the third row: that is the list’s `max: 3`.',
          }),
          text({
            ja: '2行目を空のまま「送信」を押すと、送信が止まり、その入力欄にフォーカスが移ります。',
            en: 'Leave the second row empty and press “Submit”. The submission stops and focus moves to the second row.',
          }),
          text({
            ja: '1行目を消してから残りを埋めて送ると、添字が詰まり、`items[0].name`から並びます。',
            en: 'Remove the first row, fill the rest, and submit. The indexes close up, starting again at `items[0].name`.',
          }),
        ]}
        title={text({ ja: '注文の行のデモ', en: 'Order rows demo' })}
      >
        <OrderDemo fields={orderFields} />
      </Playground>

      <DocSection
        id="array-error"
        title={text({ ja: '行数のエラー', en: 'Row count errors' })}
      >
        <CodeBlock
          code={ARRAY_ERROR}
          lang="tsx"
          marks={{ 2: 'highlight', 3: 'highlight', 4: 'highlight' }}
          title="order-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '行数が`min`や`max`に合わないときのエラーは、どの行にも表示されません。`items.error`に入ります。文言は`field.list()`の`messages`に、`tooFew`と`tooMany`で書きます。',
              en: 'An error for too few or too many rows belongs to no row. It is set on `items.error`, worded by the list’s `messages` as `tooFew` and `tooMany`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '表示する要素には`items.errorProps`を展開します。展開しないと、行数のエラーだけで送信が止まったときにフォーカスがどこにも移りません。スクリーンリーダーも何も読み上げません。',
              en: 'Spread `items.errorProps` onto the element that shows it. Without them, when only the row count stops a submission, focus moves nowhere. A screen reader announces nothing either.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーは行より上に表示します。行にもエラーがあるときは、まずここにフォーカスが移り、Tabキーで行へ進めます。',
              en: 'Show the error above the rows. When a row has errors too, focus lands here first, and Tab moves on into the rows.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="names"
        title={text({ ja: '送信される`name`', en: 'Submitted `name`s' })}
      >
        <CodeBlock code={NAMES} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '行の中の入力欄の`name`は、`items[0].name`のように添字を含みます。`state.errors`のキーも同じ形です。',
              en: 'A field inside a row is named with its index, as in `items[0].name`. The key in `state.errors` has the same shape.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '行を削除すると、後ろの行の添字は1つずつ詰まります。ブラウザの検証で出たエラーも、行と一緒に移ります。',
              en: 'Removing a row moves the later rows up one index. Errors from validation in the browser move with them.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'サーバーが返したエラーの添字は振り直されません。上の行を削除すると、まだ直していないエラーはその添字になった別の行に表示されます。',
                en: 'Errors the server returned are not renumbered. Remove a row above one, and an error not yet fixed shows on whichever row now has that index.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="initial"
        title={text({ ja: '最初の行数', en: 'Initial row count' })}
      >
        <p>
          <Rich>
            {text({
              ja: '最初は`field.list()`の`min`の行数を描画します。`min`が無ければ0行です。',
              en: 'Before any submission, the form renders the list’s `min` rows, or none without one.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '送信のあとは、`parseForm`が返す`state.rows`の行数で描画します。JavaScriptが無い状態で送り直しても、行数は変わりません。',
              en: 'After a submission, it renders the count `parseForm` returns in `state.rows`. A retry without JavaScript keeps the same rows.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '行数は送信された添字から数えます。ただし`max`より多くは数えず、`max`が無くても決まった上限で止めます。大きな添字を偽って送られても、サーバーが大きな配列を作ることはありません。',
              en: 'The count is read from the submitted indexes and capped at `max`, or at a fixed ceiling without one. A forged large index cannot make the server allocate a large array.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="scalar"
        title={text({ ja: '文字列の配列', en: 'Arrays of strings' })}
      >
        <CodeBlock
          code={SCALAR}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="tags-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`field.list(field.string())`のような値の配列では、行の中にフィールド名がありません。行の入力欄は`row.field`で、`name`は`tags[0]`になります。',
              en: 'In a list of plain values such as `field.list(field.string())`, a row has no field name of its own. Its one field is `row.field`, and its `name` is `tags[0]`.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '選択肢の配列（`field.list(field.enum([…]))`）は繰り返し行にはなりません。チェックボックスの集まりを1つのフィールドとして扱います。詳しくは',
                en: 'A list of an enum (`field.list(field.enum([…]))`) does not become rows. It is a checkbox group, handled as one field. See ',
              })}
            </Rich>
            <PageLink path="/:locale/form/field-types" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="limits"
        title={text({ ja: '扱えない形', en: 'Unsupported shapes' })}
      >
        <p>
          <Rich>
            {text({
              ja: '行の中にさらに行を入れる形は、型チェックを通ります。`defineForm`が`is a list inside a repeated row, which no form can submit`というエラーにします。行の中のチェックボックスの集まりは、行の1つの欄なので使えます。',
              en: 'A list inside a repeated row passes type checking, and `defineForm` throws on it (`is a list inside a repeated row, which no form can submit`). A checkbox group inside a row is fine: it is one field of the row.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`sameAs`などのルールは、行の中の入力欄には宣言できません。行の入力欄の検証は、その欄の宣言に書きます。宣言で書けない検証は、Server Actionの中で確かめます。',
              en: 'Rules such as `sameAs` cannot name a field inside a row. Write a row field’s checks in its declaration, and anything a declaration cannot say in the Server Action.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
