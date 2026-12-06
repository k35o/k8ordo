import { prepareForm } from '@k8ordo/form/server';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { signupForm } from '../../../../demos/form/errors/signup-definition';
import { SignupDemo } from '../../../../demos/form/errors/signup-demo';
import * as m from '../../../../messages';

const t = m.formErrors;

const FIELD = `const { title } = form.fields;

<label htmlFor="title">Title</label>
<input {...title.props} aria-describedby="title-error" id="title" />
{title.error !== undefined && <p id="title-error">{title.error}</p>}`;

const WORDING = `title: field.string({
  required: true,
  maxLength: 120,
  messages: {
    valueMissing: 'Enter a title',
    tooLong: 'Keep it to 120 characters',
  },
}),`;

const WORDING_LOCALE = `import { titleMissing } from '../messages/talk';

export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      messages: { valueMissing: titleMissing },
    }),
  },
});`;

const REGISTER = `import { en, registerMessages } from '@k8ordo/form/i18n';
import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});

registerMessages('en', { ...en, valueMissing: () => 'Required.' });`;

const FORM_ERROR = `<form {...form.props} action={formAction}>
  {form.formError.message !== undefined && (
    <p {...form.formError.props}>{form.formError.message}</p>
  )}
  {/* fields */}
</form>`;

const SERVER = `export async function createTalk(
  _prev: FormState,
  formData: FormData,
) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  if (await titleExists(parsed.data.title)) {
    return {
      ...parsed.state,
      errors: { title: 'A talk with this title already exists' },
    };
  }

  await saveTalk(parsed.data);
  redirect(href('/talks'));
}`;

export default function FormErrorsPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const signupFields = prepareForm(signupForm);

  return (
    <DocPage introduction={t.introduction} path="/:locale/form/errors">
      <DocSection id="field" title={t.fieldTitle}>
        <CodeBlock
          callouts={{ 5: t.fieldCallout() }}
          code={FIELD}
          lang="tsx"
          marks={{ 5: 'highlight' }}
        />
        <p>
          <Rich>{t.fieldView()}</Rich>
        </p>
        <p>
          <Rich>{t.fieldWhen()}</Rich>
        </p>
        <p>
          <Rich>{t.fieldServer()}</Rich>
        </p>
      </DocSection>

      <DocSection id="wording" title={t.wordingTitle}>
        <CodeBlock
          code={WORDING}
          lang="ts"
          marks={{ 5: 'highlight', 6: 'highlight' }}
        />
        <p>
          <Rich>{t.wordingMessages()}</Rich>
        </p>
        <p>
          <Rich>{t.wordingBoth()}</Rich>
        </p>
      </DocSection>

      <DocSection id="translation" title={t.translationTitle}>
        <CodeBlock
          code={WORDING_LOCALE}
          lang="ts"
          marks={{ 7: 'highlight' }}
          title="src/lib/talk-definition.ts"
        />
        <p>
          <Rich>{t.translationFunction()}</Rich>
          <LocaleAnchor path="/:locale/i18n/messages">
            {m.i18n.navMessages()}
          </LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
        <p>
          <Rich>{t.translationRule()}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>{t.translationTop()}</Rich>
          </p>
        </Pitfall>
        <p>
          <Rich>{t.translationBuiltIn()}</Rich>
        </p>
        <CodeBlock
          code={REGISTER}
          lang="ts"
          marks={{ 11: 'highlight' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>{t.translationRegister()}</Rich>
        </p>
        <p>
          <Rich>{t.translationAction()}</Rich>
          <LocaleAnchor path="/:locale/i18n/routing">
            {m.i18n.navRouting()}
          </LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
      </DocSection>

      <DocSection id="focus" title={t.focusTitle}>
        <p>
          <Rich>{t.focusAuto()}</Rich>
        </p>
        <p>
          <Rich>{t.focusOrder()}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>{t.focusPitfall()}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="form-error" title={t.formErrorTitle}>
        <CodeBlock
          callouts={{ 3: t.formErrorCallout() }}
          code={FORM_ERROR}
          lang="tsx"
          marks={{ 3: 'highlight' }}
        />
        <p>
          <Rich>{t.formErrorWhere()}</Rich>
        </p>
        <p>
          <Rich>{t.formErrorProps()}</Rich>
        </p>
        <p>
          <Rich>{t.formErrorPlace()}</Rich>
        </p>
      </DocSection>

      <DocSection id="server" title={t.serverTitle}>
        <CodeBlock
          callouts={{ 11: t.serverCallout() }}
          code={SERVER}
          lang="ts"
          marks={{ 9: 'highlight', 10: 'highlight', 11: 'highlight' }}
          title="actions.ts"
        />
        <p>
          <Rich>{t.serverState()}</Rich>
        </p>
        <p>
          <Rich>{t.serverEcho()}</Rich>
        </p>
      </DocSection>

      <Playground
        description={t.demoDescription}
        id="demo"
        steps={t.demoSteps}
        title={t.demoTitle}
      >
        <SignupDemo fields={signupFields} />
      </Playground>
    </DocPage>
  );
}
