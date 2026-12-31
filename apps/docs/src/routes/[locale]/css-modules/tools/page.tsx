import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const VITE_PLUS = `{
  "scripts": {
    "check": "TSRS_LINT_RUN_EXTERNAL_CODE=1 vp check"
  }
}`;

const NEXT = `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;`;

const NEXT_SCRIPTS = `{
  "scripts": {
    "typecheck": "next typegen && tsc --noEmit --runExternalCode"
  }
}`;

const CI = `- run: pnpm exec css-modules check --format github`;

export default function CssModulesToolsPage() {
  return (
    <LearnPage
      introduction={text({
        ja: '`tsconfig.json`を読むほかのツールとCIを設定します。',
        en: 'Set up CI and the other tools that read `tsconfig.json`.',
      })}
      path="/:locale/css-modules/tools"
    >
      <LearnSection id="vite-plus" title={text({ ja: 'Vite+', en: 'Vite+' })}>
        <CodeCard
          code={VITE_PLUS}
          lang="json"
          marks={[3]}
          title="package.json"
        />
        <p>
          <Rich>
            {text({
              ja: '型を使うlintも`tsconfig.json`を読みます。`vp check`と`vp lint`には、環境変数で許可します。コミット前に`vp staged`から動かすときも、フックで同じ変数を付けます。',
              en: 'Type-aware lint reads `tsconfig.json` too. For `vp check` and `vp lint`, an environment variable allows the package. A pre-commit hook that runs them through `vp staged` sets the same variable.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="nextjs" title={text({ ja: 'Next.js', en: 'Next.js' })}>
        <CodeCard code={NEXT} lang="ts" marks={[4]} title="next.config.ts" />
        <CodeCard
          code={NEXT_SCRIPTS}
          lang="json"
          marks={[3]}
          title="package.json"
        />
        <p>
          <Rich>
            {text({
              ja: '`next build`の型チェックには、許可を渡す方法がありません。ビルド中の型チェックを切り、`tsc`を別に動かします。',
              en: 'The type check of `next build` has no way to allow the package. Turn it off, and run `tsc` on its own.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="editor" title={text({ ja: 'エディタ', en: 'Editors' })}>
        <p>
          <Rich>
            {text({
              ja: 'VS CodeでTypeScript 7を使うと、信頼したワークスペースで型が出ます。',
              en: 'With TypeScript 7 in VS Code, the types appear in a trusted workspace.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="ci" title={text({ ja: 'CI', en: 'CI' })}>
        <CodeCard code={CI} lang="yaml" title=".github/workflows/ci.yml" />
        <p>
          <Rich>
            {text({
              ja: '`--format github`を付けると、GitHub Actionsがプルリクエストの該当する行にエラーを表示します。',
              en: 'With `--format github`, GitHub Actions shows each problem on its line in the pull request.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'モノレポでは、ルートで1回動かします。パッケージの入った`tsconfig.json`を探し、アプリごとにそのアプリのトークンで確かめます。',
              en: 'In a monorepo, run it once at the root. It finds each `tsconfig.json` that lists the package, and checks each application with its own tokens.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
