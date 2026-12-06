import { ApiEntry } from '../../../../../components/api-entry';
import { CodeBlock } from '../../../../../components/code-block';
import { DocPage } from '../../../../../components/doc-page';
import { LocaleAnchor } from '../../../../../components/locale-anchor';
import { Rich } from '../../../../../components/rich';
import * as m from '../../../../../messages';

import styles from '../../../../../styles/pages/form/reference/client.module.css';

const t = m.formReferenceClient;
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
      introduction={t.introduction}
      path="/:locale/form/reference/client"
    >
      <ApiEntry
        caveats={t.formHookCaveats}
        fields={[
          {
            name: 'props',
            type: '{ onSubmit, onBlur, onInput, onReset, ref }',
            description: t.formHookProps,
          },
          {
            name: 'fields',
            type: 'FieldsOf<Definition>',
            description: t.formHookFieldsTree,
          },
          {
            name: 'formError',
            type: 'FormErrorView',
            description: t.formHookFormError,
          },
          { name: 'isDirty', type: 'boolean', description: t.formHookIsDirty },
          {
            name: 'revalidate',
            type: '(control) => void',
            description: t.formHookRevalidate,
          },
        ]}
        from={FROM}
        id="use-form"
        name="useForm"
        params={[
          {
            name: 'prepared',
            type: 'PreparedForm<Definition>',
            description: t.formHookFields,
          },
          {
            name: 'options.state',
            type: 'FormState',
            description: t.formHookState,
          },
          {
            name: 'options.checks',
            type: 'ChecksOf<Definition>',
            description: t.formHookChecks,
          },
        ]}
        returns={{
          type: 'UseFormReturn<Definition>',
          description: t.formHookReturns,
        }}
        signature="useForm(prepared: PreparedForm<Definition>, options?: UseFormOptions<Definition>): UseFormReturn<Definition>"
        summary={t.formHookSummary}
      >
        <CodeBlock code={USE_FORM_EXAMPLE} lang="tsx" title="talk-form.tsx" />
        <p className={styles.example}>
          <Rich>{t.formHookExampleFlow()}</Rich>
          <LocaleAnchor path="/:locale/form/get-started">
            {m.nav.getStarted()}
          </LocaleAnchor>
          <Rich>{t.formHookExampleErrors()}</Rich>
          <LocaleAnchor path="/:locale/form/errors">
            {m.form.navErrors()}
          </LocaleAnchor>
          <Rich>{t.formHookExampleEnd()}</Rich>
        </p>
      </ApiEntry>

      <ApiEntry
        caveats={t.fieldViewCaveats}
        fields={[
          { name: 'props', type: 'Props', description: t.fieldViewProps },
          {
            name: 'hidden',
            type: '{ name: string }',
            description: t.fieldViewHidden,
          },
          {
            name: 'error',
            type: 'string | undefined',
            description: t.fieldViewError,
          },
          { name: 'invalid', type: 'boolean', description: t.fieldViewInvalid },
          {
            name: 'required',
            type: 'boolean',
            description: t.fieldViewRequired,
          },
          {
            name: 'isChecking',
            type: 'boolean',
            description: t.asyncCheckIsChecking,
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
        summary={t.fieldViewSummary}
      />

      <ApiEntry
        fields={[
          {
            name: 'rows',
            type: 'RowView<Definition, Path>[]',
            description: t.arrayViewRows,
          },
          { name: 'add', type: '() => void', description: t.arrayViewAdd },
          { name: 'canAdd', type: 'boolean', description: t.arrayViewCanAdd },
          {
            name: 'canRemove',
            type: 'boolean',
            description: t.arrayViewCanRemove,
          },
          {
            name: 'error',
            type: 'string | undefined',
            description: t.arrayViewError,
          },
          {
            name: 'errorProps',
            type: '{ id: string; tabIndex: -1 }',
            description: t.arrayViewErrorProps,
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
        summary={t.arrayViewSummary}
      >
        <CodeBlock code={ARRAY_EXAMPLE} lang="tsx" title="order-form.tsx" />
      </ApiEntry>

      <ApiEntry
        caveats={t.rowViewCaveats}
        fields={[
          { name: 'key', type: 'string', description: t.rowViewKey },
          { name: 'index', type: 'number', description: t.rowViewIndex },
          {
            name: 'fields',
            type: '{ [itemKey]: FieldView<props of itemKey> }',
            description: t.rowViewFields,
          },
          {
            name: 'field',
            type: 'FieldView<props of the item>',
            description: t.rowViewField,
          },
          { name: 'remove', type: '() => void', description: t.rowViewRemove },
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
        summary={t.rowViewSummary}
      />

      <ApiEntry
        fields={[
          {
            name: 'message',
            type: 'string | undefined',
            description: t.formErrorViewMessage,
          },
          {
            name: 'props',
            type: '{ id: string; tabIndex: -1 }',
            description: t.formErrorViewProps,
          },
        ]}
        from={FROM}
        id="form-error-view"
        name="FormErrorView"
        signature={`type FormErrorView = {
  message: string | undefined;
  props: { id: string; tabIndex: -1 };
};`}
        summary={t.formErrorViewSummary}
      />

      <ApiEntry
        caveats={t.asyncCheckCaveats}
        from={FROM}
        id="field-check"
        name="FieldCheck"
        signature={`type FieldCheck = (value: string) => Promise<string | undefined>;

useForm(prepared, { checks: { [path]: FieldCheck } })`}
        summary={t.asyncCheckSummary}
      >
        <CodeBlock code={ASYNC_EXAMPLE} lang="tsx" title="slug-field.tsx" />
      </ApiEntry>

      <ApiEntry
        caveats={t.hiddenValueCaveats}
        from={FROM}
        id="hidden-value"
        name="HiddenValue"
        params={[
          {
            name: '...field.hidden',
            type: '{ name: string }',
            description: t.hiddenValueName,
          },
          { name: 'value', type: 'string', description: t.hiddenValueValue },
        ]}
        signature="<HiddenValue {...field.hidden} value={string} />"
        summary={t.hiddenValueSummary}
      >
        <CodeBlock code={HIDDEN_EXAMPLE} lang="tsx" title="post-form.tsx" />
      </ApiEntry>

      <ApiEntry
        caveats={t.formFieldsTypeCaveats}
        fields={[
          {
            name: 'fields',
            type: '{ [path]: DerivedField<Input> }',
            description: t.formFieldsTypeFields,
          },
          {
            name: 'arrays',
            type: '{ [path]: DerivedArray<Definition, path> }',
            description: t.formFieldsTypeArrays,
          },
          {
            name: 'rules',
            type: 'DerivedRule[]',
            description: t.formFieldsTypeRules,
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
        summary={t.formFieldsTypeSummary}
      />
    </DocPage>
  );
}
