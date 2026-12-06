import { prepareForm } from '@k8ordo/form/server';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { searchForm } from '../../../../demos/form/demo-state';
import { FormDemo } from '../../../../demos/form/form-demo';
import * as m from '../../../../messages';

const t = m.formSearch;

const SHARE = `import { defineForm } from '@k8ordo/form';
import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    inStock: field.boolean(),
  },
});

export const listForm = defineForm({ fields: listState.url });`;

const SHARE_PAGE = `export const search = listState.url;

export default function ProductsPage({
  search,
}: PageProps<'/products'>) {
  const prepared = prepareForm(listForm, { values: search });
  return <Filters prepared={prepared} />;
}`;

const FORM = `const form = useForm(prepared);
const { q, inStock } = form.fields;

<form {...form.props} method="get">
  <input {...q.props} type="search" />
  <input {...inStock.props} />
  <button type="submit">Filter</button>
</form>`;

export default function FormSearchPage() {
  return (
    <DocPage introduction={t.introduction} path="/:locale/form/search">
      <DocSection id="share" title={t.shareTitle}>
        <CodeBlock
          code={SHARE}
          lang="ts"
          marks={{ 11: 'highlight' }}
          title="src/lib/list-state.ts"
        />
        <CodeBlock
          code={SHARE_PAGE}
          lang="tsx"
          marks={{ 1: 'highlight', 6: 'highlight' }}
          title="src/routes/products/page.tsx"
        />
        <p>
          <Rich>{t.sharePageState()}</Rich>
          <LocaleAnchor path="/:locale/state/url">
            {m.state.navUrl()}
          </LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
        <p>
          <Rich>{t.shareFields()}</Rich>
        </p>
        <p>
          <Rich>{t.shareServer()}</Rich>
          <LocaleAnchor path="/:locale/framework/params">
            {m.framework.navParams()}
          </LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
        <Note>
          <p>
            <Rich>{t.shareWords()}</Rich>
          </p>
        </Note>
        <Pitfall>
          <p>
            <Rich>{t.shareLists()}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="form" title={t.formTitle}>
        <CodeBlock
          code={FORM}
          lang="tsx"
          marks={{ 1: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/components/filters.tsx"
        />
        <p>
          <Rich>{t.formNoState()}</Rich>
        </p>
        <p>
          <Rich>{t.formDefault()}</Rich>
        </p>
        <p>
          <Rich>{t.formRouter()}</Rich>
          <LocaleAnchor path="/:locale/router/how-it-works">
            {m.router.navHowItWorks()}
          </LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
        <Note>
          <p>
            <Rich>{t.formTraverse()}</Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={t.demoDescription}
        id="demo"
        steps={t.demoSteps}
        title={t.demoTitle}
      >
        <FormDemo fields={prepareForm(searchForm)} />
      </Playground>

      <DocSection id="boolean" title={t.booleanTitle}>
        <p>
          <Rich>{t.boolean()}</Rich>
        </p>
        <p>
          <Rich>{t.booleanUi()}</Rich>
          <LocaleAnchor path="/:locale/ui/form">{m.nav.uiForm()}</LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
