import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const TALK_FORM = `export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 80 }),
    body: field.string({ required: true }),
  },
});`;

const EDIT_PAGE = `export default async function EditTalkPage({
  params,
}: PageProps<'/talks/:id/edit'>) {
  const talk = await getTalk(params.id);
  const prepared = prepareForm(talkForm, { values: talk });
  return <TalkForm prepared={prepared} />;
}`;

const EDIT_VIEW = `const form = useForm(prepared, { state });

return (
  <form {...form.props} action={action}>
    <input {...form.fields.title.props} />
    <button disabled={!form.isDirty} type="submit">
      Save
    </button>
  </form>
);`;

const LIST_STATE = `export const listState = definePageState('list', {
  url: { q: field.string() },
});`;

const SEARCH_PAGE = `export { listState as search } from '../../state';

const searchForm = defineForm({ fields: listState.url });

export default function TalksPage({ search }: PageProps<'/talks'>) {
  const prepared = prepareForm(searchForm, { values: search });
  return <SearchForm prepared={prepared} />;
}`;

const SEARCH_VIEW = `const form = useForm(prepared);

return (
  <form {...form.props} method="get">
    <input {...form.fields.q.props} />
  </form>
);`;

const EDITOR = `const [body, setBody] = useState(initialBody);

return (
  <form {...form.props} action={action}>
    <Editor onChange={setBody} value={body} />
    <HiddenValue {...form.fields.body.hidden} value={body} />
  </form>
);`;

export default function FormValuesPage() {
  const editForm = text({ ja: '編集のフォーム', en: 'An edit form' });
  const searchForm = text({ ja: '検索のフォーム', en: 'A search form' });
  const hiddenValues = text({ ja: '表示しない値', en: 'Hidden values' });
  return (
    <LearnPage
      introduction={text({
        ja: '編集するデータや、URLのクエリから、フォームを始めます。',
        en: 'Start a form from the record being edited, or from the search in the URL.',
      })}
      path="/:locale/form/values"
    >
      <LearnSection id="edit" title={editForm}>
        <CodeCard code={TALK_FORM} lang="ts" title="src/lib/talk-form.ts" />
        <CodeCard
          code={EDIT_PAGE}
          lang="tsx"
          marks={[5]}
          title="src/routes/talks/[id]/edit/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページで編集するデータを読み、`prepareForm`の`values`に渡します。各フィールドは、その値から始まります。',
              en: 'Read the record in the page and pass it as `prepareForm`’s `values`. Each field starts from its value.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={EDIT_VIEW}
          lang="tsx"
          marks={[6]}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`form.isDirty`は、どれかのフィールドが最初の値から変わると`true`になります。この例では、何も変えていない間は保存ボタンを押せません。',
              en: '`form.isDirty` turns `true` once any field differs from where it started. Here, the save button cannot be pressed until something changes.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="search" title={searchForm}>
        <CodeCard code={LIST_STATE} lang="ts" title="src/state.ts" />
        <CodeCard
          code={SEARCH_PAGE}
          lang="tsx"
          marks={[1, 3, 6]}
          title="src/routes/talks/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '検索のフォームは、URLのクエリをそのまま使えます。',
              en: 'A search form uses the URL’s search query as it is. Pass the query declared by ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/state">
            <InlineCode>@k8ordo/state</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のページstateで宣言したクエリ`listState.url`を、`defineForm`の`fields`に渡します。',
              en: '’s page state, `listState.url`, to `defineForm`’s `fields`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページが受け取った現在のクエリ`search`を`values`に渡すと、フォームはその値から始まります。`search`は、serverモードで`search`をexportしたページが受け取ります。',
              en: 'Pass the current query the page received, `search`, as `values`, and the form starts from it. In server mode, a page that exports `search` receives it.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={SEARCH_VIEW}
          lang="tsx"
          marks={[4]}
          title="src/components/search-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`form.props`を`method="get"`のフォームに展開すると、入力した値が送ったときにそのままクエリになり、URLが`?q=react`のように変わります。JavaScriptが動かなくても検索できます。',
              en: 'Spread `form.props` onto a `method="get"` form, and a submit turns what was typed into the search query as it is, changing the URL to `?q=react`. It works without JavaScript.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="hidden" title={hiddenValues}>
        <CodeCard
          code={EDITOR}
          lang="tsx"
          marks={[1, 6]}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'エディタの本文やドラッグで並べた順番のように、`<input>`を持たない部品の値はそのままでは送られません。',
              en: 'A value held by a part with no `<input>`, such as an editor’s text or an order set by dragging, is not submitted on its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'こうした値は`useState`で持ち、`HiddenValue`にフィールドの名前と一緒に渡します。画面には表示されない`<input type="hidden">`になり、その名前で送られます。',
              en: 'Keep such a value in `useState` and hand it to `HiddenValue` with the field’s name. It becomes an `<input type="hidden">`, never shown, and is submitted under that name.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '最初の値は、編集するデータから渡します。`value`が変わると`input`イベントが起きるので、ルールの確認と`isDirty`にも反映されます。',
              en: 'Start it from the record being edited. A change to `value` fires an `input` event, so the rules and `isDirty` see it.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
