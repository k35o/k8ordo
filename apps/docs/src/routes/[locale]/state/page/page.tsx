import { text } from '@k8ordo/i18n';

import { Caution, TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { ReferenceAnchor } from '../../../../components/reference-anchor';
import { InlineCode, Rich } from '../../../../components/rich';
import { UrlBarDemo } from '../../../../demos/state/url-bar-demo';

const LIST_STATE = `import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
});`;

const SEARCH_BOX = `'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function SearchBox() {
  const [{ q }, update] = useAppState(listState, ['q']);
  return (
    <input
      onChange={(event) => update({ q: event.target.value, page: 1 })}
      value={q}
    />
  );
}`;

const PUSH = `update({ page: page + 1 }, { history: 'push' });`;

const NEXT_LINK = `'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function NextLink() {
  const [{ q, page }] = useAppState(listState, ['q', 'page']);
  const next = listState.href('/products', { q, page: page + 1 });
  return <a href={next}>Next</a>;
}`;

const ENTRY = `export const detailState = definePageState('detail', {
  entry: { expanded: field.boolean() },
});`;

const DECK_STATE = `export const deckState = definePageState('deck', {
  hash: field.integer({ min: 1, default: 1 }),
});`;

const DECK = `const [{ hash: slide }, update] = useAppState(deckState);`;

export default function StatePagePage() {
  return (
    <LearnPage
      introduction={text({
        ja: '値をURLとタブの履歴に置いて、リンクや戻るボタンで同じ画面に戻れるようにします。',
        en: 'Keep values in the URL and the tab’s history, so that a link or the Back button brings the same screen back.',
      })}
      path="/:locale/state/page"
    >
      <LearnSection
        id="query"
        title={text({
          ja: 'クエリの読み書き',
          en: 'Reading and writing the query',
        })}
      >
        <CodeCard
          code={LIST_STATE}
          lang="ts"
          marks={[7]}
          title="src/state.ts"
        />
        <CodeCard
          code={SEARCH_BOX}
          lang="tsx"
          marks={[8, 11]}
          title="src/components/search-box.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useAppState`は、クエリを宣言どおりの型で返します。`page`が無いときや、`?page=abc`のように読めないときはデフォルト値の1になり、ほかの項目には影響しません。',
              en: '`useAppState` returns the query in the declared types. When `page` is missing or unreadable, as in `?page=abc`, it is the default 1, and the other fields are unaffected.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update`は、このstateが宣言したパラメータだけを書き換え、ほかのパラメータはそのまま残します。デフォルト値と同じ値はURLに書かないので、検索語を変えて`page`を1に戻すと、URLから`page`が消えます。',
              en: '`update` rewrites only the params this state declares and leaves every other param as it is. A value equal to its default stays out of the URL, so changing the search term and setting `page` back to 1 removes `page` from the URL.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '1つのイベントの中で`update`を何度呼んでも、URLの書き換えは1回にまとまります。',
              en: 'However many times one event calls `update`, the URL is rewritten once.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'URLを書き換える`update`は、Navigation APIの画面遷移です。遷移を横取りするルーターが無いと、書き込むたびにページが読み込み直されます。',
                en: 'An `update` that rewrites the URL is a navigation through the Navigation API. Without a router that intercepts it, each write loads the page again. ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/framework">
              <InlineCode>@k8ordo/framework</InlineCode>
            </LocaleAnchor>
            <Rich>{text({ ja: 'と', en: ' and ' })}</Rich>
            <LocaleAnchor path="/:locale/router">
              <InlineCode>@k8ordo/router</InlineCode>
            </LocaleAnchor>
            <Rich>
              {text({
                ja: 'は、この遷移を横取りします。',
                en: ' intercept it.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '「検索語を変える」を押すと、URLに`q`が加わります。',
            en: 'Press Change the term. `q` joins the URL.',
          }),
          text({
            ja: '「次のページ」も押すと、`q`と`page`が`&`でつながります。',
            en: 'Press Next page as well. `q` and `page` are joined by `&`.',
          }),
          text({
            ja: '「元に戻す」を押すと、デフォルト値と同じ値はURLから消えます。',
            en: 'Press Reset. Values equal to their defaults leave the URL.',
          }),
        ]}
        title={text({
          ja: 'URLに置いた値を動かす',
          en: 'Values in the URL',
        })}
      >
        <UrlBarDemo />
      </TryIt>
      <LearnSection
        id="history"
        title={text({
          ja: '履歴に残す更新',
          en: 'Updates kept in history',
        })}
      >
        <CodeCard code={PUSH} lang="ts" title="src/components/pager.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`update`でURLを書き換えても、デフォルトではタブの履歴は増えません。入力のたびに履歴が増えると、戻るボタンを何度も押さないと前のページに戻れないためです。',
              en: 'By default, rewriting the URL with `update` adds nothing to the tab’s history. If every keystroke added an entry, Back would take many presses to leave the page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "一覧のページ送りのように、戻るボタンで1つ前の状態に戻したいときは、2つ目の引数に`{ history: 'push' }`を渡します。",
              en: "When Back should step to the previous state, as when paging through a list, pass `{ history: 'push' }` as the second argument.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="links"
        title={text({
          ja: '値を入れたリンク',
          en: 'Links that carry values',
        })}
      >
        <CodeCard
          code={NEXT_LINK}
          lang="tsx"
          marks={[9]}
          title="src/components/next-link.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '定義の`href`は、渡したURLのクエリにこのstateの値を入れて返します。渡さなかった項目はデフォルト値になるので、検索語を残すには`q`も渡します。',
              en: 'A definition’s `href` returns the URL you pass with this state’s values in its query. A field left out takes its default, so pass `q` too to keep the search term.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リンクにしておくと、JavaScriptが読み込まれる前や動かないときも、ページ送りを使えます。',
              en: 'As a link, paging works before JavaScript loads and when it never runs.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="entry"
        title={text({
          ja: 'URLに出さない値',
          en: 'Values kept out of the URL',
        })}
      >
        <CodeCard code={ENTRY} lang="ts" title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '`entry`に置いた値は、戻るボタンで行き来するタブの履歴に、現在のページの1件として保存されます。URLには出ません。戻るボタンや進むボタンでそのページに戻ると、値も戻ります。',
              en: 'A value under `entry` is kept with the current page in the tab’s history, which the Back button moves through, and never shows in the URL. Going Back or Forward to that page brings it back.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`entry`だけを変える`update`は画面遷移をしないので、ルーターが無くても動きます。',
              en: 'An `update` that changes only `entry` values does not navigate, so it works without a router.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="hash"
        title={text({
          ja: '`#`の後ろに置く値',
          en: 'A value after the `#`',
        })}
      >
        <CodeCard code={DECK_STATE} lang="ts" title="src/state.ts" />
        <CodeCard code={DECK} lang="tsx" title="src/components/deck.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`hash`に宣言した1つの項目は、`/slides#3`の`3`のようにURLの`#`の後ろに置かれ、stateの`hash`として読めます。',
              en: 'The one field declared as `hash` lives after the `#` in the URL, as `3` does in `/slides#3`, and reads as the state’s `hash`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`#main`のように宣言に合わないアンカーは、デフォルト値の1として読まれ、URLからは消えません。',
              en: 'An anchor that does not fit the declaration, such as `#main`, reads as the default 1 and stays in the URL.',
            })}
          </Rich>
        </p>
        <p>
          <ReferenceAnchor
            path="/:locale/state/reference/:topic"
            topic="page-state"
          >
            <Rich>
              {text({
                ja: '読み方と書き方の細かい決まりは、リファレンスの`definePageState`にあります。',
                en: 'The exact rules for reading and writing are in the reference for `definePageState`.',
              })}
            </Rich>
          </ReferenceAnchor>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
