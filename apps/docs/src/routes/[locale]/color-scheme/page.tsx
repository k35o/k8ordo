import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';
import { Playground } from '../../../components/playground';
import { SchemeDemo } from '../../../demos/color-scheme/scheme-demo';

import styles from '../../../styles/pages/color-scheme.module.css';

const HERO_DEFINE = `export const colorScheme = defineColorScheme();`;

const HERO_LAYOUT = `<html lang="ja" suppressHydrationWarning>
  <head>
    <ColorSchemeScript scheme={colorScheme} />
  </head>
  <body>
    <ColorSchemeProvider scheme={colorScheme}>
      {children}
    </ColorSchemeProvider>
  </body>
</html>`;

const HERO_TOGGLE = `const [{ scheme }, update] = useColorScheme();

update({ preference: scheme === 'dark' ? 'light' : 'dark' });`;

const CLAIM_CSP_NONCE = `<head>
  <ColorSchemeScript nonce={nonce} scheme={colorScheme} />
</head>`;

const CLAIM_CSP_HASH = `const scriptSrc = [
  "'self'",
  await colorSchemeScriptHash(colorScheme),
];`;

const CLAIM_STORAGE = `localStorage.getItem('k8ordo-state:color-scheme');
// '{"preference":"dark"}'

const [{ preference }] = useColorScheme();
// 'dark'`;

export default function ColorSchemePage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock
              code={HERO_DEFINE}
              lang="ts"
              title="src/color-scheme.ts"
            />
            <CodeBlock code={HERO_LAYOUT} lang="tsx" title="layout.tsx" />
            <CodeBlock code={HERO_TOGGLE} lang="tsx" title="theme-toggle.tsx" />
          </>
        }
        directory="color-scheme"
        install="@k8ordo/color-scheme @k8ordo/state @k8ordo/field"
        name="@k8ordo/color-scheme"
        tagline={text({
          ja: 'クラスベースのReactのダークモード切り替え',
          en: 'Class-based dark mode switching for React',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`<ColorSchemeScript>`は、`<head>`に置くインラインスクリプトです。保存した選択を読み、最初の描画の前に`<html>`へ`dark`クラスを付けます。',
            en: '`<ColorSchemeScript>` is an inline script you put in `<head>`. It reads the saved preference and puts the `dark` class on `<html>` before the first paint.',
          }),
          text({
            ja: '何も選んでいない訪問者には、OSの設定に合わせた配色が出ます。',
            en: 'A visitor who has not chosen gets the scheme that matches the OS setting.',
          }),
        ]}
        title={text({
          ja: '最初の表示から正しい配色',
          en: 'The right colors from the first paint',
        })}
      >
        <Playground
          description={text({
            ja: 'ヘッダーの切り替えボタンと同じく、`useColorScheme()`を使っています。',
            en: 'Like the switch in the header, it uses `useColorScheme()`.',
          })}
          id="demo"
          steps={[
            text({
              ja: '「ダーク」を押してからページを再読み込みすると、最初から暗いまま表示されます。',
              en: 'Press “Dark”, then reload the page. It comes back dark from the start.',
            }),
            text({
              ja: '「システム」を押してからOSの外観の設定を切り替えると、ページの配色も変わります。',
              en: 'Press “System”, then change the appearance setting of your OS. The page follows it.',
            }),
            text({
              ja: 'このページを別のタブで開いて選び直すと、こちらのタブの配色も変わります。',
              en: 'Open this page in another tab and choose again there. This tab changes too.',
            }),
          ]}
          title={text({ ja: '配色の切り替えのデモ', en: 'Scheme switch demo' })}
        >
          <SchemeDemo />
        </Playground>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: "インラインスクリプトは、`ColorSchemeScript`に渡す`nonce`か、スクリプトのハッシュでCSPに許可させます。`'unsafe-inline'`は要りません。",
            en: "A CSP can allow the inline script by the `nonce` you pass to `ColorSchemeScript` or by the script’s hash. No `'unsafe-inline'` is needed.",
          }),
          text({
            ja: '`colorSchemeScriptHash()`は、スクリプトに渡すのと同じ定義から、インストールしたバージョンのスクリプトのハッシュを計算します。ポリシーを書く場所で毎回呼べば、更新しても古い値が残りません。',
            en: '`colorSchemeScriptHash()` computes the hash of the installed version’s script from the same definition the script is given. Call it where the policy is written, and an update never leaves a stale value behind.',
          }),
        ]}
        title={text({
          ja: 'CSPで許可できるスクリプト',
          en: 'A script a CSP can allow',
        })}
      >
        <div className={styles.codes}>
          <CodeBlock
            code={CLAIM_CSP_NONCE}
            lang="tsx"
            title="src/routes/layout.tsx"
          />
          <CodeBlock code={CLAIM_CSP_HASH} lang="ts" title="csp.ts" />
        </div>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '訪問者の選択は`@k8ordo/state`の`defineLocalState`でlocalStorageに保存します。訪問者が選ぶまでは何も保存しません。',
            en: 'The choice is stored in localStorage through `@k8ordo/state`’s `defineLocalState`. Nothing is stored until the visitor chooses.',
          }),
          text({
            ja: 'あとから`defineColorScheme`の`defaultPreference`を変えると、まだ選んでいない訪問者全員の表示が変わります。複数のタブを開いていても、選択は1つにそろいます。',
            en: 'Change the `defaultPreference` of `defineColorScheme` later, and every visitor who has not chosen follows it. A choice made in one tab applies to every open tab.',
          }),
        ]}
        title={text({ ja: '選んだ配色の保存', en: 'Saving the chosen scheme' })}
      >
        <CodeBlock code={CLAIM_STORAGE} lang="tsx" title="preference.tsx" />
      </LandingClaim>
    </div>
  );
}
