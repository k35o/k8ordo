import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../../components/api-entry';
import { CodeBlock } from '../../../../../components/code-block';
import { DocPage } from '../../../../../components/doc-page';
import { PageLink } from '../../../../../components/page-link';
import { Rich } from '../../../../../components/rich';

import styles from '../../../../../styles/pages/form/reference/client.module.css';
const FROM = '@k8ordo/form';

const USE_FORM_EXAMPLE = `const [state, formAction] = useActionState(createTalk, {});
const form = useForm(prepared, { state });
const { title } = form.fields;

<form {...form.props} action={formAction}>
  <input {...title.props} />
  {title.error !== undefined && <p>{title.error}</p>}
</form>`;

const ARRAY_EXAMPLE = `const { items } = form.fields;

{items.rows.map((row) => (
  <div key={row.key}>
    <input {...row.fields.name.props} />
    {items.canRemove && (
      <button onClick={row.remove} type="button">
        Remove
      </button>
    )}
  </div>
))}
{items.canAdd && (
  <button onClick={items.add} type="button">
    Add a row
  </button>
)}`;

const ASYNC_EXAMPLE = `const form = useForm(prepared, {
  checks: { slug: checkSlugAvailable },
});
const { slug } = form.fields;

<input {...slug.props} />
<button disabled={slug.isChecking} type="submit">Save</button>`;

const HIDDEN_EXAMPLE = `<Editor onChange={setBody} value={body} />
<HiddenValue {...form.fields.body.hidden} value={body} />`;

