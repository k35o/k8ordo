import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { ProductsDemo } from '../../../../demos/state/get-started/products-demo';

const STATE = `import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('product-list', {
  url: {
    inStock: field.boolean(),
    page: field.integer({ min: 1, default: 1 }),
  },
});`;

const FILTERS = `'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function Filters() {
  const [{ inStock, page }, update] = useAppState(listState);

  return (
    <div>
      <label>
        <input
          checked={inStock}
          onChange={(event) => {
            update({ inStock: event.target.checked, page: 1 });
          }}
          type="checkbox"
        />
        In stock only
      </label>
      <button
        onClick={() => {
          update({ page: page + 1 }, { history: 'push' });
        }}
        type="button"
      >
        Next page
      </button>
    </div>
  );
}`;

export default function StateGetStartedPage() {
  return (
    <DocPage
      introduction={text({
        ja: '商品一覧の絞り込みをURLに置く例で、`@k8ordo/state`の使い方をたどります。状態を1つ定義して、コンポーネントで読み書きするところまで進みます。',
        en: 'A walk through `@k8ordo/state` with a product list whose filters live in the URL: define one state, then read and update it in a component.',
      })}
      path="/:locale/state/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/state" />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでは、URLの書き換えにNavigation APIを使います。polyfillもフォールバックもありません。',
              en: 'In the browser, the URL is rewritten through the Navigation API. There is no polyfill and no fallback.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="define"
        title={text({ ja: '状態の定義', en: 'Defining the state' })}
      >
        <CodeBlock
          callouts={{
            3: text({
              ja: 'この状態の名前。アプリの中で重ならないものを付ける',
              en: 'The state’s name. Pick one nothing else in the app uses',
            }),
          }}
          code={STATE}
          lang="ts"
          marks={{ 3: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/state.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'リンクを共有したときに同じ一覧が開くように、絞り込みはURLに置きます。URLに置く状態は、`definePageState`の`url`に`field`で宣言します。',
              en: 'A shared link should open the same list, so the filters go in the URL. State kept in the URL is declared with `field` in the `url` slot of `definePageState`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'URLのパラメータは欠けることがあります。欠けたフィールドは`default`の値を読み、`default`が無ければ種類ごとの空の値を読みます。`field.boolean()`なら`false`です。',
              en: 'A URL parameter can be missing. A missing field reads as its `default`, or, without one, as its kind’s empty value: `false` for `field.boolean()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'パラメータの値は文字列です。`field.integer()`は`?page=2`の`2`を数として読み、`field.boolean()`は`true`と`false`だけを真偽値として読みます。',
              en: 'A URL carries only strings. `field.integer()` reads the `2` in `?page=2` as a number, and `field.boolean()` reads only `true` and `false` as a boolean.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "定義は`'use client'`の無いモジュールに書き、Server ComponentとClient Componentの両方からimportします。`'use client'`のファイルからexportすると、Server Componentにはclient referenceが渡り、`href`を呼べません。",
              en: "Write the definition in a module without `'use client'`, and import it from Server Components and Client Components alike. Exported from a `'use client'` file, it reaches a Server Component as a client reference, and `href` cannot be called on it.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="component"
        title={text({
          ja: 'フックでの読み書き',
          en: 'Reading and updating in a component',
        })}
      >
        <CodeBlock
          callouts={{
            16: text({
              ja: '今の履歴エントリを書き換える',
              en: 'Rewrites the current history entry',
            }),
            24: text({
              ja: '新しい履歴エントリを追加する',
              en: 'Adds a new history entry',
            }),
          }}
          code={FILTERS}
          lang="tsx"
          marks={{ 8: 'highlight', 16: 'highlight', 24: 'highlight' }}
          title="src/components/filters.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Client Componentで`useAppState`に定義を渡すと、現在の値と`update`が返ります。`update`は値を変える関数です。',
              en: 'Hand the definition to `useAppState` in a Client Component. It returns the current values and `update`, which changes them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update()`に渡した値は次の描画に反映され、URLへの書き込みはそのあとに行われます。書き込みのまとめ方や待ち方は',
              en: 'A value passed to `update()` shows in the next render, and the URL is written after that. How writes are batched and awaited is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/state/updates" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`update()`は既定では今の履歴エントリを書き換えます。ページ送りには`{ history: 'push' }`を付けているので、ブラウザの戻るボタンで前のページに戻れます。",
              en: "By default `update()` rewrites the current history entry. Paging passes `{ history: 'push' }`, so the browser’s back button returns to the previous page.",
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: 'このページのURLを実際に書き換える`definePageState`です。',
          en: 'A `definePageState` that rewrites this page’s URL for real.',
        })}
        id="try"
        steps={[
          text({
            ja: '「在庫があるものだけ」にチェックを入れると、クエリが`?inStock=true`になり、在庫のある商品だけが並びます。',
            en: 'Check “In stock only”. The query becomes `?inStock=true`, and only the products in stock are listed.',
          }),
          text({
            ja: '「次のページ」を押すと、クエリに`page=2`が足されます。そのあとブラウザの戻るボタンを押すと、1ページ目に戻ります。',
            en: 'Press “Next page”. `page=2` is added to the query. Then press the browser’s back button, and the list returns to page 1.',
          }),
          text({
            ja: 'チェックを外すと、クエリから`inStock`が消えます。`false`は既定値なので、URLには書かれません。',
            en: 'Uncheck the box. `inStock` disappears from the query: `false` is its default, and defaults are not written to the URL.',
          }),
        ]}
        title={text({ ja: '絞り込みのデモ', en: 'Filter demo' })}
      >
        <ProductsDemo />
      </Playground>
    </DocPage>
  );
}
