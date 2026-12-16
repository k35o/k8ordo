import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const ORDER = `<head>
  <ColorSchemeScript scheme={colorScheme} />
  <link href="/styles.css" rel="stylesheet" />
</head>`;

const HTML = `<html lang="ja" suppressHydrationWarning>`;

const NONCE = `<ColorSchemeScript nonce={nonce} scheme={colorScheme} />`;

const HASH = `import { colorSchemeScriptHash } from '@k8ordo/color-scheme';

import { colorScheme } from '../color-scheme';

const hash = await colorSchemeScriptHash(colorScheme);
export const policy = \`script-src 'self' \${hash}\`;`;

export default function ColorSchemeFirstPaintPage() {
  const whereTheScriptGoes = text({
    ja: 'スクリプトの位置',
    en: 'Where the script goes',
  });
  const hydration = text({
    ja: 'ハイドレーション',
    en: 'Hydration',
  });
  const contentSecurityPolicy = text({
    ja: 'CSP',
    en: 'Content Security Policy',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'ダークを選んだユーザーに一瞬でもライトの画面を見せないように、スクリプトの置き方を確かめます。',
        en: 'Place the script so that a visitor who chose dark never sees the light page, even for a moment.',
      })}
      path="/:locale/color-scheme/first-paint"
    >
      <LearnSection id="order" title={whereTheScriptGoes}>
        <CodeCard code={ORDER} lang="tsx" marks={[2]} />
        <p>
          <Rich>
            {text({
              ja: '`ColorSchemeScript`は、ページが表示される前に、ユーザーが選んだ配色を`<html>`の`data-color-scheme`に書きます。スタイルシートより後ろにあると、読み込みを待つ間にOSの設定の配色で表示されることがあります。',
              en: '`ColorSchemeScript` writes the visitor’s choice on `<html>` as `data-color-scheme` before the page paints. After a stylesheet, it waits for the stylesheet, and the page may paint in the OS’s scheme meanwhile.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、スクリプトを`<head>`の先頭に置きます。前にあるのは、`<meta charset>`とstaticモードのCSPの`<meta>`だけです。',
              en: ' places the script first in `<head>`. Only `<meta charset>`, and the policy `<meta>` in static mode, come before it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`を使わないときは、出力したHTMLで、スクリプトがスタイルシートより前にあるかを確かめます。Reactは、`precedence`を付けたスタイルシートを`<head>`へ移し、`<head>`に書いた要素より前に出力するためです。',
              en: 'Without `@k8ordo/framework`, check in the HTML that the script comes before every stylesheet. React writes the stylesheets it hoists ahead of the elements written in `<head>`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="hydration" title={hydration}>
        <CodeCard code={HTML} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: "サーバーは`localStorage`を読めないので、`defaultPreference`の配色でレンダーします。`'system'`のときはライトです。",
              en: "The server cannot read `localStorage`, so it renders `defaultPreference`: light for `'system'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スクリプトはサーバーがレンダーしなかった属性を足すので、`<html>`に`suppressHydrationWarning`を付けます。`@k8ordo/framework`は、一番外側のレイアウトが返す`<html>`に付け足します。',
              en: 'The script adds an attribute the server did not render, so put `suppressHydrationWarning` on `<html>`. `@k8ordo/framework` adds it to the `<html>` the root layout returns.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションのレンダーでは、プロバイダは`<html>`を書き換えません。そのため、スクリプトが書いた`data-color-scheme`は一瞬も変わりません。保存した配色で再レンダーするのは、ハイドレーションの直後です。',
              en: 'During the hydration render, the provider leaves `<html>` alone, so the `data-color-scheme` the script wrote never changes, even for a moment. The page renders again from the stored choice right after hydration.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: '一番外側のレイアウトは、サーバーでレンダーするか、ビルド時にレンダーしておきます。Reactは、ブラウザで作ったインラインのスクリプトを実行しません。ブラウザだけでレンダーするアプリでは、プロバイダのeffectが動くまでOSの設定の配色で表示されます。',
                en: 'Render the root layout on the server, or prerender it. React does not run an inline script it creates in the browser, so an app rendered only in the browser shows the OS’s scheme until the provider’s effect runs.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection id="csp" title={contentSecurityPolicy}>
        <CodeCard code={NONCE} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'CSPがスクリプトを止めると、配色を選んだユーザーにも、プロバイダのeffectが動くまでOSの設定の配色で表示されます。theme-colorの`<meta>`も書かれません。',
              en: 'When a Content Security Policy blocks the script, a visitor who chose a scheme sees the OS’s until the provider’s effect runs, and no theme-color `<meta>` is written.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`は、serverモードではレスポンスのnonceをスクリプトに付けます。staticモードでは、スクリプトのハッシュをCSPの`<meta>`に書きます。',
              en: '`@k8ordo/framework` signs the script with the response’s nonce in server mode. In static mode, it names the script’s hash in the policy `<meta>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`を使わないときは、`ColorSchemeScript`の`nonce`にCSPのnonceを渡します。',
              en: 'Without `@k8ordo/framework`, pass the policy’s nonce to `ColorSchemeScript`’s `nonce`.',
            })}
          </Rich>
        </p>
        <CodeCard code={HASH} lang="ts" marks={[5]} title="src/lib/policy.ts" />
        <p>
          <Rich>
            {text({
              ja: "nonceを使わないときは、`colorSchemeScriptHash`が返すハッシュを`script-src`に入れます。`'unsafe-inline'`は要りません。",
              en: "Without a nonce, put the hash `colorSchemeScriptHash` returns in `script-src`. `'unsafe-inline'` is never needed.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハッシュは、`defaultPreference`や`themeColor`を変えると変わります。このパッケージの更新でも変わることがあるので、ポリシーを作るたびに`colorSchemeScriptHash`を呼びます。値はコードに書き写しません。',
              en: 'The hash changes with `defaultPreference` and `themeColor`, and an update of this package may change it too. Call it every time the policy is written, and never copy the value down.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
