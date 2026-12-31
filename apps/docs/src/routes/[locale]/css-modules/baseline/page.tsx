import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const FIELD = `.field {
  field-sizing: content;
  forced-color-adjust: none;
}`;

const FIELD_REPORT = `src/field.module.css:3:3 error baseline: the property forced-color-adjust
has limited availability, not in Safari, Safari on iOS (web-features:
forced-colors)`;

const DISABLED = `.swatch {
  /* css-modules-disable-next-line baseline --
     Safari has no forced colors mode */
  forced-color-adjust: none;
}`;

export default function CssModulesBaselinePage() {
  return (
    <LearnPage
      introduction={text({
        ja: '主要なブラウザのどれかがまだ出していないCSSを見つけます。',
        en: 'Find the CSS some core browser has not shipped yet.',
      })}
      path="/:locale/css-modules/baseline"
    >
      <LearnSection
        id="reported"
        title={text({ ja: 'エラーになる書き方', en: 'What it reports' })}
      >
        <CodeCard
          code={FIELD}
          lang="css"
          marks={[3]}
          title="src/field.module.css"
        />
        <CodeCard code={FIELD_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: 'プロパティのほかに、値、関数、単位、疑似クラス、`@media`の条件も確かめます。メッセージには、まだ出していないブラウザの名前が入ります。',
              en: 'Besides properties, it checks values, functions, units, pseudo-classes and the conditions of `@media`. The message names the browsers that have not shipped the feature.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'グローバルのCSSも対象です。`@supports`の中に書いても、エラーになります。',
              en: 'The global CSS is held to it too, and a use inside `@supports` is reported as well.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="fix" title={text({ ja: '直し方', en: 'The fix' })}>
        <p>
          <Rich>
            {text({
              ja: 'すべてのブラウザが出している書き方に直します。一部のブラウザに無いと承知で使うときは、その行でルールを無効にして、無いブラウザでどうなるかを理由に書きます。',
              en: 'Rewrite it with what every core browser ships. Where a page uses a feature some of them lack on purpose, disable the rule on that line, and give as the reason what those browsers do without it.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={DISABLED}
          lang="css"
          marks={[2, 3]}
          title="src/swatch.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: '`baseline`は、ファイル全体では無効にできません。使う箇所ごとに理由を残すためです。',
              en: '`baseline` cannot be disabled for a whole file, so that each use keeps its own reason.',
            })}
          </Rich>
        </p>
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
              ja: '判定のデータは`web-features`にあります。主要なブラウザがすべて出した機能でもエラーになるときは、`web-features`を新しくします。',
              en: 'The data is that of `web-features`. When a feature every core browser ships is still reported, update `web-features`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'JavaScriptとHTMLは、`@k8ordo/lint`の`baseline`プリセットが同じデータで確かめます。',
              en: 'For JavaScript and HTML, the `baseline` preset of `@k8ordo/lint` checks against the same data.',
            })}
          </Rich>
        </p>
        <p>
          <PageLink path="/:locale/lint/baseline" />
        </p>
      </LearnSection>
    </LearnPage>
  );
}
