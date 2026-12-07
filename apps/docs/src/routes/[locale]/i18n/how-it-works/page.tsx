import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const SIDES = `server   locales.run('en', fn)        → AsyncLocalStorage
         [locale] accepts 'en'        → AsyncLocalStorage
         text({ …, en: 'Home' })      → reads the storage → 'Home'

browser  location.pathname '/en/ui'   → first segment 'en'
         text({ …, en: 'Home' })      → reads the URL     → 'Home'`;

const SETTINGS = `import { text } from '@k8ordo/i18n';

import { SaveButton } from '../../../components/save-button';

export default function SettingsPage() {
  return (
    <form>
      <h1>{text({ ja: '設定', en: 'Settings' })}</h1>
      <SaveButton />
    </form>
  );
}`;

const SAVE = `'use client';

import { text } from '@k8ordo/i18n';

export function SaveButton() {
  return (
    <button type="submit">
      {text({ ja: '保存', en: 'Save' })}
    </button>
  );
}`;

export default function I18nHowItWorksPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/i18n`がロケールの読み取りをいつ、どこで行うかと、保証することとしないことが分かります。',
        en: 'When and where `@k8ordo/i18n` reads the locale, and what it does and does not guarantee.',
      })}
      path="/:locale/i18n/how-it-works"
    >
      <DocSection
        id="where"
        title={text({
          ja: 'ロケールを読む場所',
          en: 'Where the locale is read',
        })}
      >
        <CodeBlock code={SIDES} lang="text" />
        <p>
          <Rich>
            {text({
              ja: '`text`はロケールを引数やプロバイダから受け取らず、呼ばれたときに自分で読みます。読む場所はサーバーとブラウザで違います。どちらで動いているかは、モジュールを読み込んだ時点で`document`が定義されているかで1度だけ決まります。',
              en: '`text` is handed the locale neither as an argument nor by a provider; it reads it when called. Where it reads from differs between the server and the browser, and which side it is on is decided once, when the module loads, by whether `document` is defined.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="server"
          title={text({ ja: 'サーバー', en: 'Server' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'サーバーでは、`run`に渡したロケールと、`[locale]`のルートが受け付けたロケールを`AsyncLocalStorage`に置きます。同時に描画しているリクエストがいくつあっても、ロケールは混ざりません。`AsyncLocalStorage`は`process.getBuiltinModule`で取り出し、`node:async_hooks`はimportしません。そのため、同じビルドをブラウザでもそのまま読み込めます。',
                en: 'On the server, the locale passed to `run` and the locale a `[locale]` route accepted are kept in `AsyncLocalStorage`, so concurrent renders never mix their locales. `AsyncLocalStorage` is reached through `process.getBuiltinModule`, with no import of `node:async_hooks`. So the same build loads in a browser unchanged.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'RSCの環境と、Client ComponentをHTMLにするSSRの環境は、同じプロセスの中の別のモジュールグラフです。両方が同じロケールを読めるように、ストレージは`globalThis`に置きます。',
                en: 'The RSC environment and the SSR environment, where Client Components become HTML, are separate module graphs in one process. The storage lives on `globalThis` so that both read the same locale.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`run`は、`fn`とそこから始まる処理だけにロケールを設定します。`locales.params`はデータで、それ自体はロケールを設定しません。ルートのパラメータを読んで、受け付けたロケールを今のロケールにするのは`@k8ordo/framework`です。どの描画がそのロケールで動くかは、`@k8ordo/framework`の',
                en: '`run` sets the locale for `fn` and whatever it starts, and nothing else. `locales.params` is data and sets nothing itself: `@k8ordo/framework` reads a route’s params and makes the locale accepted there the current one. For which renders run in that locale, see `@k8ordo/framework`’s ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/params" />
            <Rich>{see}</Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="browser"
          title={text({ ja: 'ブラウザ', en: 'Browser' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'ブラウザでは、`location.pathname`からViteの`base`を除いた最初の区間を、`text`を呼ぶたびに読みます。',
                en: 'In the browser, `text` reads the first segment of `location.pathname` below Vite’s `base` every time it is called.',
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="last-set"
        title={text({ ja: '集合の登録', en: 'Set registration' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`defineLocales`は集合を返すほかに、既定のロケールと`is`を`globalThis`に登録します。`text`は集合を受け取らないので、ここから既定のロケールと、区間がロケールかどうかを判定する`is`を読みます。',
              en: 'Besides returning the set, `defineLocales` registers the default locale and `is` on `globalThis`. `text` takes no set, so this is where it reads the default locale and `is`, the membership check, from.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '集合が登録される前に`text`を呼ぶと、`text: no locale set is defined in this browser`（サーバーでは`on this server`）のエラーになります。区間がロケールかどうかも、既定のロケールも、集合が無いと決まらないからです。`@k8ordo/framework`は、ブラウザでもサーバーでも、どのルートのファイルよりも先に`src/i18n.ts`を読みます。',
              en: '`text` called before any set is registered throws `text: no locale set is defined in this browser` (`on this server` on a server). Without the set, neither whether a segment is a locale nor the default is known. `@k8ordo/framework` loads `src/i18n.ts` before any route file, in the browser and on the server.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '登録は、後から定義した集合で上書きされます。開発サーバーがロケールを足した`i18n.ts`を評価し直したとき、次に呼ぶ`text`が新しい集合を読めるようにするためです。',
              en: 'The last definition wins, so that when a dev server evaluates `i18n.ts` again after a locale is added, the next `text` call reads the new set.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'テストや補助関数の中で別の集合を定義すると、それ以降のすべての`text`がその集合を読みます。直し方は',
                en: 'Define another set inside a test or a helper, and every `text` call after it reads that set. For the fix, see ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/testing" />
            <Rich>{see}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="bundle"
        title={text({ ja: 'バンドルに入る文言', en: 'Text in the bundle' })}
      >
        <CodeBlock
          callouts={{
            8: text({
              ja: 'サーバーで呼ばれ、バンドルに入らない',
              en: 'Called on the server, never bundled',
            }),
          }}
          code={SETTINGS}
          lang="tsx"
          marks={{ 8: 'highlight' }}
          title="src/routes/[locale]/settings/page.tsx"
        />
        <CodeBlock
          callouts={{
            8: text({
              ja: 'jaとenの文がどちらもバンドルに入る',
              en: 'Bundled with both ja and en',
            }),
          }}
          code={SAVE}
          lang="tsx"
          marks={{ 8: 'highlight' }}
          title="src/components/save-button.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server Componentに書いた`text`は、サーバーで呼ばれます。返した文はHTMLに入り、ブラウザのバンドルには入りません。',
              en: '`text` written in a Server Component is called on the server. The text it returns goes into the HTML, not into the browser bundle.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Client Componentは、自分の中の`text`の呼び出しを持ってバンドルに入ります。呼び出しはそれぞれ、すべてのロケールの文を持ちます。Client Componentがimportする、`text`を呼ぶ関数も同じです。',
              en: 'A Client Component ships with its own `text` calls, each holding its text in every locale. So does a function calling `text` that a Client Component imports.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'アプリ全体の辞書はありません。そのため、ブラウザに送る辞書を選んだり、ロケールごとに分けたりする仕組みもありません。',
              en: 'There is no dictionary of the whole app, so there is nothing to choose or split per locale before it is sent.',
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
              ja: '一覧に無いロケールは、`locales.params`が受け付けません。ブラウザでは、URLの先頭の区間が一覧に無ければ、`text`と`getLocale()`は既定のロケールを使います。',
              en: '`locales.params` refuses a locale outside the list. In the browser, `text` and `getLocale()` use the default locale when the first segment of the URL is outside the list.',
            }),
            text({
              ja: '集合が無いところで呼んだ`text`はエラーになります。どれかのロケールの文を推して返すことはありません。',
              en: '`text` called where no set is defined throws. It never guesses a locale’s text.',
            }),
            text({
              ja: '`run`が設定したロケールは、`fn`とそこから始まる処理の中でだけ読まれます。同時に処理しているほかのリクエストには使われません。',
              en: 'A locale `run` set is read only inside `fn` and whatever it starts. It is never used for another request being handled at the same time.',
            }),
            text({
              ja: '`AsyncLocalStorage`の無いサーバーのランタイムでは、`run`がエラーになります。`@k8ordo/framework`がロケールを受け付けるときも同じです。既定のロケールで描画を続けることはありません。',
              en: 'On a server runtime without `AsyncLocalStorage`, `run` throws, and so does `@k8ordo/framework` as it accepts a locale. Neither goes on to render in the default locale.',
            }),
            text({
              ja: '`text`と`getLocale()`はフックではありません。Server ComponentとClient Componentのどちらでも、イベントハンドラや`text`を呼ぶ関数の中でも呼べます。',
              en: '`text` and `getLocale()` are not hooks. They can be called in a Server Component or a Client Component, in an event handler, or inside a function that calls `text`.',
            }),
            text({
              ja: 'Server Componentに書いた`text`の文は、ブラウザのバンドルに入りません。',
              en: 'Text written with `text` in a Server Component never reaches the browser bundle.',
            }),
            text({
              ja: 'ロケールが欠けた`text`の呼び出しは、ロケールの型が`Register`に登録されていれば型エラーになります。型を通り抜けた欠けは、呼んだ時点で`TypeError`になり、`undefined`は返しません。',
              en: 'A `text` call missing a locale is a type error once `Register` carries the locale type. A gap that gets past the types throws a `TypeError` where `text` is called, and never returns `undefined`.',
            }),
            text({
              ja: '1つのロケールに書けるのは、文字列かReactの要素1つです。オブジェクトや関数を書くと型エラーになります。',
              en: 'A locale takes a string or one React element. An object or a function is a type error.',
            }),
            text({
              ja: '`dateTimeFormat`は、サーバーでもどのブラウザでも、ロケールの`timeZone`で日付を書きます。',
              en: '`dateTimeFormat` writes a date in the locale’s `timeZone`, on the server and in every browser.',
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
              ja: '`text`と`getLocale()`は、URLの変化を購読しません。ブラウザでは、呼んだ時点のURLを読むだけです。',
              en: '`text` and `getLocale()` do not subscribe to the URL. In the browser, they read it at the moment they are called.',
            }),
            text({
              ja: '`text`が返した文字列は、あとからロケールが変わっても変わりません。モジュールのトップレベルで呼ぶと、読み込んだときのロケールで固定されます。',
              en: 'A string `text` returned does not change when the locale does. Called at the top level of a module, it stays in the locale of the moment the module loaded.',
            }),
            text({
              ja: 'モジュールのトップレベルの`text`は、実行時にエラーになりません。ロケールが1つで`[locale]`の無いアプリと見分けられないためです。',
              en: '`text` at the top level of a module raises no error at run time. It cannot be told apart from an app with one locale and no `[locale]`.',
            }),
            text({
              ja: 'サーバーでは、`[locale]`のルートも`run`もロケールを設定していない処理の`text`は、既定のロケールの文を返します。リクエストのURLやヘッダーは読みません。',
              en: 'On the server, `text` called where neither a `[locale]` route nor `run` has set a locale returns the default locale’s text. It does not read the request’s URL or headers.',
            }),
            text({
              ja: '`locales.params`は、読んでもロケールを設定しません。`@k8ordo/framework`の外で`[locale]`のルートを作るときは、`run`でロケールを設定します。',
              en: '`locales.params` sets no locale when it is read. A `[locale]` route made outside `@k8ordo/framework` sets its locale with `run`.',
            }),
            text({
              ja: 'Client Componentに書いた`text`は、すべてのロケールの文を持ってブラウザのバンドルに入ります。ロケールごとにバンドルを分けません。',
              en: '`text` written in a Client Component ships to the browser with its text in every locale. The bundle is not split per locale.',
            }),
            text({
              ja: '`dateTimeFormat`を通さない日付と、今からの相対時間は、サーバーとブラウザで同じになるとは限りません。',
              en: 'A date not written through `dateTimeFormat`, and a time relative to now, can differ between the server and the browser.',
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
