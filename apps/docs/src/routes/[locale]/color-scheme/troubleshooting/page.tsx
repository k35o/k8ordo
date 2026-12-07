import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';
import type { SitePath } from '../../../../links';

type Symptom = {
  id: string;
  title: string;
  cause: string;
  fix: string;
  see?: SitePath;
};

export default function ColorSchemeTroubleshootingPage() {
  const symptoms: readonly Symptom[] = [
    {
      id: 'flash',
      title: text({
        ja: '再読み込みで一瞬出るライト',
        en: 'Light theme flashing on reload',
      }),
      cause: text({
        ja: 'インラインスクリプトが、最初の描画の前に走っていません。多いのは、CSPがスクリプトを止めている場合と、スクリプトがスタイルシートの後ろにあってその読み込みを待つ場合です。',
        en: 'The inline script did not run before the first paint. Usually a CSP blocked it, or the script comes after a stylesheet and waits for it to load.',
      }),
      fix: text({
        ja: 'コンソールにCSPの違反が出ていれば、次の「CSPで止まるスクリプト」を見てください。出ていなければ、`ColorSchemeScript`をルートレイアウトの`<head>`に置きます。`@k8ordo/framework`を使っていないときは、送られるHTMLでスクリプトがどのスタイルシートよりも前にあるかを確かめます。',
        en: 'If the console reports a CSP violation, see “Inline script blocked by CSP” below. Otherwise put `ColorSchemeScript` in the root layout’s `<head>`. Without `@k8ordo/framework`, check that the HTML as sent has the script ahead of every stylesheet.',
      }),
    },
    {
      id: 'csp',
      title: text({
        ja: 'CSPで止まるスクリプト',
        en: 'Inline script blocked by CSP',
      }),
      cause: text({
        ja: 'スクリプトを制限するポリシーが、インラインスクリプトを許可していません。ハッシュで許可している場合は、`ColorSchemeScript`と違う定義で計算したハッシュか、古いバージョンのハッシュを書き写していることがあります。',
        en: 'A policy that restricts scripts does not allow the inline one. When it is allowed by hash, the hash may have been computed for a different definition than `ColorSchemeScript`’s, or copied from an older version.',
      }),
      fix: text({
        ja: "`@k8ordo/framework`では、フレームワークが自分の書くポリシーで許可するので、`framework()`の`csp`で`script-src`を書き換えていないか確かめます。その外でnonceで許可するなら、`ColorSchemeScript`の`nonce`にリクエストごとのnonceを渡します。ハッシュで許可するなら、`ColorSchemeScript`と同じ定義を`colorSchemeScriptHash()`に渡し、ポリシーを組み立てるたびに計算します。`'unsafe-inline'`は使いません。ほかのインラインスクリプトまで許可してしまいます。",
        en: "Under `@k8ordo/framework` the framework allows it in the policy it writes, so check what `framework()`’s `csp` adds to `script-src`. Outside it, to allow it by nonce, pass the request’s nonce to `ColorSchemeScript`’s `nonce`. To allow it by hash, pass the definition `ColorSchemeScript` is given to `colorSchemeScriptHash()` and compute the hash each time you build the policy, instead of copying it. Do not use `'unsafe-inline'`: it allows every other inline script too.",
      }),
      see: '/:locale/color-scheme/csp',
    },
    {
      id: 'hydration',
      title: text({
        ja: "`A tree hydrated but some attributes of the server rendered HTML didn't match`",
        en: "`A tree hydrated but some attributes of the server rendered HTML didn't match`",
      }),
      cause: text({
        ja: 'インラインスクリプトが付けた`class="dark"`は、サーバーのHTMLにはありません。開発ビルドのReactは`<html>`の属性をpropsと比べ、この`class`の食い違いを警告します。',
        en: 'The `class="dark"` the inline script added is not in the server’s HTML. React’s development build compares `<html>`’s attributes with its props and warns about the `class`.',
      }),
      fix: text({
        ja: '`<html>`に`suppressHydrationWarning`を付けます。止まるのは`<html>`自身の属性の警告だけです。ページの中の食い違いは、これまでどおり報告されます。ハイドレーションは属性を書き戻さないので、クラスは残ります。',
        en: 'Give `<html>` `suppressHydrationWarning`. It silences the warning for `<html>`’s own attributes only; mismatches inside the page are still reported. Hydration does not write attributes back, so the class stays.',
      }),
    },
    {
      id: 'native',
      title: text({
        ja: '配色に従わないフォーム部品',
        en: 'Form controls in the other scheme',
      }),
      cause: text({
        ja: 'ブラウザが自分で描く部品の配色は、CSSの`color-scheme`プロパティで決まります。このパッケージはこのプロパティを設定しません。`@k8ordo/ui`を使っていない場合は、自分で宣言します。`color-scheme: light dark`と書いている場合は、ブラウザがOSの設定で選ぶので、訪問者の選択とずれます。',
        en: 'What the browser draws itself follows the CSS `color-scheme` property. This package does not set it, so without `@k8ordo/ui` you declare it yourself. Declared as `color-scheme: light dark`, the browser picks by the OS setting, which can differ from the visitor’s choice.',
      }),
      fix: text({
        ja: '`:root`に`color-scheme: light`を、`.dark`に`color-scheme: dark`を宣言します。',
        en: 'Declare `color-scheme: light` on `:root` and `color-scheme: dark` on `.dark`.',
      }),
      see: '/:locale/color-scheme/styling',
    },
    {
      id: 'tailwind',
      title: text({
        ja: 'クラスを読まないTailwind CSSの`dark:`',
        en: 'Tailwind CSS’s `dark:` ignoring the class',
      }),
      cause: text({
        ja: 'Tailwind CSS 4の`dark:`は、既定では`prefers-color-scheme`を読みます。OSの設定には従いますが、訪問者が選んだ配色には従いません。',
        en: 'Tailwind CSS 4’s `dark:` reads `prefers-color-scheme` by default. It follows the OS setting, not the visitor’s choice.',
      }),
      fix: text({
        ja: 'スタイルシートで`@custom-variant dark (&:where(.dark, .dark *));`を宣言します。`dark:`がクラスを読むようになります。`@k8ordo/ui`の`tailwind.css`を読み込んでいれば、すでに宣言されています。',
        en: 'Declare `@custom-variant dark (&:where(.dark, .dark *));` in the stylesheet, and `dark:` reads the class. `@k8ordo/ui`’s `tailwind.css` already declares it.',
      }),
      see: '/:locale/color-scheme/styling',
    },
    {
      id: 'icon',
      title: text({
        ja: '読み込み直後に反転するアイコン',
        en: 'An icon in the other scheme just after loading',
      }),
      cause: text({
        ja: 'サーバーは保存した選択を読めないので、既定値で描きます。`scheme`で出し分けたマークアップは、ハイドレーションが終わるまで既定値の配色のままです。',
        en: 'The server cannot read the stored choice, so it renders the default. Markup that branches on `scheme` stays in the default scheme until hydration finishes.',
      }),
      fix: text({
        ja: '両方を描いて`dark:`で片方を隠すか、`use(browser())`を`<Suspense>`の中で呼んでブラウザでだけ描きます。',
        en: 'Render both and hide one with `dark:`, or call `use(browser())` inside a `<Suspense>` so it renders in the browser only.',
      }),
      see: '/:locale/color-scheme/switcher',
    },
    {
      id: 'outside',
      title: text({
        ja: '`useColorScheme: no <ColorSchemeProvider> above it`',
        en: '`useColorScheme: no <ColorSchemeProvider> above it`',
      }),
      cause: text({
        ja: '`useColorScheme()`を呼んだコンポーネントの上に、プロバイダがありません。よくあるのは、プロバイダが入れ子のレイアウトにある場合と、テストで`wrapper`を渡していない場合です。',
        en: 'There is no provider above the component that called `useColorScheme()`. Commonly the provider sits in a nested layout, or a test renders without a `wrapper`.',
      }),
      fix: text({
        ja: 'プロバイダをルートレイアウトの`<body>`の中に置き、ページ全体を包みます。テストでは、定義を渡したプロバイダを`renderHook`の`wrapper`にします。',
        en: 'Put the provider in the root layout, inside `<body>`, around the whole page. In a test, pass a provider given the definition to `renderHook` as the `wrapper`.',
      }),
    },
    {
      id: 'system',
      title: text({
        ja: 'OSの設定に従わない配色',
        en: 'A scheme that ignores the OS setting',
      }),
      cause: text({
        ja: "OSの設定に従うのは、訪問者が何も選んでいない間だけです。一度ライトかダークを選ぶと、その選択が優先されます。定義の`defaultPreference`が`'system'`でない場合も、OSの設定は使われません。",
        en: "The OS setting applies only while the visitor has chosen nothing. Once they pick light or dark, that choice wins. With a definition whose `defaultPreference` is not `'system'`, the OS setting is not used either.",
      }),
      fix: text({
        ja: '`update({ preference: undefined })`で保存した選択を消すと、既定値に戻ります。訪問者が自分で戻せるように、切り替えには「システム」を含む3択を用意します。',
        en: '`update({ preference: undefined })` clears the stored choice, and the default applies again. Give the switch a third option, “System”, so visitors can go back themselves.',
      }),
    },
    {
      id: 'storage',
      title: text({
        ja: '`localStorage`の書き換えを無視する配色',
        en: 'A scheme unchanged by a `localStorage` write',
      }),
      cause: text({
        ja: 'タブの間では、`storage`イベントで選択を伝えます。このイベントは、書き込んだタブ自身では発火しません。同じタブで`localStorage.setItem`を直接呼んでも、プロバイダは再読み込みまで新しい値を読みません。',
        en: 'Tabs pass the choice along through the `storage` event, which never fires in the tab that wrote. A direct `localStorage.setItem` in the same tab goes unnoticed by the provider until a reload.',
      }),
      fix: text({
        ja: '選択は`useColorScheme()`の`update`で変えます。同じオリジンのページを開いているほかのタブにも伝わります。',
        en: 'Change the choice through the `update` of `useColorScheme()`. Other tabs on the same origin follow.',
      }),
      see: '/:locale/color-scheme/storage',
    },
    {
      id: 'script',
      title: text({
        ja: '`Encountered a script tag while rendering React component`',
        en: '`Encountered a script tag while rendering React component`',
      }),
      cause: text({
        ja: 'テストのようにブラウザだけで描くと、Reactは`ColorSchemeScript`が描くインラインの`<script>`を実行しません。開発ビルドのReactは、そのことをコンソールにエラーとして出します。',
        en: 'Rendered in the browser only, as in a test, React does not execute the inline `<script>` that `ColorSchemeScript` renders. Its development build logs that as an error.',
      }),
      fix: text({
        ja: 'テストでは`ColorSchemeScript`を描かず、プロバイダだけを`wrapper`に渡します。テストで見る`<html>`のクラスは、プロバイダのeffectが付けています。',
        en: 'In a test, leave `ColorSchemeScript` out and pass only the provider as the `wrapper`. The class a test sees on `<html>` is written by the provider’s effect.',
      }),
      see: '/:locale/color-scheme/testing',
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
        en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
      })}
      path="/:locale/color-scheme/troubleshooting"
    >
      {symptoms.map((symptom) => (
        <DocSection id={symptom.id} key={symptom.id} title={symptom.title}>
          <Heading level="h3">{text({ ja: '原因', en: 'Cause' })}</Heading>
          <p>
            <Rich>{symptom.cause}</Rich>
          </p>
          <Heading level="h3">{text({ ja: '直し方', en: 'Fix' })}</Heading>
          <p>
            <Rich>{symptom.fix}</Rich>
            {symptom.see !== undefined && (
              <>
                <Rich>{text({ ja: '詳しくは', en: ' See ' })}</Rich>
                <PageLink path={symptom.see} />
                <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
              </>
            )}
          </p>
        </DocSection>
      ))}
    </DocPage>
  );
}
