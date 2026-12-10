import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const PUBLIC = `import { withBase } from '@k8ordo/framework';

export function Icon() {
  return <link href={withBase('/favicon.ico')} rel="icon" />;
}`;

const ORIGIN = `<a href="https://example.com/blog">Blog</a>`;

const DISABLE = `<nav>
  {/* oxlint-disable-next-line k8ordo/no-literal-path -- … */}
  <a href="/blog">Blog</a>
</nav>`;

export default function LintOutsideTablePage() {
  return (
    <LearnPage
      introduction={text({
        ja: 'URLとページの対応表に無いパスを、エラーにならない形で書きます。',
        en: 'Write a path the route table does not hold, in a way the rule accepts.',
      })}
      path="/:locale/lint/outside-table"
    >
      <LearnSection
        id="public"
        title={text({ ja: 'publicのファイル', en: 'Files in public' })}
      >
        <CodeCard
          code={PUBLIC}
          lang="tsx"
          marks={[4]}
          title="src/components/icon.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`public/`のファイルのように対応表に無いパスは、`withBase()`で包みます。Viteの`base`が付いたURLになります。',
              en: 'Wrap a path outside the table, such as a file in `public/`, in `withBase()`. It returns the URL with Vite’s `base` in front.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`withBase()`は、パスが対応表にあるかを確かめません。対応表にあるページには、`href()`を使います。',
              en: '`withBase()` does not check the path against the table. For a page the table has, use `href()`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="other-app"
        title={text({
          ja: 'ベースの外のパス',
          en: 'Paths outside the base',
        })}
      >
        <CodeCard code={ORIGIN} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '同じオリジンにある別のアプリのように、Viteの`base`の外にあるパスは`withBase()`で包めません。オリジンから書いたURLにします。',
              en: 'A path outside Vite’s `base`, such as another application’s on the same origin, cannot go through `withBase()`. Write it as a URL with its origin.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="disable"
        title={text({ ja: 'ルールを外す', en: 'Turning the rule off' })}
      >
        <CodeCard code={DISABLE} lang="tsx" marks={[2]} />
        <p>
          <Rich>
            {text({
              ja: 'デプロイ先ごとにオリジンが変わるときは、オリジンを書けません。その行だけルールを外します。',
              en: 'When the origin differs between deployments, it cannot be written. Turn the rule off for that line.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`--`の後ろには、外した理由を書きます。',
              en: 'Write the reason after `--`.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
