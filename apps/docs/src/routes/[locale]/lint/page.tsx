import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';

const PATH_REPORTED = `<a href="/prodcuts">Products</a>

navigation.navigate('/login');
redirect('/login');`;

const PATH_FIXED = `<a href={href('/products')}>Products</a>

navigation.navigate(href('/login'));
redirect(href('/login'));`;

const MESSAGE = `This path is written as a string, so the route
table does not check it. Build a URL of the table
with \`href()\`, or wrap a path outside it in
\`withBase()\`.`;

const TEXT_REPORTED = `export const save = text({ ja: '保存', en: 'Save' });`;

const TEXT_FIXED = `export const save = () => text({ ja: '保存', en: 'Save' });`;

const BASELINE_REPORTED = `const platform = navigator.userAgentData.platform;

export const swatch = <input type="color" />;`;

export default function LintPage() {
  const reported = text({ ja: 'エラーになる書き方', en: 'Reported' });
  const fixed = text({ ja: '直した書き方', en: 'Fixed' });
  const misspeltPaths = text({
    ja: 'パスの書き間違い',
    en: 'Misspelt paths',
  });
  const moduleScope = text({
    ja: 'モジュールのトップレベルの文言',
    en: 'Text at module scope',
  });
  const outsideBaseline = text({
    ja: 'Baselineの外の機能',
    en: 'Features outside Baseline',
  });
  return (
    <PackageLanding
      install="pnpm add -D @k8ordo/lint"
      name="@k8ordo/lint"
      start="/:locale/lint/get-started"
      tagline={text({
        ja: '型では見つけられない書き方を、oxlintのルールで見つけます。',
        en: 'Oxlint rules for what no type can catch in an application.',
      })}
    >
      <LandingSection
        body={text({
          ja: '文字列で書いたパスは、URLとページの対応表で確かめられません。',
          en: 'A path written as a string never meets the route table.',
        })}
        title={misspeltPaths}
      >
        <CodeToggle
          defaultId="reported"
          label={misspeltPaths}
          options={[
            {
              id: 'reported',
              label: reported,
              content: <CodeCard code={PATH_REPORTED} lang="tsx" />,
            },
            {
              id: 'fixed',
              label: fixed,
              content: <CodeCard code={PATH_FIXED} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: 'エラーメッセージには、直し方まで書いてあります。',
          en: 'Each message says how to fix what it reports.',
        })}
        title={text({ ja: 'エラーメッセージ', en: 'Messages' })}
      >
        <CodeCard code={MESSAGE} lang="text" title="k8ordo(no-literal-path)" />
      </LandingSection>
      <LandingSection
        body={text({
          ja: 'モジュールのトップレベルで呼んだ`text()`は、読み込んだときのロケールのまま残ります。',
          en: 'A `text()` at module scope keeps the locale current as its module loaded.',
        })}
        title={moduleScope}
      >
        <CodeToggle
          defaultId="reported"
          label={moduleScope}
          options={[
            {
              id: 'reported',
              label: reported,
              content: <CodeCard code={TEXT_REPORTED} lang="tsx" />,
            },
            {
              id: 'fixed',
              label: fixed,
              content: <CodeCard code={TEXT_FIXED} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '主要なブラウザのどれかがまだ出していない機能は、`web-features`のデータで見つけます。',
          en: 'A feature some core browser has not shipped yet is found with the data of `web-features`.',
        })}
        title={outsideBaseline}
      >
        <CodeCard code={BASELINE_REPORTED} lang="tsx" />
      </LandingSection>
    </PackageLanding>
  );
}
