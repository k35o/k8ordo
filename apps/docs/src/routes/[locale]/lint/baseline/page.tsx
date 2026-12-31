import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { InstallCommand } from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const REPORTED = `const platform = navigator.userAgentData.platform;

export function Swatch() {
  return <input type="color" />;
}

export async function pause() {
  if ('scheduler' in window) await scheduler.yield();
}`;

const DISABLED = `export async function leaveFullscreen() {
  /* oxlint-disable-next-line k8ordo/no-limited-availability --
     No Fullscreen API on iPhone: the button is not shown. */
  await document.exitFullscreen();
}`;

const EXCLUDE = `minimumReleaseAgeExclude:
  - web-features`;

export default function LintBaselinePage() {
  return (
    <LearnPage
      introduction={text({
        ja: '主要なブラウザのどれかがまだ出していない機能を、`baseline`プリセットで見つけます。',
        en: 'Find, with the `baseline` preset, the features some core browser has not shipped yet.',
      })}
      path="/:locale/lint/baseline"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'データを入れる', en: 'Install the data' })}
      >
        <InstallCommand dev packages="web-features" />
        <p>
          <Rich>
            {text({
              ja: 'ルールは、Baselineの判定を`web-features`のデータから読みます。`web-features`は`@k8ordo/lint`に含まれていないので、アプリに入れます。',
              en: 'The rule reads Baseline from the data of `web-features`, which `@k8ordo/lint` does not include, so the application installs it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="reported"
        title={text({ ja: 'エラーになる書き方', en: 'What it reports' })}
      >
        <CodeCard
          code={REPORTED}
          lang="tsx"
          marks={[1, 4, 8]}
          title="src/components/swatch.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'k8ordoのパッケージは、Baselineのnewly availableの機能だけで書かれています。主要な4つのブラウザがすべて出した機能です。`@k8ordo/framework`も、そのブラウザ向けにビルドします。',
              en: 'The k8ordo packages are written with Baseline newly available features only, the ones all four core browsers ship, and `@k8ordo/framework` builds for those browsers.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ルールは、グローバルとそのメンバー、JSXで書いたHTMLとSVGの要素と属性、`using`を確かめます。`navigator.userAgentData`はChromium系にしか無く、`<input type="color">`はAndroidのFirefoxに無いので、エラーになります。',
              en: 'The rule checks globals and their members, the HTML and SVG elements and attributes written in JSX, and `using`. `navigator.userAgentData` is in Chromium alone and `<input type="color">` is missing from Firefox for Android, so both are reported.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'あるかを確かめてから使う書き方も、エラーになります。k8ordoは、無いブラウザのための代わりの処理を持たないためです。',
              en: 'A use behind a check that the feature exists is reported too, since k8ordo carries no fallback for the browsers without it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="fix" title={text({ ja: '直し方', en: 'The fix' })}>
        <p>
          <Rich>
            {text({
              ja: 'すべてのブラウザが出している機能で書き直します。一部のブラウザに無いと承知で使うときは、その行でルールを無効にして、無いブラウザでどうなるかを理由に書きます。',
              en: 'Rewrite it with what every core browser ships. Where a page uses a feature some of them lack on purpose, disable the rule on that line, and give as the reason what those browsers do without it.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={DISABLED}
          lang="ts"
          marks={[2, 3]}
          title="src/lib/fullscreen.ts"
        />
      </LearnSection>
      <LearnSection
        id="update"
        title={text({
          ja: 'ブラウザが出したのにエラーになるとき',
          en: 'When every browser ships it already',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '主要なブラウザがすべて出した機能でも、`web-features`のデータが追いつくまではエラーになります。`web-features`は毎週新しいデータを出すので、新しくします。',
              en: 'A feature every core browser ships is still reported until the data of `web-features` counts it. `web-features` publishes new data each week, so update it.',
            })}
          </Rich>
        </p>
        <CodeCard code={EXCLUDE} lang="yaml" title="pnpm-workspace.yaml" />
        <p>
          <Rich>
            {text({
              ja: 'pnpmの`minimumReleaseAge`で新しい版を待たせているときは、`web-features`を外すと公開された日に使えます。データだけのパッケージで、入れても何も実行されません。',
              en: 'When pnpm’s `minimumReleaseAge` holds new versions back, exclude `web-features` to use its data the day it is published. It is data alone and runs nothing when installed.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="unseen"
        title={text({ ja: '確かめられないもの', en: 'What it cannot see' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`element.moveBefore()`のようなインスタンスのメンバー、文字列で書いたHTML、`.html`ファイル、CSSは確かめられません。JSのプラグインには型が渡らず、oxlintはHTMLファイルとCSSを読まないためです。CSSは`@k8ordo/css-modules`が確かめます。',
              en: 'A member of an instance such as `element.moveBefore()`, HTML written as a string, `.html` files and CSS go unchecked: a JS plugin gets no types, and oxlint reads neither HTML files nor CSS. `@k8ordo/css-modules` checks the CSS.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`server-only`をimportしたモジュールは、ブラウザに届かないので確かめません。',
              en: 'A module that imports `server-only` never reaches the browser, so it is left out.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
