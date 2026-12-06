import { prepareForm } from '@k8ordo/form/server';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { talkForm } from '../../../../demos/form/get-started/talk-definition';
import { TalkDemo } from '../../../../demos/form/get-started/talk-demo';
import * as m from '../../../../messages';

const t = m.formGetStarted;

const DEFINITION = `import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 120 }),
    eventUrl: field.url({
      required: true,
      messages: { typeMismatch: 'Enter the event URL' },
    }),
    minutes: field.integer({ required: true, min: 5, max: 60 }),
  },
});`;

const PAGE = `import { prepareForm } from '@k8ordo/form/server';

import { TalkForm } from '../../../components/talk-form';
import { createTalk } from '../../../lib/actions';
import { talkForm } from '../../../lib/talk-definition';

export default function NewTalkPage() {
  return <TalkForm action={createTalk} prepared={prepareForm(talkForm)} />;
}`;

const ACTION = `'use server';

import type { FormState } from '@k8ordo/form';
import { parseForm } from '@k8ordo/form/server';
import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

import { talkForm } from './talk-definition';
import { saveTalk } from './talks.server';

export async function createTalk(
  _prev: FormState,
  formData: FormData,
) {
  const parsed = parseForm(talkForm, formData);
  if (!parsed.success) return parsed.state;

  await saveTalk(parsed.data);
  redirect(href('/talks'));
}`;

const FORM = `'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm, FormState } from '@k8ordo/form';
import { useActionState } from 'react';

import type { talkForm } from '../lib/talk-definition';

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  prepared: PreparedForm<typeof talkForm>;
};

export function TalkForm({ action, prepared }: Props) {
  const [state, formAction] = useActionState(action, {});
  const form = useForm(prepared, { state });
  const { title, eventUrl, minutes } = form.fields;

  return (
    <form {...form.props} action={formAction}>
      <label>
        Title <input {...title.props} />
      </label>
      {title.error !== undefined && <p>{title.error}</p>}
      <label>
        Event URL <input {...eventUrl.props} />
      </label>
      {eventUrl.error !== undefined && <p>{eventUrl.error}</p>}
      <label>
        Length (minutes) <input {...minutes.props} />
      </label>
      {minutes.error !== undefined && <p>{minutes.error}</p>}
      <button type="submit">Submit</button>
    </form>
  );
}`;

export default function FormGetStartedPage() {
  // 文言はロケールに従うので、描画のたびに導く（モジュールスコープでは導かない）
  const talkFields = prepareForm(talkForm);

  return (
    <DocPage introduction={t.introduction} path="/:locale/form/get-started">
      <DocSection id="install" title={t.installTitle}>
        <PackageInstall name="@k8ordo/form" />
        <p>
          <Rich>{t.serverOnly()}</Rich>
        </p>
        <Note>
          <p>
            <Rich>{t.localeNote()}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection id="schema" title={t.schemaTitle}>
        <CodeBlock
          code={DEFINITION}
          lang="ts"
          marks={{ 8: 'highlight', 10: 'highlight' }}
          title="src/lib/talk-definition.ts"
        />
        <p>
          <Rich>{t.schemaFields()}</Rich>
        </p>
        <p>
          <Rich>{t.schemaNumbers()}</Rich>
        </p>
        <p>
          <Rich>{t.schemaMessages()}</Rich>
        </p>
      </DocSection>

      <DocSection id="derive" title={t.deriveTitle}>
        <CodeBlock
          callouts={{ 8: t.deriveCallout() }}
          code={PAGE}
          lang="tsx"
          marks={{ 8: 'highlight' }}
          title="src/routes/talks/new/page.tsx"
        />
        <p>
          <Rich>{t.deriveFields()}</Rich>
        </p>
        <p>
          <Rich>{t.deriveJson()}</Rich>
        </p>
      </DocSection>

      <DocSection id="action" title={t.actionTitle}>
        <CodeBlock
          code={ACTION}
          lang="ts"
          marks={{ 15: 'highlight', 16: 'highlight', 19: 'highlight' }}
          title="src/lib/actions.ts"
        />
        <p>
          <Rich>{t.actionParse()}</Rich>
        </p>
        <p>
          <Rich>{t.actionResult()}</Rich>
        </p>
        <p>
          <Rich>{t.actionRedirectBefore()}</Rich>
          <LocaleAnchor path="/:locale/framework/actions">
            {m.framework.navActions()}
          </LocaleAnchor>
          <Rich>{t.actionRedirectAfter()}</Rich>
        </p>
      </DocSection>

      <DocSection id="form" title={t.formTitle}>
        <CodeBlock
          callouts={{
            11: t.formTypeCallout(),
            16: t.formHookCallout(),
            20: t.formPropsCallout(),
          }}
          code={FORM}
          lang="tsx"
          marks={{
            11: 'highlight',
            15: 'highlight',
            16: 'highlight',
            20: 'highlight',
            22: 'highlight',
            24: 'highlight',
          }}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>{t.formType()}</Rich>
        </p>
        <p>
          <Rich>{t.formHook()}</Rich>
        </p>
        <p>
          <Rich>{t.formSpread()}</Rich>
        </p>
        <p>
          <Rich>{t.formDom()}</Rich>
        </p>
      </DocSection>

      <Playground
        description={t.tryDescription}
        id="try"
        steps={t.trySteps}
        title={t.tryTitle}
      >
        <TalkDemo fields={talkFields} />
      </Playground>
    </DocPage>
  );
}
