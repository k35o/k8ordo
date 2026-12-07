import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { SchemeInspector } from '../../../../demos/color-scheme/how-it-works/scheme-inspector';

const RULE = `const resolve = (
  preference: ColorScheme | undefined,
  defaultPreference: ColorSchemePreference,
  systemDark: boolean,
): ColorScheme => {
  const chosen =
    preference ??
    (defaultPreference === 'system' ? undefined : defaultPreference);
  return chosen ?? (systemDark ? 'dark' : 'light');
};`;

const SCRIPT = `(() => {
  const s = (() => {
    try {
      const v = JSON.parse(
        localStorage.getItem('k8ordo-state:color-scheme'),
      );
      return v !== null && typeof v === 'object' && !Array.isArray(v)
        ? v
        : null;
    } catch {
      return null;
    }
  })();
  const v = s && s.preference;
  const p = v === 'dark' || v === 'light' ? v : 'system';
  if (
    p === 'dark' ||
    (p !== 'light' &&
      matchMedia('(prefers-color-scheme: dark)').matches)
  )
    document.documentElement.classList.add('dark');
})();`;

const POSITION = `<head>
  <meta charset="utf-8" />
  <script>(() => { … })()</script>
  <link rel="stylesheet" href="/assets/index.css" />
</head>`;

const READS_STORE = `const useReadsStore = (): boolean =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

useEffect(() => {
  if (!readsStore) return;
  document.documentElement.classList.toggle(
    DARK_CLASS,
    scheme === 'dark',
  );
}, [readsStore, scheme]);`;

export default function ColorSchemeHowItWorksPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/color-scheme`が配色の決定と`dark`クラスの付け外しをいつ、どこで行うかと、保証することとしないことが分かります。',
        en: 'When and where `@k8ordo/color-scheme` decides the scheme and toggles the `dark` class, and what it does and does not guarantee.',
      })}
      path="/:locale/color-scheme/how-it-works"
    >
      <DocSection
        id="rule"
        title={text({ ja: '配色を決める規則', en: 'The rule' })}
      >
        <CodeBlock
          code={RULE}
          lang="ts"
          marks={{ 7: 'highlight', 8: 'highlight', 9: 'highlight' }}
          title="scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '配色は次の順に決まります。',
              en: 'The scheme is decided in this order:',
            })}
          </Rich>
        </p>
        <ol>
          {[
            text({
              ja: "訪問者が`'light'`か`'dark'`を選んでいれば、その配色になります。",
              en: "If the visitor chose `'light'` or `'dark'`, that is the scheme.",
            }),
            text({
              ja: "選んでいなければ、定義の`defaultPreference`を見ます。`'light'`か`'dark'`なら、その配色になります。",
              en: "Otherwise the definition’s `defaultPreference` is used, when it is `'light'` or `'dark'`.",
            }),
            text({
              ja: "既定値も`'system'`なら、`(prefers-color-scheme: dark)`に一致するかどうかで決まります。",
              en: "If the default is `'system'` too, `(prefers-color-scheme: dark)` decides.",
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ol>
        <p>
          <Rich>
            {text({
              ja: "保存した値がJSONのオブジェクトでないときや、`preference`が`'light'`でも`'dark'`でもないときは、「選んでいない」として読みます。ほかのフィールドは読みません。",
              en: "A stored value that is not a JSON object, or whose `preference` is neither `'light'` nor `'dark'`, reads as nothing chosen. No other field is read.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "「選んでいない」は、初めて訪れたときのOSの設定を保存したものではありません。既定値が`'system'`なら、選んでいない訪問者はあとでOSの設定を変えてもそれに従います。",
              en: "“Nothing chosen” is not the OS setting saved on the first visit. With a `'system'` default, a visitor who never chose follows the OS when its setting changes later.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="readers"
        title={text({
          ja: 'スクリプトとプロバイダ',
          en: 'Script and provider',
        })}
      >
        <CodeBlock
          callouts={{
            15: text({
              ja: '`defaultPreference`の値がここに入る',
              en: 'The `defaultPreference` goes here',
            }),
          }}
          code={SCRIPT}
          lang="js"
          marks={{ 15: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: "上は、`defaultPreference`が`'system'`のときにHTMLに書かれるインラインスクリプトを整形したコードです。同じ規則を、最初の描画の前はこのスクリプトが使い、ハイドレーションのあとはプロバイダが使います。",
              en: "Above is the inline script written into the HTML when `defaultPreference` is `'system'`, formatted for reading. The script applies the rule before the first paint, and the provider applies it after hydration.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Reactが動くのはJavaScriptを読み込んだあとで、ブラウザはその前に描画を始めることがあります。プロバイダのeffectだけでクラスを付けると、ダークを選んだ訪問者にライトの画面が一瞬見えます。',
              en: 'React starts after its JavaScript has loaded, and the browser may paint before that. If only the provider’s effect added the class, a visitor who chose dark would see a light page for a moment.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スクリプトでは`@k8ordo/state`のフィールドを使えないので、保存した値は手で確かめます。結果は、ストアがフィールドで読んだときと同じです。保存した値を読む式は、パッケージの中にある`@k8ordo/state`の定義の`inlineRead()`が作ります。キーと値の形も、その定義から取ります。',
              en: 'The script cannot use `@k8ordo/state`’s fields, so it checks the stored value by hand and gets the same result as the store. The expression that reads the stored value comes from `inlineRead()` of the `@k8ordo/state` definition inside the package, which gives the key and the shape too.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="position"
        title={text({ ja: 'スクリプトの位置', en: 'Script position' })}
      >
        <CodeBlock
          callouts={{
            3: text({
              ja: 'どのスタイルシートよりも前',
              en: 'Ahead of every stylesheet',
            }),
          }}
          code={POSITION}
          lang="html"
          marks={{ 3: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザは、HTMLを読み進めて`<script>`に着いた時点でそれを実行します。ただし、前にスタイルシートがあると、その読み込みが終わるまで待ちます。待つ間にブラウザが描画すると、ダークの訪問者にもライトの画面が見えます。',
              en: 'The browser runs a `<script>` as soon as the parser reaches it, unless a stylesheet comes before it. Then the script waits for that stylesheet to load. If the browser paints while it waits, a dark visitor sees a light page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`ColorSchemeScript`を`<head>`に置くのは、どのスタイルシートよりも前で実行するためです。Reactは、持ち上げたスタイルシートを`<head>`の中でレイアウトの子より前に書きます。`@k8ordo/framework`は、自分で置くこのスクリプトを`<head>`のインラインスクリプトとスタイルシートのどれよりも前に書きます。上は、そうして送られる`<head>`です。',
              en: '`ColorSchemeScript` goes in `<head>` so that it runs ahead of every stylesheet. React writes the stylesheets it hoists into `<head>` before the layout’s own children, and `@k8ordo/framework`, which places this script itself, writes it ahead of them and of the head’s other inline scripts. Above is the `<head>` that is then sent.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションのとき、Reactはこの`<script>`要素をそのまま引き継ぎ、もう一度は実行しません。',
              en: 'On hydration React adopts the `<script>` element in place and does not run it again.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="hydration"
        title={text({
          ja: 'ハイドレーションの描画',
          en: 'The hydration render',
        })}
      >
        <CodeBlock
          code={READS_STORE}
          lang="tsx"
          marks={{ 9: 'highlight' }}
          title="provider.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'サーバーではlocalStorageも`matchMedia`も使えません。そのためプロバイダは、何も保存されておらずOSはライトだとして描画します。ブラウザでの最初の描画、つまりハイドレーションの描画も、サーバーと同じ値を読みます。',
              en: 'A server has neither localStorage nor `matchMedia`. The provider renders as if nothing were stored and the OS were light. The first render in the browser, the hydration render, reads the same values as the server.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'この値をそのまま`<html>`に書くと、スクリプトが付けたクラスを外してしまいます。そこで`useReadsStore`はハイドレーションの描画で`false`を返し、その描画ではeffectがクラスを書きません。そのすぐあとの描画からは`true`を返します。ストアとOSの設定もその描画から読むので、クラスを書く描画はスクリプトと同じ配色になります。',
              en: 'Writing those values onto `<html>` would remove the class the script added. So `useReadsStore` returns `false` in the hydration render, and the effect writes no class there. It returns `true` from the render straight after. The store and the OS setting are also read from that render on, so the render that writes the class gets the same scheme as the script.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Reactのハイドレーションも`<html>`の属性を書き戻しません。`scheme`から描画したマークアップでサーバーの値を表示しない方法は、',
              en: 'React’s hydration does not write `<html>`’s attributes back either. For markup rendered from `scheme`, the ',
            })}
          </Rich>
          <PageLink path="/:locale/color-scheme/switcher" />
          <Rich>
            {text({
              ja: 'のページにあります。',
              en: ' page shows how to keep the server’s value off screen.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="after"
        title={text({ ja: 'ハイドレーション後の更新', en: 'After hydration' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションのあと、クラスを書くのはプロバイダだけです。保存した値かOSの設定が変わるたびに、規則で決め直します。`scheme`が変わると、effectが`<html>`の`dark`を付け外しします。',
              en: 'After hydration, only the provider writes the class. Whenever the stored value or the OS setting changes, it applies the rule again. When `scheme` changes, the effect adds or removes `dark` on `<html>`.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '訪問者が選んだとき：`useColorScheme()`の`update`がストアを更新し、新しい値は次の描画に反映されます。localStorageへの書き込みは、同じタスクの終わりにまとめて行われます。',
              en: 'The visitor chooses: the `update` of `useColorScheme()` updates the store, and the new value shows in the next render. The write to localStorage is batched to the end of the same task.',
            }),
            text({
              ja: "OSの設定が変わったとき：プロバイダは`matchMedia('(prefers-color-scheme: dark)')`の`change`を購読しています。",
              en: "The OS setting changes: the provider subscribes to `change` on `matchMedia('(prefers-color-scheme: dark)')`.",
            }),
            text({
              ja: '別のタブで変わったとき：`@k8ordo/state`のローカル状態は、このキーと、`localStorage.clear()`で発火する`storage`イベントを購読しています。',
              en: 'Another tab changes it: `@k8ordo/state`’s local state subscribes to `storage` events for this key, and to the one `localStorage.clear()` sends.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <Playground
        description={text({
          ja: 'このページがいま読んでいる入力と、プロバイダが出した結果です。',
          en: 'What this page reads right now, and what the provider decided from it.',
        })}
        id="inspector"
        steps={[
          text({
            ja: 'ヘッダーにある配色の切り替えボタンを押すと、`localStorage.getItem`の行が変わり、結果の3行も変わります。',
            en: 'Press the scheme switch in the header. The `localStorage.getItem` row changes, and so do all three result rows.',
          }),
          text({
            ja: "「システムに戻す」を押すと、`localStorage.getItem`の行は`'{}'`になり、`preference`は`undefined`になります。保存した値は消えず、`{}`が残ります。",
            en: "Press “Back to system”. The `localStorage.getItem` row becomes `'{}'`, and `preference` becomes `undefined`. The stored value is not removed; `{}` stays.",
          }),
          text({
            ja: "その状態でOSの外観の設定を切り替えると、`matchMedia`の行と、結果の`scheme`とクラスの行が変わります。このサイトの`defineColorScheme`には`defaultPreference`を渡していないので、既定値は`'system'`です。",
            en: "Now switch your OS’s appearance setting. The `matchMedia` row changes, and so do the `scheme` and class rows. This site’s `defineColorScheme` is given no `defaultPreference`, so the default is `'system'`.",
          }),
          text({
            ja: 'このサイトを別のタブで開いて配色を切り替えると、こちらのタブの行もその場で変わります。',
            en: 'Open this site in another tab and switch the scheme there. The rows in this tab change in place.',
          }),
        ]}
        title={text({ ja: '入力と結果のデモ', en: 'Inputs and result demo' })}
      >
        <SchemeInspector />
      </Playground>

      <DocSection
        id="guarantees"
        title={text({ ja: '保証すること', en: 'Guarantees' })}
      >
        <ul>
          {[
            text({
              ja: 'インラインスクリプトがスタイルシートより前で実行できれば、ページは`<html>`の`dark`クラスが決まった配色どおりになってから描画されます。',
              en: 'When the inline script may run, ahead of the stylesheets, the page is painted after the `dark` class on `<html>` matches the decided scheme.',
            }),
            text({
              ja: "スクリプトとプロバイダは、同じ保存した値から同じ規則で配色を決めます。`'light'`でも`'dark'`でもない値は、どちらも「選んでいない」として読みます。",
              en: "The script and the provider decide from the same stored value by the same rule. A value that is neither `'light'` nor `'dark'` reads as nothing chosen in both.",
            }),
            text({
              ja: 'ハイドレーションの描画は`<html>`に書き込みません。スクリプトが付けたクラスは、ハイドレーションで外れません。',
              en: 'The hydration render writes nothing to `<html>`. Hydration never removes the class the script added.',
            }),
            text({
              ja: '定義に`themeColor`があると、スクリプトは`theme-color`の`meta`をクラスと同時に書きます。その色は、ハイドレーションのあとも画面の配色と同じです。',
              en: 'With `themeColor` in the definition, the script writes the `theme-color` `<meta>` along with the class. Their color matches the scheme on screen after hydration too.',
            }),
            text({
              ja: "何も選んでいない訪問者には既定値が適用されます。既定値が`'system'`なら、ページを開いたままでもOSの設定の変更に従います。",
              en: "A visitor who chose nothing gets the default. With a `'system'` default, the scheme follows changes to the OS setting while the page stays open.",
            }),
            text({
              ja: 'localStorageに書き込むのは、`useColorScheme()`の`update`を呼んだときだけです。既定値も、初めて訪れたときのOSの設定も保存しません。',
              en: 'localStorage is written only when the `update` of `useColorScheme()` is called. Neither the default nor the OS setting on the first visit is stored.',
            }),
            text({
              ja: '別のタブで選んだ配色や、別のタブで消したlocalStorageは、このタブにも反映されます。',
              en: 'A choice made in another tab, or localStorage cleared there, is reflected in this tab.',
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
              ja: 'サーバーは訪問者の配色を推測しません。Cookieもヘッダーも読まず、既定値から描画します。',
              en: 'The server does not guess the visitor’s scheme. It reads no cookie and no header, and renders from the default.',
            }),
            text({
              ja: '`scheme`から描画したマークアップは、ハイドレーションが終わるまでサーバーで描画したときの値のままです。',
              en: 'Markup rendered from `scheme` keeps the server’s value until hydration ends.',
            }),
            text({
              ja: 'CSPがインラインスクリプトを止めると、ハイドレーションまで`<html>`に`dark`クラスは付きません。`theme-color`の`meta`は書かれないままです。`@k8ordo/framework`の外では、nonceかハッシュをアプリがポリシーに書きます。',
              en: 'If a CSP blocks the inline script, `<html>` gets no `dark` class until hydration, and no `theme-color` `<meta>` is ever written. Outside `@k8ordo/framework`, the application puts the nonce or the hash in its policy.',
            }),
            text({
              ja: 'スクリプトをスタイルシートより前に置くのは、HTMLを書く側です。`@k8ordo/framework`はそうしますが、ほかの仕組みでは送られるHTMLで確かめます。',
              en: 'Putting the script ahead of the stylesheets is up to whatever writes the HTML. `@k8ordo/framework` does; elsewhere, check the HTML as sent.',
            }),
            text({
              ja: '`ColorSchemeScript`とプロバイダに同じ定義を渡したかは確かめません。既定値の違う定義を別々に渡すと、何も選んでいない訪問者の配色がハイドレーションのあとで切り替わります。',
              en: 'Nothing checks that `ColorSchemeScript` and the provider are given the same definition. Hand them two definitions with different defaults, and a visitor who chose nothing sees the scheme change after hydration.',
            }),
            text({
              ja: 'プロバイダが2つあると、それぞれがクラスを書きます。渡した定義の`defaultPreference`が違えば、配色が食い違います。',
              en: 'With two providers, each writes the class. If their definitions’ `defaultPreference` values differ, they disagree.',
            }),
            text({
              ja: '同じタブで`localStorage.setItem`を直接呼んだ値は、再読み込みまで反映されません。`storage`イベントは書き込んだタブでは発火しません。',
              en: 'A direct `localStorage.setItem` in the same tab is not reflected until a reload. The `storage` event does not fire in the tab that wrote.',
            }),
            text({
              ja: '書くのは`<html>`の`dark`クラスと、定義に`themeColor`があるときの`theme-color`の`meta`だけです。ページの色とCSSの`color-scheme`プロパティは設定せず、`prefers-contrast`と`forced-colors`も保存しません。',
              en: 'All it writes is the `dark` class on `<html>`, and the `theme-color` `<meta>` when the definition has `themeColor`. It sets neither the page’s colors nor the CSS `color-scheme` property, and stores neither `prefers-contrast` nor `forced-colors`.',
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
