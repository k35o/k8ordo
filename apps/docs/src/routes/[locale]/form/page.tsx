import { prepareForm } from '@k8ordo/form/server';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';
import { Playground } from '../../../components/playground';
import { searchForm } from '../../../demos/form/demo-state';
import { FormDemo } from '../../../demos/form/form-demo';
import * as m from '../../../messages';

import styles from '../../../styles/pages/form.module.css';

const HERO_DEFINITION = `export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 120 }),
  },
});`;

const HERO_FORM = `const { title } = form.fields;

<input {...title.props} />`;

const HERO_HTML = `<input name="title" required maxlength="120">`;

const CLAIM_DEFINITION = `export default function NewTalkPage() {
  const { title } = prepareForm(talkForm).fields;

  title.props;
  // { name: 'title', required: true, maxLength: 120 }

  title.messages.tooLong;
  // 'Use 120 characters or fewer.'
  …
}`;

const CLAIM_SERVER = `export async function createTalk(
  _prev: FormState,
  formData: FormData,
) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  await insertTalk(parsed.data);
  redirect(href('/talks'));
}`;

export default function FormPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock
              code={HERO_DEFINITION}
              lang="ts"
              title="talk-definition.ts"
            />
            <CodeBlock code={HERO_FORM} lang="tsx" title="talk-form.tsx" />
            <CodeBlock code={HERO_HTML} lang="html" title="HTML" />
          </>
        }
        directory="form"
        install="@k8ordo/form @k8ordo/field"
        name="@k8ordo/form"
        tagline={m.form.tagline}
      />
      <LandingClaim
        body={m.form.claimSchemaBody}
        title={m.form.claimSchemaTitle}
      >
        <CodeBlock code={CLAIM_DEFINITION} lang="ts" title="page.tsx" />
      </LandingClaim>
      <LandingClaim body={m.form.claimNoJsBody} title={m.form.claimNoJsTitle}>
        <Playground
          description={m.form.demoDescription}
          id="demo"
          steps={m.form.demoSteps}
          title={m.form.demoTitle}
        >
          <FormDemo fields={prepareForm(searchForm)} />
        </Playground>
      </LandingClaim>
      <LandingClaim
        body={m.form.claimServerBody}
        title={m.form.claimServerTitle}
      >
        <CodeBlock code={CLAIM_SERVER} lang="ts" title="actions.ts" />
      </LandingClaim>
    </div>
  );
}
