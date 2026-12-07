import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { searchForm } from '../../../../demos/form/demo-state';
import { FormDemo } from '../../../../demos/form/form-demo';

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
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '検索や絞り込みの条件をURLに残すGETのフォームを書けるようになります。フォームと`@k8ordo/state`は、同じ宣言を読みます。',
        en: 'Build a GET form that keeps search and filter conditions in the URL. The form and `@k8ordo/state` read one declaration.',
      })}
      path="/:locale/form/search"
    >
      <DocSection
        id="share"
        title={text({ ja: '宣言の共有', en: 'Sharing the declaration' })}
      >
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
          <Rich>
            {text({
              ja: 'URLに置く状態は、`@k8ordo/state`の`definePageState`に`url`の宣言として書きます。宣言の書き方は',
              en: 'Declare URL state as the `url` of `definePageState` from `@k8ordo/state`. How to write that declaration is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/state/url" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'その宣言をそのまま`defineForm`の`fields`にして、できたフォームを`prepareForm`に渡します。`values`に今の条件を渡すと、各入力欄がその値から始まります。フォームが送る名前と綴りは、stateが読み返すものと同じです。',
              en: 'Make that declaration the `fields` of `defineForm` as it is, and pass the form to `prepareForm`. Hand it the current conditions as `values`, and each field starts from them. The form submits the names and spellings the state reads back.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`のserverモードでは、同じ`url`の宣言を`search`としてexportすると、ページが検証済みの条件を受け取ります。詳しくは',
              en: 'In `@k8ordo/framework`’s server mode, a page that exports the same `url` declaration as `search` receives the validated conditions. See ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{see}</Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'stateの宣言は`messages`を持たないので、エラーは組み込みの文言で表示します。欄ごとに文言を変えることはできません。言い回しを変えるときは、`registerMessages`でそのロケールの文言を差し替えます。',
                en: 'A state’s declaration carries no `messages`, so the errors show the built-in messages, and one field’s wording cannot be changed. To change the wording, replace that locale’s messages with `registerMessages`.',
              })}
            </Rich>
          </p>
        </Note>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`field.list(field.enum([…]))`はチェックボックスの集まりになり、URLと同じ繰り返しのパラメータを送ります。`field.list(field.string())`のような選択肢以外のリストは、フォームでは繰り返し行になります。GETで送ると`q[0]=…`になり、stateが読む`q`と名前が合いません。',
                en: 'A `field.list(field.enum([…]))` becomes a checkbox group and submits the repeated param the URL holds. A list of anything else, such as `field.list(field.string())`, becomes repeated rows in a form: a GET submission sends `q[0]=…`, which is not the `q` the state reads.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="form"
        title={text({ ja: 'GETのフォーム', en: 'GET form' })}
      >
        <CodeBlock
          code={FORM}
          lang="tsx"
          marks={{ 1: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/components/filters.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '送信を受け取るServer Actionが無いので、`useForm`には`prepared`だけを渡します。`state`が無くても、送信のときの検証は行われます。宣言に合わない条件はURLに書かれません。',
              en: 'There is no Server Action to receive the submission, so `useForm` takes `prepared` alone. Without a `state`, the form is still checked on submit. A condition the declaration refuses is never written to the URL.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '入力欄には`props`を展開するだけです。`prepareForm`に渡した`values`は、`props`の`defaultValue`と`defaultChecked`に入っています。',
              en: 'Each field takes its `props` and nothing more. The `values` handed to `prepareForm` are already in `props`, as `defaultValue` or `defaultChecked`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/router`を使うと、同じパスへのGETの送信は状態の更新として扱われます。仕組みは',
              en: 'With `@k8ordo/router`, a GET submission to the same path becomes a state update. See ',
            })}
          </Rich>
          <PageLink path="/:locale/router/how-it-works" />
          <Rich>{see}</Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '戻るボタンでURLが変わると、ページは新しい条件で描画し直されます。`useForm`は違う`values`を受け取ると、送信していない入力も含めてフォームをその値に戻します。',
                en: 'When the back button changes the URL, the page renders again with the new conditions. `useForm` puts the form back to `values` that differ, edits not yet submitted included.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={text({
          ja: 'このページのURLを実際に書き換えるGETのフォームです。',
          en: 'A GET form that rewrites this page’s actual URL.',
        })}
        id="demo"
        steps={[
          text({
            ja: 'キーワードを入れて「絞り込む」を押すと、URLに`?q=`が付きます。ページは読み込み直されません。',
            en: 'Type a keyword and press “Filter”. The URL gains `?q=`, and the page does not reload.',
          }),
          text({
            ja: '「在庫ありのみ」にチェックして送信すると、URLに`inStock=true`が付きます。',
            en: 'Check “In stock only” and submit. The URL gains `inStock=true`.',
          }),
          text({
            ja: 'ブラウザの戻るボタンを押すと、URLとstateの値が前の条件に戻ります。',
            en: 'Press the browser’s back button. The URL and the state values return to the previous conditions.',
          }),
        ]}
        title={text({ ja: '絞り込みのデモ', en: 'Filter demo' })}
      >
        <FormDemo fields={prepareForm(searchForm)} />
      </Playground>

      <DocSection
        id="boolean"
        title={text({
          ja: '`true`を送るチェックボックス',
          en: 'A checkbox that submits `true`',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'URLに置く真偽値は`field.boolean()`で宣言します。チェックボックスは、`update()`が`true`を書くときと同じ`true`を送ります。チェックが無ければ何も送らず、既定値の`false`として読みます。そのため、送信でできるURLと`update()`が書くURLは一致します。',
              en: 'A boolean in the URL is a `field.boolean()`. Its checkbox submits `true`, the string `update()` writes for `true`, and nothing when unchecked, which reads as the default, `false`. A submission produces the same URL as `update()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui`の`Checkbox`と`Switch`にも、`props`をそのまま展開できます。`value`も`<input>`に渡ります。詳しくは',
              en: '`@k8ordo/ui`’s `Checkbox` and `Switch` take the spread `props` as it is, `value` included. See ',
            })}
          </Rich>
          <PageLink path="/:locale/ui/form" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
