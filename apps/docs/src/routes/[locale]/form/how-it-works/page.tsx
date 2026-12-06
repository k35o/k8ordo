import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Rich } from '../../../../components/rich';
import * as m from '../../../../messages';

const t = m.formHowItWorks;

const SHAPE = `server   prepareForm(talkForm)         → { fields, arrays, rules }
           ↓ props (JSON)
client   useForm(prepared, { state })  → props for <form>, form.fields
           ↓ submit
server   parseForm(talkForm, data)     → typed data, or errors per field`;

const EMPTY = `bio: field.string(),
// bio.props → { name: 'bio' }

title: field.string({ required: true, maxLength: 120 }),
// title.props → { name: 'title', required: true, maxLength: 120 }

age: field.integer(),
// age.props → { name: 'age', type: 'number', step: 1 }`;

export default function FormHowItWorksPage() {
  return (
    <DocPage introduction={t.introduction} path="/:locale/form/how-it-works">
      <DocSection id="shape" title={t.shapeTitle}>
        <CodeBlock code={SHAPE} lang="text" />
        <p>
          <Rich>{t.shapeServer()}</Rich>
        </p>
        <p>
          <Rich>{t.shapeBundle()}</Rich>
        </p>
        <p>
          <Rich>{t.shapeWhenBefore()}</Rich>
          <LocaleAnchor path="/:locale/form/errors">
            {m.form.navErrors()}
          </LocaleAnchor>
          <Rich>{t.shapeWhenAfter()}</Rich>
        </p>
      </DocSection>

      <DocSection id="dom" title={t.domTitle}>
        <p>
          <Rich>{t.domIntro()}</Rich>
        </p>
        <ul>
          {[
            t.domMessages,
            t.domServerErrors,
            t.domRows,
            t.domDirty,
            t.domBaseline,
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>{t.domWhy()}</Rich>
        </p>
      </DocSection>

      <DocSection id="no-js" title={t.noJsTitle}>
        <p>
          <Rich>{t.noJsAttributes()}</Rich>
        </p>
        <p>
          <Rich>{t.noJsNoValidate()}</Rich>
        </p>
        <p>
          <Rich>{t.noJsEcho()}</Rich>
        </p>
      </DocSection>

      <DocSection id="wording" title={t.wordingTitle}>
        <p>
          <Rich>{t.wordingProbe()}</Rich>
        </p>
        <p>
          <Rich>{t.wordingSame()}</Rich>
        </p>
      </DocSection>

      <DocSection id="required" title={t.requiredTitle}>
        <CodeBlock
          code={EMPTY}
          lang="ts"
          marks={{ 2: 'highlight', 8: 'highlight' }}
        />
        <p>
          <Rich>{t.requiredRule()}</Rich>
        </p>
        <p>
          <Rich>{t.requiredExample()}</Rich>
        </p>
        <p>
          <Rich>{t.requiredEmptyBefore()}</Rich>
          <LocaleAnchor path="/:locale/form/reference/schema">
            {m.form.navReferenceSchema()}
          </LocaleAnchor>
          <Rich>{t.requiredEmptyAfter()}</Rich>
        </p>
      </DocSection>

      <DocSection id="dropped" title={t.droppedTitle}>
        <p>
          <Rich>{t.droppedNone()}</Rich>
        </p>
        <p>
          <Rich>{t.droppedRowGroup()}</Rich>
        </p>
        <p>
          <Rich>{t.droppedRulesBefore()}</Rich>
          <LocaleAnchor path="/:locale/form/rules">
            {m.form.navRules()}
          </LocaleAnchor>
          <Rich>{t.droppedRulesAfter()}</Rich>
        </p>
      </DocSection>

      <DocSection id="refuse" title={t.refuseTitle}>
        <p>
          <Rich>{t.refuseShapes()}</Rich>
        </p>
        <p>
          <Rich>{t.refuseWhen()}</Rich>
        </p>
        <p>
          <Rich>{t.refuseListBefore()}</Rich>
          <LocaleAnchor path="/:locale/form/reference/schema">
            {m.form.navReferenceSchema()}
          </LocaleAnchor>
          <Rich>{t.refuseListAfter()}</Rich>
        </p>
      </DocSection>

      <DocSection id="guarantees" title={t.guaranteesTitle}>
        <ul>
          {[
            t.guaranteeClient,
            t.guaranteeTyping,
            t.guaranteeNoJs,
            t.guaranteeEcho,
            t.guaranteeWording,
            t.guaranteeRequired,
            t.guaranteeServerReads,
            t.guaranteeRefuse,
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="non-guarantees" title={t.nonGuaranteesTitle}>
        <ul>
          {[
            t.nonGuaranteeAction,
            t.nonGuaranteeBeforeJs,
            t.nonGuaranteeFileType,
            t.nonGuaranteeFile,
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>
    </DocPage>
  );
}
