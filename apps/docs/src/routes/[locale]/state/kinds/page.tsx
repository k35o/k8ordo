import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const PAGE = `import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('list', {
  url: { q: field.string() },
  entry: { expanded: field.boolean() },
});

export const deckState = definePageState('deck', {
  hash: field.integer({ min: 1, default: 1 }),
});`;

const OTHERS = `import { field } from '@k8ordo/field';
import {
  defineCookieState,
  defineLocalState,
  defineMemoryState,
  defineSessionState,
} from '@k8ordo/state';

export const noticeState = defineLocalState('notice', {
  fields: { dismissed: field.boolean() },
});

export const draftState = defineSessionState('draft', {
  fields: { body: field.string() },
});

export const sidebarState = defineCookieState('sidebar', {
  fields: { collapsed: field.boolean() },
});

export const paletteState = defineMemoryState('palette', {
  initial: { open: false },
});`;

export default function StateKindsPage() {
  return (
    <LearnPage
      introduction={text({
        ja: '値をどこに置くかで、いつまで残るかと、サーバーが読めるかどうかが決まります。',
        en: 'Where a value lives decides how long it lasts and whether a server can read it.',
      })}
      path="/:locale/state/kinds"
    >
      <LearnSection
        id="page"
        title={text({
          ja: 'ページstate',
          en: 'Page state',
        })}
      >
        <CodeCard
          code={PAGE}
          lang="ts"
          marks={[5, 6, 10]}
          title="src/state.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '画面の状態は、まず`definePageState`で定義します。`url`と`entry`と`hash`のどれに置いた値も、再読み込みしても残ります。',
              en: 'Define the state of a screen with `definePageState` first. A value under `url`, `entry` or `hash` survives a reload.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            () =>
              text({
                ja: '検索語や絞り込み、ページ番号のように、リンクで共有したい値は`url`に置きます。URLのクエリになるので、サーバーも読めます。',
                en: 'A value to share by link, such as a search term, a filter or a page number, goes under `url`. It becomes the URL’s query, so the server reads it too.',
              }),
            () =>
              text({
                ja: '開いた折りたたみのように、ほかのページから戻ってきたときに元どおりにしたい値は`entry`に置きます。戻るボタンで行き来するタブの履歴に、現在のページの1件として保存されます。URLには出ません。',
                en: 'A value that should be as it was when you come back from another page, such as an expanded section, goes under `entry`. It is kept with the current page in the tab’s history, which the Back button moves through, and stays out of the URL.',
              }),
            () =>
              text({
                ja: 'スライドの番号のように、`/slides#3`の`3`としてURLの`#`の後ろに出したい値は`hash`に置きます。',
                en: 'A value to show after the `#` in the URL, such as a slide number like the `3` in `/slides#3`, goes under `hash`.',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
      </LearnSection>
      <LearnSection
        id="others"
        title={text({
          ja: 'ほかのstate',
          en: 'Other states',
        })}
      >
        <CodeCard
          code={OTHERS}
          lang="ts"
          marks={[9, 13, 17, 21]}
          title="src/state.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`definePageState`に置かない値は、ほかの4つの関数で定義します。',
              en: 'A value that does not belong in `definePageState` is defined with one of the other four functions.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            () =>
              text({
                ja: '閉じたお知らせのように、次に来たときも覚えておきたい値は`defineLocalState`で定義します。localStorageに保存され、消すまでどのタブでも残ります。サーバーは読めません。',
                en: 'A value to remember for next time, such as a dismissed notice, is defined with `defineLocalState`. It is kept in localStorage, in every tab, until cleared. The server cannot read it.',
              }),
            () =>
              text({
                ja: '入力途中の下書きのように、タブを閉じたら消えてよい値は`defineSessionState`で定義します。sessionStorageに保存され、再読み込みしても残ります。',
                en: 'A value that can end with the tab, such as a half-written draft, is defined with `defineSessionState`. It is kept in sessionStorage and survives a reload.',
              }),
            () =>
              text({
                ja: 'サイドバーの開閉のように、次に来たときも覚えておき、サーバーがレンダーする最初の画面から反映したい値は`defineCookieState`で定義します。Cookieに保存され、最後に書いてから400日、どのタブでも残ります。',
                en: 'A value to remember for next time that the server’s first screen should already show, such as a collapsed sidebar, is defined with `defineCookieState`. It is kept in a cookie, in every tab, for 400 days from the last write.',
              }),
            () =>
              text({
                ja: 'パレットの開閉のように、保存せずに離れたコンポーネントの間で共有したいだけの値は`defineMemoryState`で定義します。JavaScriptのメモリに置かれ、再読み込みで消えます。',
                en: 'A value that needs no saving, only sharing between components far apart, such as an open palette, is defined with `defineMemoryState`. It is kept in JavaScript memory until a reload.',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '`defineMemoryState`だけは、値がページの外に出ないので項目を宣言せず、`initial`に最初の値を渡します。',
              en: 'Only `defineMemoryState` declares no fields, because its values never leave the page. It takes its starting values as `initial`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '保存する形を変えるときは、`defineLocalState`と`defineCookieState`に`version`と`migrate`も渡します。書き方は、',
              en: 'When the saved shape changes, `defineLocalState` and `defineCookieState` also take `version` and `migrate`, as ',
            })}
          </Rich>
          <PageLink path="/:locale/state/storage" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: ' shows.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どの関数で定義したstateも、`useAppState`で読み書きします。',
              en: 'Whichever function defines a state, `useAppState` reads and writes it.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
