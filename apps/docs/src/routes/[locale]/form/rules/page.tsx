import { prepareForm } from '@k8ordo/form/server';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { reviewForm } from '../../../../demos/form/rules/review-definition';
import { ReviewDemo } from '../../../../demos/form/rules/review-demo';
import * as m from '../../../../messages';

const t = m.formRules;

const DECLARE = `export const signup = defineForm({
  fields: {
    password: field.password({ required: true, minLength: 8 }),
    confirm: field.password({ required: true }),
  },
  rules: [sameAs('confirm', 'password', 'The passwords do not match')],
});

prepareForm(signup);
parseForm(signup, formData);`;

const KINDS = `defineForm({
  fields: { … },
  rules: [
    sameAs('confirm', 'password', 'The passwords do not match'),
    requiredWhen('reason', 'status', 'rejected', 'Give a reason'),
  ],
});`;

const GROUP_COUNT = `topics: field.list(field.enum(['css', 'react', 'a11y']), {
  min: 2,
  messages: { tooFew: 'Pick at least two' },
}),`;

const LOCALE = `import { companyRequired, mismatch } from '../messages/signup';

export const signup = defineForm({
  fields: { … },
  rules: [
    sameAs('confirm', 'password', mismatch),
    requiredWhen('company', 'plan', 'business', companyRequired),
  ],
});`;

const REFINE = `const parsed = parseForm(eventForm, formData);
if (!parsed.success) return parsed.state;

const { start, end } = parsed.data;
if (end < start) {
  return {
    ...parsed.state,
    errors: { end: 'The end comes before the start' },
  };
}`;

export default function FormRulesPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const reviewFields = prepareForm(reviewForm);

  return (
    <DocPage introduction={t.introduction} path="/:locale/form/rules">
      <DocSection id="declare" title={t.declareTitle}>
        <CodeBlock
          callouts={{ 6: t.declareRuleCallout(), 9: t.declarePassCallout() }}
          code={DECLARE}
          lang="ts"
          marks={{ 6: 'highlight' }}
        />
        <p>
          <Rich>{t.declareForm()}</Rich>
        </p>
        <p>
          <Rich>{t.declareData()}</Rich>
        </p>
        <p>
          <Rich>{t.declareTyped()}</Rich>
        </p>
      </DocSection>

      <DocSection id="kinds" title={t.kindsTitle}>
        <CodeBlock code={KINDS} lang="ts" />
        <ul>
          <li>
            <Rich>{t.kindSameAs()}</Rich>
          </li>
          <li>
            <Rich>{t.kindRequiredWhen()}</Rich>
          </li>
        </ul>
        <CodeBlock code={GROUP_COUNT} lang="ts" marks={{ 2: 'highlight' }} />
        <p>
          <Rich>{t.kindGroupCount()}</Rich>
        </p>
      </DocSection>

      <Playground
        description={t.demoDescription}
        id="demo"
        steps={t.demoSteps}
        title={t.demoTitle}
      >
        <ReviewDemo fields={reviewFields} />
      </Playground>

      <DocSection id="same" title={t.sameTitle}>
        <p>
          <Rich>{t.sameEvaluator()}</Rich>
        </p>
        <p>
          <Rich>{t.sameCustomValidity()}</Rich>
        </p>
        <p>
          <Rich>{t.sameOrder()}</Rich>
        </p>
      </DocSection>

      <DocSection id="locale" title={t.localeTitle}>
        <CodeBlock
          code={LOCALE}
          lang="ts"
          marks={{ 6: 'highlight', 7: 'highlight' }}
          title="src/lib/signup-definition.ts"
        />
        <p>
          <Rich>{t.localeFunction()}</Rich>
        </p>
        <p>
          <Rich>{t.localeWordsBefore()}</Rich>
          <LocaleAnchor path="/:locale/form/errors">
            {m.form.navErrors()}
          </LocaleAnchor>
          <Rich>{t.localeWordsAfter()}</Rich>
        </p>
      </DocSection>

      <DocSection id="refine" title={t.refineTitle}>
        <CodeBlock code={REFINE} lang="ts" marks={{ 8: 'highlight' }} />
        <p>
          <Rich>{t.refineServer()}</Rich>
        </p>
        <p>
          <Rich>{t.refineWhole()}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>{t.refinePitfall()}</Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
