import { prepareForm } from '@k8ordo/form/server';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { handleForm } from '../../../../demos/form/async-check/handle-definition';
import { HandleDemo } from '../../../../demos/form/async-check/handle-demo';
import * as m from '../../../../messages';

const t = m.formAsyncCheck;

const ACTION = `'use server';

export async function checkHandle(handle: string) {
  return (await handleExists(handle))
    ? 'This username is already taken'
    : undefined;
}`;

const ATTACH = `const form = useForm(prepared, {
  checks: { handle: checkHandle },
});
const { handle } = form.fields;

<input {...handle.props} />
{handle.error !== undefined && <p>{handle.error}</p>}
<button disabled={handle.isChecking} type="submit">
  Sign up
</button>`;

export default function FormAsyncCheckPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const handleFields = prepareForm(handleForm);

  return (
    <DocPage introduction={t.introduction} path="/:locale/form/async-check">
      <DocSection id="attach" title={t.attachTitle}>
        <CodeBlock code={ACTION} lang="ts" title="actions.ts" />
        <CodeBlock
          code={ATTACH}
          lang="tsx"
          marks={{ 2: 'highlight', 6: 'highlight' }}
          title="signup-form.tsx"
        />
        <p>
          <Rich>{t.attachFunction()}</Rich>
        </p>
        <p>
          <Rich>{t.attachProps()}</Rich>
        </p>
      </DocSection>

      <DocSection id="path" title={t.pathTitle}>
        <p>
          <Rich>{t.pathValidity()}</Rich>
        </p>
        <p>
          <Rich>{t.pathSubmit()}</Rich>
        </p>
      </DocSection>

      <DocSection id="timing" title={t.timingTitle}>
        <p>
          <Rich>{t.timingBlur()}</Rich>
        </p>
        <p>
          <Rich>{t.timingRules()}</Rich>
        </p>
        <ul>
          <li>
            <Rich>{t.timingSame()}</Rich>
          </li>
          <li>
            <Rich>{t.timingOrder()}</Rich>
          </li>
          <li>
            <Rich>{t.timingEmpty()}</Rich>
          </li>
          <li>
            <Rich>{t.timingFailure()}</Rich>
          </li>
        </ul>
        <Note>
          <p>
            <Rich>{t.serverNote()}</Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={t.demoDescription}
        id="demo"
        steps={t.demoSteps}
        title={t.demoTitle}
      >
        <HandleDemo fields={handleFields} />
      </Playground>
    </DocPage>
  );
}
