import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const DEFINITION = `defineLocalState('color-scheme', {
  fields: { preference: field.enum(['light', 'dark']) },
});`;

const READ = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function StoredPreference() {
  const [{ preference }] = useColorScheme();

  return <output>{preference ?? 'nothing chosen'}</output>;
}`;

export default function ColorSchemeStoragePage() {
  return (
    <DocPage
      introduction={text({
        ja: '訪問者が選んだ配色は、`@k8ordo/state`のローカル状態としてlocalStorageに保存されます。保存される値の形と、選んだ値の読み方が分かります。',
        en: 'The visitor’s choice is stored in localStorage as an `@k8ordo/state` local state. You will learn the stored shape and how to read the choice.',
      })}
      path="/:locale/color-scheme/storage"
    >
      <DocSection
        id="definition"
        title={text({ ja: '保存先の定義', en: 'The stored state' })}
      >
        <CodeBlock
          callouts={{
            1: text({
              ja: '状態の名前。localStorageのキーは`k8ordo-state:color-scheme`',
              en: 'The state’s name. The localStorage key is `k8ordo-state:color-scheme`',
            }),
            2: text({
              ja: '`default`が無いので、無い値は`undefined`。「何も選んでいない」',
              en: 'No `default`, so an absent value is `undefined`: “nothing chosen”',
            }),
          }}
          code={DEFINITION}
          lang="ts"
          marks={{ 1: 'highlight', 2: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/color-scheme`は、この定義をパッケージの中に持ち、exportしません。読み書きは`useColorScheme()`だけで行います。`defineLocalState`の仕組みは`@k8ordo/state`の',
              en: '`@k8ordo/color-scheme` keeps this definition inside the package and does not export it; `useColorScheme()` is the one way to read and change it. How `defineLocalState` works is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/state/storage" />
          <Rich>
            {text({ ja: 'を見てください。', en: ' in `@k8ordo/state`.' })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザの開発者ツールでは、このキーで保存した値を確かめられます。',
              en: 'In a browser’s developer tools, the stored value is under this key.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '初めて訪れたときのOSの設定が、選択として保存されることはありません。',
              en: 'The OS setting on the first visit is never stored as a choice.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="rows"
        title={text({ ja: '保存される値', en: 'What is stored' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'localStorageに書き込むのは、`useColorScheme()`が返す`update`を呼んだときだけです。呼び方ごとに、保存される値は次のようになります。',
              en: 'localStorage is written only when the `update` from `useColorScheme()` is called. Here is what each call stores.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '一度も選んでいない：何も保存されていません。`localStorage.getItem`は`null`を返します。',
              en: 'Never chose: nothing is stored, and `localStorage.getItem` returns `null`.',
            }),
            text({
              ja: '`update({ preference: \'dark\' })`：`{"preference":"dark"}`が保存されます。',
              en: '`update({ preference: \'dark\' })`: `{"preference":"dark"}` is stored.',
            }),
            text({
              ja: '`update({ preference: \'light\' })`：`{"preference":"light"}`が保存されます。',
              en: '`update({ preference: \'light\' })`: `{"preference":"light"}` is stored.',
            }),
            text({
              ja: '`update({ preference: undefined })`：`{}`が保存されます。',
              en: '`update({ preference: undefined })`: `{}` is stored.',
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
              ja: '`preference`の無い`{}`は、読む側には何も保存されていないのと同じです。どちらも「何も選んでいない」として読まれ、定義の既定値が使われます。',
              en: 'When read, `{}` is the same as nothing stored. Both mean nothing chosen, and the definition’s default applies.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '既定値は保存されません。`defineColorScheme`の`defaultPreference`を変えたときの動作は',
              en: 'The default is never stored. What changing the `defaultPreference` of `defineColorScheme` does is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/color-scheme/switcher" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サイトのデータの保存を止めたブラウザでは、選択を保存できません。スクリプトとプロバイダは定義の`defaultPreference`で描画します。`update`で選んだ配色は、次に読み込むまでメモリに残ります。',
              en: 'A browser that blocks site data cannot store a choice. The script and the provider apply the definition’s `defaultPreference`, and a scheme set with `update` stays in memory until the next load.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="read"
        title={text({ ja: '選んだ値の読み取り', en: 'Reading the choice' })}
      >
        <CodeBlock
          code={READ}
          lang="tsx"
          marks={{ 6: 'highlight' }}
          title="stored-preference.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "どのClient Componentでも、`useColorScheme()`の`preference`で保存した値を読めます。値は`'light'`か`'dark'`か`undefined`です。サーバーの描画とハイドレーションの描画では`undefined`です。",
              en: "Any Client Component reads the stored value as `preference` from `useColorScheme()`: `'light'`, `'dark'` or `undefined`. In the server render and the hydration render, it is `undefined`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '画面に適用中の配色は、同じ値の`scheme`です。',
              en: 'The scheme currently applied is `scheme`, beside it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '最初の描画の前に動く自前のインラインスクリプトでは、保存した値ではなく`<html>`の`dark`クラスを読みます。`ColorSchemeScript`の後ろに置いたスクリプトが動くときには、保存した選択と既定値、OSの設定から決めたクラスがもう付いています。',
              en: 'An inline script of your own that runs before the first paint reads the `dark` class on `<html>`, not the stored value. By the time a script placed after `ColorSchemeScript` runs, the class is already set from the stored choice, the default and the OS setting.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="tabs"
        title={text({ ja: 'ほかのタブとの同期', en: 'Syncing across tabs' })}
      >
        <p>
          <Rich>
            {text({
              ja: '別のタブで選び直した配色は、`storage`イベントでこのタブのプロバイダにも反映されます。`<html>`のクラスもその場で変わります。別のタブでlocalStorageを消した場合も同じです。',
              en: 'A choice made in another tab reaches this tab’s provider through the `storage` event, and the class on `<html>` changes in place. The same happens when another tab clears localStorage.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`storage`イベントは、書き込んだタブ自身では発火しません。同じタブで`localStorage.setItem`を直接呼んでも、再読み込みするまでプロバイダには反映されません。選択を変えるときは`useColorScheme()`の`update`を使います。',
                en: 'The `storage` event does not fire in the tab that wrote. A direct `localStorage.setItem` in the same tab is not reflected in the provider until a reload. Change the choice through the `update` of `useColorScheme()`.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="beside"
        title={text({ ja: 'ほかの設定', en: 'Other preferences' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ほかの表示の設定は、別の名前で定義した自前の`defineLocalState`に保存します。書き方は`@k8ordo/state`の',
              en: 'Store other display preferences in a `defineLocalState` of your own under another name. See ',
            })}
          </Rich>
          <PageLink path="/:locale/state/storage" />
          <Rich>
            {text({ ja: 'を見てください。', en: ' in `@k8ordo/state`.' })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーが値で応答を変える設定は、localStorageではなくCookieに置きます。どの設定をどこに置くかは',
              en: 'A preference the server answers by goes in a cookie, not in localStorage. Which preference goes where is set out in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/request" />
          <Rich>
            {text({
              ja: 'の「設定の置き場所」を見てください。',
              en: ', under “Where a preference is kept”.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: "アプリの中で`defineLocalState('color-scheme', …)`を定義しないでください。`@k8ordo/state`は種類と名前ごとに1つのストアを作るので、`@k8ordo/color-scheme`と同じストアと保存した値を共有します。エラーにはなりません。開発サーバーがモジュールを評価し直したときも同じ名前で定義し直されるため、`@k8ordo/state`には2つ目の定義と見分けられないのです。`defineSessionState`や`defineCookieState`で同じ名前を使うのは構いません。種類が違えば別の置き場所です。",
                en: "Do not define `defineLocalState('color-scheme', …)` in the application. `@k8ordo/state` keeps one store per kind and name, so it would share `@k8ordo/color-scheme`’s store and stored value, and no error says so: a dev server re-evaluating a module defines the same name again, which `@k8ordo/state` cannot tell from a second definition. `defineSessionState` or `defineCookieState` may use the name; a different kind is a different place.",
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
