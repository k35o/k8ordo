import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const SIX = `import { field } from '@k8ordo/field';
import {
  defineCookieState,
  defineLocalState,
  defineMemoryState,
  definePageState,
  defineSessionState,
} from '@k8ordo/state';

export const listState = definePageState('product-list', {
  url: {
    page: field.integer({ min: 1, default: 1 }),
  },
  entry: {
    expanded: field.list(field.string()),
  },
});

export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
  },
});

export const notices = defineSessionState('notices', {
  fields: { dismissed: field.list(field.string()) },
});

export const density = defineCookieState('density', {
  fields: {
    density: field.enum(['comfortable', 'compact'], {
      default: 'comfortable',
    }),
  },
});

export const palette = defineMemoryState('command-palette', {
  initial: { open: false },
});`;

const ABSENCE = `export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    pageSize: field.integer({ min: 1 }),
  },
});`;

export default function StatePlacesPage() {
  return (
    <DocPage
      introduction={text({
        ja: '状態をどこに置くかで、保存される期間と共有される範囲が決まります。7つの置き場所の違いを知り、選べるようになります。',
        en: 'Where a state lives decides how long it lasts and who shares it. Knowing the seven places lets you choose where each state belongs.',
      })}
      path="/:locale/state/places"
    >
      <DocSection
        id="six"
        title={text({ ja: '7つの置き場所', en: 'Seven places' })}
      >
        <CodeBlock code={SIX} lang="ts" title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '状態を定義する関数が、そのまま置き場所を表します。',
              en: 'The function that defines a state names the place it lives in.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`definePageState`の`url`：URLのクエリに置きます。戻る/進むで元に戻り、リンクを受け取った人にも同じ値が見えます。`@k8ordo/framework`のserverモードで`search`をexportしたページなら、サーバーでも読めます。',
              en: '`url` of `definePageState`: the query string of the URL. Back and forward restore it, and anyone given the link sees the same values. A page that exports `search` in `@k8ordo/framework`’s server mode can read it on the server too.',
            }),
            text({
              ja: '`definePageState`の`entry`：履歴エントリの状態に置きます。戻る/進むと再読み込みでは残ります。URLには出ないので、共有したリンクには含まれません。',
              en: '`entry` of `definePageState`: the state of the history entry. It survives back, forward and reload. It never shows in the URL, so a shared link does not carry it.',
            }),
            text({
              ja: '`definePageState`の`hash`：URLのフラグメント（`#`の後ろ）に置きます。値は1つだけで、戻る/進むで元に戻り、リンクを受け取った人も同じ値で開きます。サーバーには送られません。',
              en: '`hash` of `definePageState`: the fragment of the URL, after the `#`. It holds one value. Back and forward restore it, and anyone given the link opens the same value. It is never sent to the server.',
            }),
            text({
              ja: '`defineLocalState`：localStorageに置きます。消すまで残り、同じ端末のすべてのタブに同じ値が見えます。',
              en: '`defineLocalState`: localStorage. It stays until deleted, and every tab on the device sees the same values.',
            }),
            text({
              ja: '`defineSessionState`：sessionStorageに置きます。再読み込みでは残り、タブを閉じると消えます。ほかのタブからは見えません。',
              en: '`defineSessionState`: sessionStorage. It survives a reload and goes when the tab closes. No other tab sees it.',
            }),
            text({
              ja: '`defineCookieState`：Cookieに置きます。最後に書いてから400日残り、同じ端末のすべてのタブに同じ値が見えます。リクエストのたびにサーバーへ送られるので、サーバーでも読めます。',
              en: '`defineCookieState`: a cookie. It lasts 400 days from the last write, and every tab on the device sees the same values. It is sent with every request, so the server can read it too.',
            }),
            text({
              ja: '`defineMemoryState`：JavaScriptの実行環境に置きます。そのタブの中だけで共有され、再読み込みで初期値に戻ります。',
              en: '`defineMemoryState`: the JavaScript runtime. It is shared within the tab, and returns to its initial values on reload.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: 'どこに置いた状態も、読み書きには同じ`useAppState`を使います。',
              en: 'Whichever place a state lives in, `useAppState` reads and updates it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="scope"
        title={text({
          ja: 'ページ単位とアプリ単位',
          en: 'Page scope and app scope',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`url`と`entry`は、同じ履歴エントリに属します。1つの定義にまとめて書き、両方にまたがる更新は一度に反映されます。',
              en: '`url` and `entry` belong to the same history entry. They share one definition, and an update that spans both is applied at once.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Web StorageとCookie、メモリはアプリ全体に属します。どのページから読んでも同じ値です。ページに属さないので、`definePageState`とは別の関数で定義します。',
              en: 'Web Storage, cookies and memory belong to the whole app. Every page reads the same values. They do not belong to a page, so each has a define function of its own instead of `definePageState`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="choose"
        title={text({ ja: '置き場所の選び方', en: 'Choosing a place' })}
      >
        <p>
          <Rich>
            {text({
              ja: '次の問いを上から順に当てはめ、最初に当てはまったものを置き場所にします。',
              en: 'Go through these questions in order. The first one that fits is the place.',
            })}
          </Rich>
        </p>
        <ol>
          {[
            text({
              ja: 'リンクを開いた人にも同じ画面を見せたいなら、`url`です。検索語や絞り込み、ページ番号、選んでいるタブが当てはまります。サーバーが描画に使う値もここに置きます。',
              en: 'Should someone opening the link see the same screen? Then `url`: a search term, filters, the page number, the selected tab. Values the server renders with go here too.',
            }),
            text({
              ja: '戻るボタンでは戻ってほしいが、リンクには含めたくないなら`entry`です。開いている行や広げたパネルのように、その画面を見ている間だけの状態が当てはまります。',
              en: 'Should the back button restore it, but a shared link leave it out? Then `entry`: an open row, an expanded panel, state that matters only while that screen is open.',
            }),
            text({
              ja: 'その端末を使う人の好みなら、localStorageかCookieです。表示密度のように、サーバーの描画が既定値のままだと困るものはCookieに置きます。そうでなければlocalStorageで足ります。',
              en: 'Is it a preference of whoever uses the device? Then localStorage or a cookie. If the server render must not show the default, as with display density, use a cookie. Otherwise localStorage is enough.',
            }),
            text({
              ja: 'そのタブを使っている間だけ覚えておけばよいなら、sessionStorageです。閉じたお知らせや、そのタブで書きかけの下書きが当てはまります。',
              en: 'Does it only need remembering while the tab is open? Then sessionStorage: a dismissed notice, a draft being written in that tab.',
            }),
            text({
              ja: '再読み込みで消えてよく、離れたコンポーネントの間で共有したいだけなら、メモリです。たとえばコマンドパレットの開閉です。',
              en: 'Can it vanish on reload, and does it only need sharing between distant components? Then memory, such as whether the command palette is open.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ol>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'セッションやトークンのような秘密は、どの置き場所にも置かないでください。Cookieを`HttpOnly`にできない理由は',
                en: 'Keep secrets such as sessions and tokens out of every place here. Why a cookie state can never be `HttpOnly` is explained on ',
              })}
            </Rich>
            <PageLink path="/:locale/state/cookie" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="key" title={text({ ja: '状態のキー', en: 'The key' })}>
        <p>
          <Rich>
            {text({
              ja: 'どの定義も、1つ目の引数に文字列のキーを取ります。このキーが、その状態を保存する名前になります。',
              en: 'Every definition takes a string key as its first argument. The key is the name the state is kept under.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`definePageState`：履歴エントリの状態の中で、`entry`の値を置く名前空間',
              en: '`definePageState`: the namespace its `entry` values take inside the history entry’s state',
            }),
            text({
              ja: '`defineLocalState`と`defineSessionState`：Web Storageのキー`k8ordo-state:<key>`。定義の`storageKey`で読めます',
              en: '`defineLocalState` and `defineSessionState`: the Web Storage key `k8ordo-state:<key>`, exposed as the definition’s `storageKey`',
            }),
            text({
              ja: '`defineCookieState`：Cookieの名前`k8ordo-state.<key>`。定義の`cookieName`で読めます',
              en: '`defineCookieState`: the cookie name `k8ordo-state.<key>`, exposed as the definition’s `cookieName`',
            }),
            text({
              ja: 'どの種類でも：ブラウザの中でストアを登録する名前',
              en: 'Every kind: the name its store is registered under in the browser',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: 'キーを変えると、保存されるデータの名前も変わります。古いキーで保存した値は、新しい定義からは読めません。',
              en: 'Renaming the key renames the data. The new definition cannot read values saved under the old key.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じ種類の定義が同じキーを使うと、同じストアを共有します。localStorageやsessionStorage、Cookieなら、保存した値も1つです。種類が違えば、同じキーでも別の状態です。モジュールの仕組みでは重なりを見つけられないので、キーはアプリ全体で重ならない名前にしてください。',
              en: 'Two definitions of the same kind under one key share one store, and for localStorage, sessionStorage and cookies one stored value too. Different kinds never collide, even under the same key. Nothing in the module system can catch an overlap, so give each key a name that is unique across the app.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/color-scheme`は、`color-scheme`というキーの`defineLocalState`で好みを保存しています。同じアプリでは、このキーをlocalStorageの状態に使わないでください。',
                en: '`@k8ordo/color-scheme` keeps its preference in a `defineLocalState` keyed `color-scheme`. In the same app, do not give a local state that key.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="schema"
        title={text({ ja: 'フィールドの要る置き場所', en: 'Where fields go' })}
      >
        <CodeBlock
          code={ABSENCE}
          lang="ts"
          marks={{ 4: 'highlight' }}
          title="src/state.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'フィールドを宣言するのは、URLやストレージ、履歴エントリから値を読み戻す置き場所です。読み戻す値には、利用者が書き換えたURLや古いコードが書いたストレージ、セッションの復元で戻った履歴エントリの状態があります。こうした値は入力として扱われ、読むたびにフィールドを通ります。',
              en: 'Fields belong to the places that read values back from the URL, storage or the history entry. Such values include a URL a visitor edited, Web Storage or a cookie older code wrote, and entry state a session restore revived. They are treated as input and pass through the fields on every read.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どのフィールドも、値が無くても読めます。無い値は`default`に書いた値を読み、`default`が無ければ種類ごとの空の値を読みます。ハイライトした`pageSize`のように空の値の無い種類は`undefined`を読み、型にも`undefined`が入ります。',
              en: 'Every field reads a missing value. It reads as the `default` the field declares, or else as its kind’s empty value. A kind with no empty value, like the highlighted `pageSize`, reads as `undefined`, and its type includes `undefined`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'メモリだけはフィールドを持ちません。値が実行環境の外へ出ず、型の付いた`update()`だけが書き込むので、確かめ直すものがありません。',
              en: 'Memory alone has no fields. Its values never leave the runtime and the typed `update()` is their only writer, so there is nothing to check again.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
