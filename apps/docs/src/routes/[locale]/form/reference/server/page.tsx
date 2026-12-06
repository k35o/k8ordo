import { ApiEntry } from '../../../../../components/api-entry';
import { DocPage } from '../../../../../components/doc-page';
import * as m from '../../../../../messages';

const t = m.formReferenceServer;
const FROM_SERVER = '@k8ordo/form/server';
const FROM = '@k8ordo/form';
const FROM_I18N = '@k8ordo/form/i18n';

const RULE_PARAMS = {
  field: { name: 'field', type: 'FieldPath', description: t.ruleField },
  message: {
    name: 'message',
    type: 'string | (() => string)',
    description: t.ruleMessage,
  },
} as const;

const RULE_RETURNS = { type: 'Rule', description: t.ruleReturns } as const;

const FORM_STATE = [
  {
    name: 'errors',
    type: 'Record<string, string>',
    description: t.formStateErrors,
  },
  {
    name: 'values',
    type: 'Record<string, string | string[]>',
    description: t.formStateValues,
  },
  {
    name: 'rows',
    type: 'Record<string, number>',
    description: t.formStateRows,
  },
  { name: 'formError', type: 'string', description: t.formStateFormError },
  { name: 'token', type: 'string', description: t.formStateToken },
] as const;

export default function FormReferenceServerPage() {
  return (
    <DocPage
      introduction={t.introduction}
      path="/:locale/form/reference/server"
    >
      <ApiEntry
        caveats={t.formFieldsCaveats}
        from={FROM_SERVER}
        id="form-fields"
        name="prepareForm"
        params={[
          {
            name: 'definition',
            type: 'FormDefinition',
            description: t.formFieldsDefinition,
          },
          {
            name: 'options.values',
            type: 'Partial<ValuesOf<fields>>',
            description: t.formFieldsValues,
          },
        ]}
        returns={{
          type: 'PreparedForm<typeof definition>',
          description: t.formFieldsReturns,
        }}
        signature={`prepareForm(
  definition: FormDefinition,
  options?: { values?: Partial<ValuesOf<fields>> },
): PreparedForm<typeof definition>`}
        summary={t.formFieldsSummary}
      />

      <ApiEntry
        caveats={t.parseFormCaveats}
        from={FROM_SERVER}
        id="parse-form"
        name="parseForm"
        params={[
          {
            name: 'definition',
            type: 'FormDefinition',
            description: t.parseFormDefinition,
          },
          {
            name: 'formData',
            type: 'FormData',
            description: t.parseFormFormData,
          },
        ]}
        returns={{ type: 'ParseResult', description: t.parseFormReturns }}
        signature="parseForm(definition: FormDefinition, formData: FormData): ParseResult"
        summary={t.parseFormSummary}
      />

      <ApiEntry
        caveats={t.defineFormCaveats}
        from={FROM}
        id="define-form"
        name="defineForm"
        params={[
          {
            name: 'fields',
            type: 'Record<string, Field>',
            description: t.defineFormFields,
          },
          { name: 'rules', type: 'Rule[]', description: t.defineFormRules },
        ]}
        returns={{ type: 'FormDefinition', description: t.defineFormReturns }}
        signature="defineForm({ fields, rules }: { fields: Record<string, Field>; rules?: Rule[] }): FormDefinition"
        summary={t.defineFormSummary}
      />

      <ApiEntry
        from={FROM}
        id="same-as"
        name="sameAs"
        params={[
          RULE_PARAMS.field,
          { name: 'other', type: 'FieldPath', description: t.ruleOther },
          RULE_PARAMS.message,
        ]}
        returns={RULE_RETURNS}
        signature="sameAs(field: FieldPath, other: FieldPath, message: string | (() => string)): Rule"
        summary={t.sameAsSummary}
      />

      <ApiEntry
        from={FROM}
        id="required-when"
        name="requiredWhen"
        params={[
          RULE_PARAMS.field,
          { name: 'when', type: 'FieldPath', description: t.ruleWhen },
          { name: 'equals', type: 'string', description: t.ruleEquals },
          RULE_PARAMS.message,
        ]}
        returns={RULE_RETURNS}
        signature="requiredWhen(field: FieldPath, when: FieldPath, equals: string, message: string | (() => string)): Rule"
        summary={t.requiredWhenSummary}
      />

      <ApiEntry
        caveats={t.registerMessagesCaveats}
        from={FROM_I18N}
        id="register-messages"
        name="registerMessages"
        params={[
          {
            name: 'locale',
            type: 'RegisteredLocale',
            description: t.registerMessagesLocale,
          },
          {
            name: 'messages',
            type: 'Messages',
            description: t.registerMessagesMessages,
          },
        ]}
        signature="registerMessages(locale: RegisteredLocale, messages: Messages): void"
        summary={t.registerMessagesSummary}
      />

      <ApiEntry
        fields={FORM_STATE}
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
        summary={t.formStateSummary}
      />
    </DocPage>
  );
}
