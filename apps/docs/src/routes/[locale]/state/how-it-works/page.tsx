import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const SHAPE = `shared   definePageState / defineLocalState / defineSessionState
         defineCookieState / defineMemoryState
           ↓ import                     ↓ import
server   parseUrl(searchParams)       client   useAppState(def)
         parseCookies(cookies)                 → [state, update]
         href(path, values)
         <StateSeed search cookies>`;

export default function StateHowItWorksPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/state`が状態の読み書きをいつ、どこで行うかと、保証することとしないことが分かります。',
        en: 'When and where `@k8ordo/state` reads and writes state, and what it does and does not guarantee.',
      })}
      path="/:locale/state/how-it-works"
    >
      <DocSection
        id="shape"
        title={text({ ja: '定義とストア', en: 'Definitions and stores' })}
      >
        <CodeBlock code={SHAPE} lang="text" />
        <p>
          <Rich>
            {text({
              ja: '定義は、フィールドの宣言と純粋な関数だけを持つデータです。メモリの状態はフィールドの代わりに初期値を持ちます。モジュールを読み込んでも`navigation`や`localStorage`、`document.cookie`には触れません。定義はサーバーでもテストでもそのままimportできます。',
              en: 'A definition is plain data: field declarations and pure functions, or initial values in place of fields for memory state. Loading the module touches neither `navigation`, `localStorage` nor `document.cookie`, so a definition imports as is on the server and in tests.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ストアは、`useAppState`が最初に呼ばれたときにブラウザで作られます。登録のキーは、置き場所の種類と定義の文字列のキーの組です。HMRで定義のモジュールが評価し直されても、キーが同じなら同じストアにつながります。',
              en: 'The store is created in the browser by the first `useAppState` call and registered under the place’s kind and the definition’s string key. An HMR re-evaluation of the definition module reconnects to the same store as long as the key is the same.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーではストアを作りません。サーバーの描画とハイドレーションの描画では、`useAppState`は既定値を返します。メモリの状態なら初期値です。`StateSeed`の下では、ページの状態の`url`とCookieの状態がリクエストの値になります。`@k8ordo/framework`のserverモードでは、フレームワークがどのページにもリクエストの値を渡します。ブラウザの値に切り替わるのは、ハイドレーションのあとです。',
              en: 'No store is created on the server. In the server render and the hydration render, `useAppState` returns the defaults, or a memory state’s initial values. Below a `StateSeed`, a page state’s `url` values and a cookie state take the request’s values instead, and `@k8ordo/framework`’s server mode seeds every page by itself. The browser’s values take over after hydration.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="no-provider"
        title={text({ ja: 'Providerが無い理由', en: 'No Provider' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'URLと履歴エントリ、Web StorageとCookieは、どれもブラウザに1つずつしかありません。ストアはそれをそのまま読み書きするので、Providerで範囲を分ける必要がありません。',
              en: 'The URL, the history entry, Web Storage and the cookie jar each exist once in the browser. The stores read and write them directly, so there is nothing for a Provider to scope.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'その代わり、ストアはテストをまたいで残ります。テストごとに`resetState()`で消す手順は「',
              en: 'The flip side is that a store outlives each test. Clearing it with `resetState()` after every test is covered in “',
            })}
          </Rich>
          <PageLink path="/:locale/state/testing" />
          <Rich>{text({ ja: '」にあります。', en: '”.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="router"
        title={text({ ja: 'ルーターに求めること', en: 'Router requirements' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ルーターに左右されるのは、URLを変える`update()`だけです。`navigate`イベントを`intercept()`するルーターが要ります。リンクとGETフォーム、URLを変えない`update()`には何も要りません。',
              en: 'Only an `update()` that changes the URL depends on the router: it needs one that calls `intercept()` on the `navigate` event. Links, GET forms and an `update()` that leaves the URL alone need nothing.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'URLを変える`update()`は`navigation.navigate()`を呼びます。`@k8ordo/router`の下では、pathnameが同じ遷移は状態の変更として扱われます。`@k8ordo/framework`のページもその下にあります。再マウントは起きず、スクロールとフォーカスもそのままです。`update()`が新しい値を描画済みなので、`finished`はその遷移が終わると解決します。',
              en: 'An `update()` that changes the URL calls `navigation.navigate()`. Under `@k8ordo/router`, which includes every page rendered by `@k8ordo/framework`, a navigation that keeps the pathname is treated as a state change. Nothing remounts, and scroll and focus stay where they are. `update()` has already rendered the new values, so `finished` settles once that navigation does.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`のserverモードで`search`をexportしたページだけは、クエリが変わると読み込み直され、`finished`はその表示を待ちます（詳しくは「',
              en: 'Only a page that exports `search` under `@k8ordo/framework`’s server mode loads again when the query moves, and `finished` waits until it is on screen (see “',
            })}
          </Rich>
          <PageLink path="/:locale/framework/params" />
          <Rich>{text({ ja: '」）。', en: '”).' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="salvage"
        title={text({ ja: '宣言に合わない値', en: 'Values a field refuses' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'URLや履歴エントリ、Web Storage、Cookieから読み戻した値は入力として扱い、次のように読みます。',
              en: 'A value read back from the URL, the history entry, Web Storage or a cookie is treated as input, and read like this.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '各フィールドを、そのフィールドの宣言で読みます。読めたフィールドは値を保ち、読めなかったフィールドだけが既定値に戻ります。',
              en: 'Each field is read by its own declaration. A field that reads keeps its value, and only a field that does not falls back to its default.',
            }),
            text({
              ja: '`field.object()`は、中のフィールドを同じように1つずつ読みます。配列は読めた要素だけを残し、配列でない値は既定値に戻します。',
              en: 'A `field.object()` is read the same way, one field inside it at a time. A list keeps the items it accepts, and a value that is not an array falls back to the default.',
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
              ja: 'どの宣言も、自分が読んだ値をもう一度読むと同じ値になります。真偽値は`true`か`false`、日付は文字列のままなので、JSONに書いて読み戻しても変わりません。',
              en: 'Every declaration reads its own output back unchanged. A boolean stays `true` or `false` and a date stays a string, so writing them to JSON and reading them back changes nothing.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update()`で書いた`url`の値は、クエリ文字列にしてから訪問者のURLと同じ手順で読み直します（詳しくは「',
              en: 'A `url` value written by `update()` is turned into a query string and read again, the same way a visitor’s URL is read (see “',
            })}
          </Rich>
          <PageLink path="/:locale/state/url" />
          <Rich>
            {text({
              ja: '」）。`entry`とWeb Storage、Cookieは、書いた値を文字列にせず、そのままフィールドで読み直します。',
              en: '”). `entry`, Web Storage and cookies read the written values through the fields again as they are, without a string in between.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="change"
        title={text({ ja: '変更の検出', en: 'Change detection' })}
      >
        <p>
          <Rich>
            {text({
              ja: '比べるキーは定義が持っています。宣言したフィールドのキーか、メモリの状態なら初期値のキーです。変更の有無はキーごとに判定します。',
              en: 'The keys to compare come from the definition: the declared fields’ keys, or a memory state’s initial values. Whether something changed is decided key by key.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '配列とプレーンなオブジェクトは中身を、それ以外は`Object.is`で比べます。`Date`や`Map`、クラスのインスタンスは参照で比べるので、同じ時刻を指す新しい`Date`も変わったものとして扱います。',
              en: 'Arrays and plain objects are compared by content, everything else with `Object.is`. A `Date`, a `Map` or a class instance compares by reference, so a new `Date` for the same moment still counts as a change.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="shared"
        title={text({ ja: '共有される置き場所', en: 'Shared places' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'URLと履歴エントリは、ほかの定義やルーター、計測用のパラメータとも共有しています。ページの状態が書き換えるのは、自分のパラメータと、履歴エントリの中の自分の名前空間だけです。ほかの値は書き込みのたびに引き継ぎます。',
              en: 'The URL and the history entry are shared with other definitions, the router and tracking parameters. A page state rewrites only its own parameters, and only its own namespace in the entry state. Every other value is carried over with each write.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '書き込む値は、その時点のブラウザの値にバッチの変更を重ねて作ります。描画した値から作ると、ほかのタブやほかの定義がその間に書いた値を消してしまいます。書き込み前のバッチがある間にほかの書き込みが入っても、バッチの変更はその上に残ります。',
              en: 'What is written is built from the browser’s values at that moment with the batch on top. Building it from the rendered values would erase what another tab or another definition wrote in between. When another write lands while a batch is still pending, the batch stays on top of it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieの書き込みは非同期なので、1つずつ順に行います。次の書き込みは、前の書き込みが終わってから今の値を読みます。2つのバッチが互いのフィールドを古い値で上書きすることはありません。',
              en: 'Cookie writes are asynchronous, so they run one at a time. The next write reads the cookie only after the previous one has landed. Two batches never overwrite each other’s fields with stale values.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="guarantees"
        title={text({ ja: '保証すること', en: 'Guarantees' })}
      >
        <ul>
          {[
            text({
              ja: '置き場所から読み戻した値が宣言に合わなくても、読むときにエラーにはなりません。合わない値は既定値に戻ります。',
              en: 'Reading a value back from its place never throws, even when its field refuses it. A refused value falls back to its default.',
            }),
            text({
              ja: 'フィールドを持つ置き場所では、`update()`が次の描画に反映する値はフィールドを通った値です。',
              en: 'In every place with fields, the values `update()` hands the next render have passed through them.',
            }),
            text({
              ja: '`url`と`entry`を両方変える`update()`は、1回の`navigation.navigate()`で同じ履歴エントリに書き込みます。戻る/進むでは、両方が一緒に戻ります。',
              en: 'An `update()` that changes both `url` and `entry` writes them to one history entry in a single `navigation.navigate()`. Back and forward bring both back together.',
            }),
            text({
              ja: '書き込みは、そのバッチで変えたフィールドだけを今のブラウザの値に重ねます。それ以外の値は、その間にほかのタブやほかの定義が書いたもののまま残ります。',
              en: 'A write lays only the fields its batch changed over the browser’s current values. Everything else keeps what another tab or another definition wrote in the meantime.',
            }),
            text({
              ja: '変わらなかったフィールドは前と同じ参照を保ちます。キーを指定した購読は、そのキーが変わったときだけ再描画します。',
              en: 'A field that did not change keeps its previous reference. A subscription to some keys re-renders only when one of those keys changed.',
            }),
            text({
              ja: 'サーバーの描画とハイドレーションの描画は、いつも同じ値で行います。',
              en: 'The server render and the hydration render always show the same values.',
            }),
            text({
              ja: '`@k8ordo/router`と`@k8ordo/framework`の下では、ページの状態は、それを描くページのURLの値を読みます。次のページの読み込み中に画面に残るページは、離れる前の値のままです。次のページは最初の描画から、自分のURLの値で描かれます。',
              en: 'Under `@k8ordo/router` and `@k8ordo/framework`, a page state reads the URL of the page it renders in. While the next page loads, the page still on screen keeps the values it was left with, and the next page renders with its own URL’s from its first render.',
            }),
            text({
              ja: '次のページの読み込み中に、離れていくページで呼んだ`update()`は何も書きません。`finished`はすぐに解決します。',
              en: 'An `update()` called from the page being left while the next page loads writes nothing, and its `finished` settles at once.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection
        id="non-guarantees"
        title={text({ ja: '保証しないこと', en: 'Not guaranteed' })}
      >
        <ul>
          {[
            text({
              ja: '同じ種類の定義が同じキーを使っても、エラーにも警告にもなりません。2つの定義は同じストアを共有します。',
              en: 'Two definitions of the same kind under one key raise no error and no warning. They share one store.',
            }),
            text({
              ja: 'サーバーの描画は、localStorageとsessionStorage、`entry`の値を反映しません。サーバーはこれらの置き場所を読めません。',
              en: 'The server render never reflects localStorage, sessionStorage or `entry` values. The server cannot read those places.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
          <li>
            <Rich>
              {text({
                ja: '`navigate`イベントを`intercept()`しないルーターの下では、URLを変える`update()`がドキュメント全体の読み込みになります。History APIで代わりに書く仕組みはありません。',
                en: 'Under a router that does not call `intercept()` on the `navigate` event, an `update()` that changes the URL is a full document load. There is no History API fallback.',
              })}
            </Rich>
            <Rich>
              {text({
                ja: '今のNext.jsがこれに当たります。詳しくは「',
                en: ' Next.js is one today; see “',
              })}
            </Rich>
            <PageLink path="/:locale/state/nextjs" />
            <Rich>{text({ ja: '」を見てください。', en: '”.' })}</Rich>
          </li>
          {[
            text({
              ja: 'フィールドは1つの値を読むだけで、値を変換しません。フィールドをまたいだ組み合わせも確かめないので、`from`の日付が`to`より後でも、それぞれが読めればそのまま返します。',
              en: 'A field reads one value and never transforms it. Nothing checks a combination across fields either: a `from` date after its `to` comes back as it is, as long as each reads.',
            }),
            text({
              ja: 'その場で書き換えた値は、変更として検出しません。入れ子のオブジェクトを書き換えても、再描画は起きません。',
              en: 'A value mutated in place is not detected as a change. Mutating a nested object re-renders nothing.',
            }),
            text({
              ja: 'メモリの状態の値は検証しません。フィールドを持たないので、`update()`に渡した値がそのまま入ります。',
              en: 'Memory state values are not validated. With no fields, whatever `update()` receives goes in as it is.',
            }),
            text({
              ja: 'Web StorageとCookieへの書き込みは、容量の上限や4KBを超えるCookieで拒まれることがあります。そのときも描画した値は残り、`update()`のハンドルがrejectします。',
              en: 'A write to Web Storage or a cookie can be refused, by a full quota or a cookie over 4 KB. The rendered value stays, and the `update()` handle rejects.',
            }),
            text({
              ja: 'サイトのデータの保存を止めたブラウザでは、localStorageとsessionStorageを読むと`SecurityError`になります。`defineLocalState`と`defineSessionState`の状態は既定値で描画します。`update()`で変えた値は次に読み込むまでメモリに残り、ハンドルはそのエラーでrejectします。',
              en: 'A browser that blocks site data fails with a `SecurityError` on any read of localStorage or sessionStorage. `defineLocalState` and `defineSessionState` state render their defaults. A value set with `update()` stays in memory until the next load, and the handle rejects with that error.',
            }),
            text({
              ja: 'どのページを描いているかを知らせないルーターの下では、ページの状態はURLに従います。`@k8ordo/router/host`で作った自前のホストも、`TreePathname`を配らなければこれに当たります。',
              en: 'Under a router that does not say which page a component renders in, a page state follows the URL. A host of your own built on `@k8ordo/router/host` is one, unless it provides `TreePathname`.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>
    </DocPage>
  );
}