export default function FormReferenceClientPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'Client Componentで使う、`@k8ordo/form`のフックとコンポーネント、型の一覧です。定義を作る関数とサーバーで呼ぶ関数は、「サーバーAPI」のページにあります。',
        en: 'The hooks, components and types of `@k8ordo/form` used in Client Components. The functions that build the definition and the ones called on the server are on the Server API page.',
      })}
      path="/:locale/form/reference/client"
    >
      <ApiEntry
        caveats={[
          text({
            ja: '入力された値はReactのstateに保存せず、DOMから読みます。キー入力のたびに再描画されることはありません。',
            en: 'Typed values are read from the DOM and never copied into React state, so typing does not re-render.',
          }),
          text({
            ja: '展開したあとに自分の`onSubmit`を書くと、`props.onSubmit`が上書きされます。自分の処理の中から`form.props.onSubmit(event)`を呼んでください。',
            en: 'An `onSubmit` written after the spread replaces `props.onSubmit`. Call `form.props.onSubmit(event)` from your own handler.',
          }),
          text({
            ja: '`noValidate`はマウント時にJavaScriptで付け、サーバーが返すHTMLには含めません。JavaScriptを読み込むまでは、ブラウザが入力を検証します。',
            en: '`noValidate` is set from JavaScript on mount and is not in the HTML the server returns. Until JavaScript loads, the browser validates the input itself.',
          }),
          text({
            ja: '新しい`state`を受け取ると、エラーのある箇所のうち画面上で最初のものへフォーカスを移します。対象は、検証に失敗した入力欄と、`formError`や配列のエラーを表示する要素です。`state`は中身と`token`で見分けるので、手で作るときは`token`も変えます。',
            en: 'When a new `state` arrives, focus moves to the first failure in page order: a failed control, or the element showing `formError` or an array’s error, whichever comes first. States are told apart by their content and `token`, so a state built by hand needs a new `token`.',
          }),
        ]}
        fields={[
          {
            name: 'props',
            type: '{ onSubmit, onBlur, onInput, onReset, ref }',
            description: text({
              ja: '`<form>`に展開するイベントハンドラと`ref`。ほかの要素には付けません。',
              en: 'The event handlers and `ref` to spread onto the `<form>`. Do not put them on any other element.',
            }),
          },
          {
            name: 'fields',
            type: 'FieldsOf<Definition>',
            description: text({
              ja: '入力欄ごとの表示を、宣言と同じ形で持ちます。欄は`FieldView`、`field.object()`は中の欄を持つ入れ子（`form.fields.user.email`）、繰り返し行は`ArrayView`です。定義に無い名前を読むとエラーになります。',
              en: 'What each control shows, shaped as the declaration: a field is a `FieldView`, a `field.object()` nests its own fields (`form.fields.user.email`), and repeated rows are an `ArrayView`. Reading a name the definition lacks throws.',
            }),
          },
          {
            name: 'formError',
            type: 'FormErrorView',
            description: text({
              ja: 'どの入力欄にも属さないエラーと、それを表示する要素に展開するprops。',
              en: 'The error that belongs to no field, with the props for the element that shows it.',
            }),
          },
          {
            name: 'isDirty',
            type: 'boolean',
            description: text({
              ja: 'どれかの入力欄の値が描画したときから変わっていれば`true`。行の追加や削除も含みます。',
              en: '`true` once any control differs from the value it was rendered with. Adding or removing a row counts too.',
            }),
          },
          {
            name: 'revalidate',
            type: '(control) => void',
            description: text({
              ja: '入力欄の検証の結果を読み直し、入力欄から離れたときと同じように文言を表示します。アプリが自分で`setCustomValidity`を呼んだ入力欄に使います。',
              en: 'Reads a control’s validity again and shows its message, as leaving the control does. Use it on a control the application calls `setCustomValidity` on itself.',
            }),
          },
        ]}
        from={FROM}
        id="use-form"
        name="useForm"
        params={[
          {
            name: 'prepared',
            type: 'PreparedForm<Definition>',
            description: text({
              ja: 'Server Componentで`prepareForm`を呼んだ結果。propsで受け取ったものをそのまま渡します。',
              en: 'The result of calling `prepareForm` in a Server Component, passed down as props.',
            }),
          },
          {
            name: 'options.state',
            type: 'FormState',
            description: text({
              ja: 'Server Actionが返した`FormState`。`useActionState`が返す1つ目の値です。アクションの無いGETのフォームでは省きます。',
              en: 'The `FormState` the Server Action returned, which is the first value `useActionState` returns. Leave it out for a GET form that has no action.',
            }),
          },
          {
            name: 'options.checks',
            type: 'ChecksOf<Definition>',
            description: text({
              ja: 'サーバーへの問い合わせを、宣言と同じ形で欄ごとに書きます（`{ slug: checkSlugAvailable }`）。繰り返し行の中の欄には付けられません。',
              en: 'Checks that ask the server, one per field, shaped as the declaration (`{ slug: checkSlugAvailable }`). A field inside repeated rows takes none.',
            }),
          },
        ]}
        returns={{
          type: 'UseFormReturn<Definition>',
          description: text({
            ja: '`<form>`に展開する`props`と、入力欄ごとの表示を宣言と同じ形で持つ`fields`。',
            en: 'The `props` to spread onto the `<form>`, and `fields`, what each control shows, shaped as the declaration.',
          }),
        }}
        signature="useForm(prepared: PreparedForm<Definition>, options?: UseFormOptions<Definition>): UseFormReturn<Definition>"
        summary={text({
          ja: '`prepareForm`が作った入力欄の情報を、`<form>`とその中の入力欄に結び付けます。',
          en: 'Connects the fields `prepareForm` derived to a `<form>` and the controls inside it.',
        })}
      >
        <CodeBlock code={USE_FORM_EXAMPLE} lang="tsx" title="talk-form.tsx" />
        <p className={styles.example}>
          <Rich>
            {text({ ja: '作り方の流れは', en: 'For the whole flow, see ' })}
          </Rich>
          <PageLink path="/:locale/form/get-started" />
          <Rich>
            {text({
              ja: 'を見てください。エラーの表示は',
              en: '. For how errors are shown, see ',
            })}
          </Rich>
          <PageLink path="/:locale/form/errors" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'サーバーのエラーは、その入力欄を書き換えるまで残ります。ブラウザの検証のエラーがあれば、そちらを優先します。',
            en: 'A server error stays until the control is edited. An error from the browser’s check takes precedence over it.',
          }),
          text({
            ja: '`props`の型は、宣言の種類で決まります。`field.number()`と`field.integer()`は`NumberInput`（`min`と`max`は数）、`field.boolean()`は`CheckboxInput`、`field.file()`は`FileInput`（`defaultValue`は無い）、`field.list(field.enum())`は`CheckboxGroupInput`（`defaultValue`は選ばれていた値の配列）です。文字列の種類、`field.enum()`、日付と時刻の欄は`FieldInput`です。',
            en: 'The type of `props` follows the declaration’s kind: `NumberInput` for `field.number()` and `field.integer()` (numeric `min` and `max`), `CheckboxInput` for `field.boolean()`, `FileInput` for `field.file()` (no `defaultValue`), and `CheckboxGroupInput` for `field.list(field.enum())` (`defaultValue` is the array of checked options). The text kinds, `field.enum()`, and the date and time kinds get `FieldInput`.',
          }),
          text({
            ja: "`CheckboxInput`には、いつも`value: 'true'`が入ります。チェックしたときに送る文字列です。",
            en: "`CheckboxInput` always carries `value: 'true'`, the string a checked box submits.",
          }),
        ]}
        fields={[
          {
            name: 'props',
            type: 'Props',
            description: text({
              ja: '入力欄に展開する属性。`name`や`type`、`required`などです。送信に失敗したあとは、送った値が`defaultValue`に入ります。',
              en: 'The attributes to spread onto the control: `name`, `type`, `required` and the like. After a failed submission, the submitted value is in `defaultValue`.',
            }),
          },
          {
            name: 'hidden',
            type: '{ name: string }',
            description: text({
              ja: 'その欄が送信に使う名前。`<input name>`を描画しないコンポーネントの値を送るとき、`HiddenValue`に展開します。',
              en: 'The name the field submits under. Spread it onto `HiddenValue` to submit the value of a component that renders no `<input name>`.',
            }),
          },
          {
            name: 'error',
            type: 'string | undefined',
            description: text({
              ja: 'いま表示するエラー文言。ブラウザの検証かサーバーの検証の結果です。無ければ`undefined`です。',
              en: 'The error message to show now, from the browser’s check or from the server. `undefined` when there is none.',
            }),
          },
          {
            name: 'invalid',
            type: 'boolean',
            description: text({
              ja: '`error`があるときに`true`。`aria-invalid`などに渡します。',
              en: '`true` while there is an `error`. Pass it to `aria-invalid` and the like.',
            }),
          },
          {
            name: 'required',
            type: 'boolean',
            description: text({
              ja: '宣言に`required: true`があるとき、チェックボックスの集まりなら`min`が1以上のときに`true`。ラベルに必須の印を付けるのに使います。',
              en: '`true` when the declaration has `required: true`, or for a checkbox group when its `min` is 1 or more. Use it for the label’s required marker.',
            }),
          },
          {
            name: 'isChecking',
            type: 'boolean',
            description: text({
              ja: '`checks`に書いた問い合わせの結果を待っている間は`true`。送信ボタンを無効にするのに使います。',
              en: '`true` while the result of the field’s check in `checks` is pending. Use it to disable the submit button.',
            }),
          },
        ]}
        from={FROM}
        id="field-view"
        name="FieldView"
        signature={`type FieldView<Props = FieldInput> = {
  props: Props;
  hidden: { name: string };
  error: string | undefined;
  invalid: boolean;
  required: boolean;
  isChecking: boolean;
};`}
        summary={text({
          ja: '`form.fields`の中の、1つの入力欄の表示に使う値です。',
          en: 'What `form.fields` holds for one control.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'rows',
            type: 'RowView<Definition, Path>[]',
            description: text({
              ja: 'いま表示している行。1行ずつが`RowView`です。',
              en: 'The rows on screen, one `RowView` each.',
            }),
          },
          {
            name: 'add',
            type: '() => void',
            description: text({
              ja: '末尾に行を1つ追加します。',
              en: 'Adds a row at the end.',
            }),
          },
          {
            name: 'canAdd',
            type: 'boolean',
            description: text({
              ja: '行数が`field.list()`の`max`より少なければ`true`。',
              en: '`true` while there are fewer rows than the list’s `max`.',
            }),
          },
          {
            name: 'canRemove',
            type: 'boolean',
            description: text({
              ja: '行数が`field.list()`の`min`より多ければ`true`。',
              en: '`true` while there are more rows than the list’s `min`.',
            }),
          },
          {
            name: 'error',
            type: 'string | undefined',
            description: text({
              ja: '配列そのもののエラー。行数が`min`や`max`に合わないときに入り、文言はリストの`tooFew`と`tooMany`です。行の入力欄には表示されません。',
              en: 'The error about the array itself, such as too many or too few rows, worded as the list’s `tooFew` and `tooMany`. No row’s control shows it.',
            }),
          },
          {
            name: 'errorProps',
            type: '{ id: string; tabIndex: -1 }',
            description: text({
              ja: '`error`を表示する要素に展開する`id`と`tabIndex={-1}`。送信に失敗したとき、この要素にフォーカスを移せるようにします。',
              en: 'The `id` and `tabIndex={-1}` to spread onto the element that shows `error`, so focus can move to it after a failed submission.',
            }),
          },
        ]}
        from={FROM}
        id="array-view"
        name="ArrayView"
        signature={`type ArrayView<
  Definition extends FormDefinition,
  Path extends array paths of Definition,
> = {
  rows: RowView<Definition, Path>[];
  add: () => void;
  canAdd: boolean;
  canRemove: boolean;
  error: string | undefined;
  errorProps: { id: string; tabIndex: -1 };
};`}
        summary={text({
          ja: '`form.fields`の中の、繰り返し行の表示に使う値です。',
          en: 'What `form.fields` holds for repeated rows.',
        })}
      >
        <CodeBlock code={ARRAY_EXAMPLE} lang="tsx" title="order-form.tsx" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: '行の中のキーも、`form.fields`と同じく型で確かめます。`row.fields.nmae`のような書き間違いは、ビルドのエラーになります。',
            en: 'A key within a row is checked by the types, as in `form.fields`: a typo such as `row.fields.nmae` fails the build.',
          }),
          text({
            ja: "行全体を子のコンポーネントに渡すときは、propsの型を`RowView<typeof orderForm, 'items'>`と書きます。型引数は`defineForm`の定義と、配列のパスです。省くと型のエラーになります。`ArrayView`と`DerivedArray`も同じ型引数を取ります。",
            en: "A child component that takes a whole row types its prop as `RowView<typeof orderForm, 'items'>`: the `defineForm` definition, then the array’s path. Leaving them out is a type error. `ArrayView` and `DerivedArray` take the same type arguments.",
          }),
        ]}
        fields={[
          {
            name: 'key',
            type: 'string',
            description: text({
              ja: '行を見分ける値で、`key`に渡します。行を削除しても、ほかの行の`key`は変わりません。',
              en: 'The row’s identity, for `key`. Removing a row does not change the other rows’ keys.',
            }),
          },
          {
            name: 'index',
            type: 'number',
            description: text({
              ja: 'いまの位置。0から数えます。',
              en: 'The row’s current position, counted from 0.',
            }),
          },
          {
            name: 'fields',
            type: '{ [itemKey]: FieldView<props of itemKey> }',
            description: text({
              ja: '`field.object()`の行の、入力欄ごとの`FieldView`。`props`の型は、`form.fields`と同じく入力欄の種類で決まります。`name`は`items[0].name`の形になります。',
              en: 'The `FieldView` of each field in a row of a `field.object()`. Each `props` is typed by the control, as in `form.fields`. Its `name` has the form `items[0].name`.',
            }),
          },
          {
            name: 'field',
            type: 'FieldView<props of the item>',
            description: text({
              ja: '文字列などの配列の行の、ただ1つの入力欄の`FieldView`。`name`は`tags[0]`の形になります。',
              en: 'The one field of a row in a list of scalars, such as strings. Its `name` has the form `tags[0]`.',
            }),
          },
          {
            name: 'remove',
            type: '() => void',
            description: text({
              ja: 'この行を削除します。',
              en: 'Removes this row.',
            }),
          },
        ]}
        from={FROM}
        id="row-view"
        name="RowView"
        signature={`type RowView<
  Definition extends FormDefinition,
  Path extends array paths of Definition,
> = {
  key: string;
  index: number;
  remove: () => void;
} & (
  | { fields: { [Key in keys of one row of Path]: FieldView<props of Key> } }
  | { field: FieldView<props of one row of Path> }
);`}
        summary={text({ ja: '繰り返し行の1行です。', en: 'One repeated row.' })}
      />

      <ApiEntry
        fields={[
          {
            name: 'message',
            type: 'string | undefined',
            description: text({
              ja: '`state.formError`の文言。無ければ`undefined`。',
              en: 'The text of `state.formError`, or `undefined` when there is none.',
            }),
          },
          {
            name: 'props',
            type: '{ id: string; tabIndex: -1 }',
            description: text({
              ja: '文言を表示する要素に展開する`id`と`tabIndex={-1}`。送信に失敗したとき、この要素にフォーカスを移せるようにします。',
              en: 'The `id` and `tabIndex={-1}` to spread onto the element that shows the message, so focus can move to it after a failed submission.',
            }),
          },
        ]}
        from={FROM}
        id="form-error-view"
        name="FormErrorView"
        signature={`type FormErrorView = {
  message: string | undefined;
  props: { id: string; tabIndex: -1 };
};`}
        summary={text({
          ja: '`form.formError`の型です。Server Actionが返した`formError`のように、どの入力欄にも属さないエラーを持ちます。',
          en: 'The type of `form.formError`: an error that belongs to no field, such as the `formError` a Server Action returned.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '返された文言は`setCustomValidity`で入力欄に設定され、ほかのエラーと同じく`error`に入ります。',
            en: 'The returned message is applied with `setCustomValidity`, so it shows in the same `error` as every other message.',
          }),
          text({
            ja: '結果が前後して返っても、最後に問い合わせた値の結果だけを使います。最後に結果を受け取った値のまま入力欄を離れても、問い合わせ直しません。',
            en: 'When results arrive out of order, only the result for the latest value is used. Leaving the control with the value of the last result does not ask again.',
          }),
          text({
            ja: '入力欄を空にして離れると、前の結果は消えます。関数が失敗したときは何も付けず、送信後のサーバーの検証に任せます。失敗したときのエラーは`reportError`でブラウザに報告します。',
            en: 'Emptying the control and leaving it clears the last result. When the function rejects, nothing is applied, and the server checks the submission. What it rejected with is reported to the browser with `reportError`.',
          }),
        ]}
        from={FROM}
        id="field-check"
        name="FieldCheck"
        signature={`type FieldCheck = (value: string) => Promise<string | undefined>;

useForm(prepared, { checks: { [path]: FieldCheck } })`}
        summary={text({
          ja: '`useForm`の`checks`に書くと、入力欄から離れたときにその値をサーバーに問い合わせます。名前がすでに使われていないかなど、サーバーにしか分からない検証に使います。値を受け取り、表示する文言を返す関数で、問題が無ければ`undefined`を返します。Server Actionをそのまま渡せます。問い合わせるのはフォームの`onBlur`です。',
          en: 'Written in `useForm`’s `checks`, it asks the server about a control’s value when the person leaves it. Use it for a check only the server can answer, such as whether a name is already taken. It takes the value and resolves to the message to show, or to `undefined` when the value is fine; a Server Action can be passed as it is. The form’s own `onBlur` asks.',
        })}
      >
        <CodeBlock code={ASYNC_EXAMPLE} lang="tsx" title="slug-field.tsx" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: '値が変わるたびに`input`イベントを発火するので、複数の入力欄にまたがるルールや`isDirty`がキー入力と同じように反応します。',
            en: 'It fires an `input` event on every change, so cross-field rules and `isDirty` react to it like a keystroke.',
          }),
          text({
            ja: 'リセットしても値は戻りません。値は呼び出し側のstateなので、そちらも戻してください。',
            en: 'A reset does not restore the value. It is the caller’s state, so reset that too.',
          }),
        ]}
        from={FROM}
        id="hidden-value"
        name="HiddenValue"
        params={[
          {
            name: '...field.hidden',
            type: '{ name: string }',
            description: text({
              ja: '送信するときの名前。その欄の`hidden`を展開します。',
              en: 'The name to submit under: spread the field’s `hidden`.',
            }),
          },
          {
            name: 'value',
            type: 'string',
            description: text({
              ja: '送信する値。コンポーネントのstateをそのまま渡します。',
              en: 'The value to submit: the component’s state, as it is.',
            }),
          },
        ]}
        signature="<HiddenValue {...field.hidden} value={string} />"
        summary={text({
          ja: '`<input name>`を描画しないコンポーネントの値を、フォームの送信に含めます。リッチテキストエディタなどに使います。',
          en: 'Includes the value of a component that renders no `<input name>`, such as a rich text editor, in the form’s submission.',
        })}
      >
        <CodeBlock code={HIDDEN_EXAMPLE} lang="tsx" title="post-form.tsx" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: '型引数は、`defineForm`の定義を1つ取ります。propsの型は`PreparedForm<typeof talkForm>`と書き、`form.fields`の形と各欄の`props`の型は定義から決まります。`useForm`の戻り値の型も、同じく`UseFormReturn<typeof talkForm>`と書きます。',
            en: 'Its one type argument is the `defineForm` definition. Type a prop as `PreparedForm<typeof talkForm>`, and the shape of `form.fields` and each field’s `props` type follow the definition. `useForm`’s return type is written the same way: `UseFormReturn<typeof talkForm>`.',
          }),
          text({
            ja: 'フォームの定義をまたいで使うコードは、型引数を`<Definition extends FormDefinition>`と書き、`PreparedForm<Definition>`と`UseFormReturn<Definition>`を使います。',
            en: 'Code generic over the form takes `<Definition extends FormDefinition>` and uses `PreparedForm<Definition>` and `UseFormReturn<Definition>`.',
          }),
        ]}
        fields={[
          {
            name: 'fields',
            type: '{ [path]: DerivedField<Input> }',
            description: text({
              ja: 'パスごとのフィールドの情報。入力欄の属性と、検証ごとの文言を持ちます。',
              en: 'Each field by path, with the control’s attributes and a message per check.',
            }),
          },
          {
            name: 'arrays',
            type: '{ [path]: DerivedArray<Definition, path> }',
            description: text({
              ja: 'パスごとの繰り返し行の情報。行数の上限と下限、1行分の入力欄を持ちます。',
              en: 'Each array of rows by path, with its row bounds and the fields of one row.',
            }),
          },
          {
            name: 'rules',
            type: 'DerivedRule[]',
            description: text({
              ja: '`defineForm`で宣言した、複数の入力欄にまたがるルールと、チェックボックスの集まりの`min`と`max`から作るルール。文言は`prepareForm`を呼んだ時点で決まっています。',
              en: 'The cross-field rules declared with `defineForm`, and the rules derived from a checkbox group’s `min` and `max`. Their messages are fixed when `prepareForm` runs.',
            }),
          },
        ]}
        from={FROM}
        id="form-fields"
        name="PreparedForm"
        signature={`type PreparedForm<Definition extends FormDefinition> = {
  fields: { [Path in field paths of Definition]: DerivedField<input of Path> };
  arrays: { [Path in array paths of Definition]: DerivedArray<Definition, Path> };
  rules: DerivedRule[];
};`}
        summary={text({
          ja: '`prepareForm`が返し、`useForm`が受け取る値の型です。中身はJSONなので、Server Componentからpropsで渡せます。',
          en: 'The type of what `prepareForm` returns and `useForm` takes. It is plain JSON, so a Server Component can pass it as props.',
        })}
      />
    </DocPage>
  );
}
