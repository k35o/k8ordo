import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  InstallCommand,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const CONFIG = `import { baseline, i18n, router } from '@k8ordo/lint';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    extends: [baseline, router, i18n],
  },
});`;

const HEADER = `export function Header() {
  return (
    <nav>
      <a href="/products">Products</a>
    </nav>
  );
}`;

const RUN = `vp lint`;

const FIXED = `import { href } from '@k8ordo/framework';

export function Header() {
  return (
    <nav>
      <a href={href('/products')}>Products</a>
    </nav>
  );
}`;

export default function LintGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/lint')}
      path="/:locale/lint/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall dev name="@k8ordo/lint" />
        <p>
          <Rich>
            {text({
              ja: 'ルールは、Vite+に入っているoxlintで動きます。`vp lint`と`vp check`が、ルールを確かめます。',
              en: 'The rules run in the oxlint Vite+ bundles, so `vp lint` and `vp check` apply them.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="presets"
        title={text({ ja: 'プリセットを並べる', en: 'List the presets' })}
      >
        <CodeCard
          code={CONFIG}
          lang="ts"
          marks={[1, 6]}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`router`は`@k8ordo/router`のルール、`i18n`は`@k8ordo/i18n`のルールです。アプリが使うパッケージのプリセットを並べます。',
              en: '`router` holds the rules of `@k8ordo/router` and `i18n` those of `@k8ordo/i18n`. List the presets of the packages the application uses.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`baseline`は、主要なブラウザのどれかがまだ出していない機能を見つけるルールです。k8ordoのどのパッケージもこの範囲で書かれているので、どのアプリでも並べます。Baselineの判定は`web-features`から読むので、一緒に入れます。',
              en: '`baseline` holds the rule that finds features some core browser has not shipped yet. Every k8ordo package is written within that bar, so every application lists it. It reads Baseline from `web-features`, so install that too.',
            })}
          </Rich>
        </p>
        <InstallCommand dev packages="web-features" />
        <p>
          <Rich>
            {text({
              ja: 'ルールにオプションはありません。',
              en: 'The rules take no options.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="run"
        title={text({ ja: 'エラーを見る', en: 'See a report' })}
      >
        <CodeCard
          code={HEADER}
          lang="tsx"
          marks={[4]}
          title="src/components/header.tsx"
        />
        <CodeCard code={RUN} lang="bash" />
        <p>
          <Rich>
            {text({
              ja: '`vp lint`は、`/products`の位置に`k8ordo(no-literal-path)`のエラーを出します。文字列のパスは、URLとページの対応表に無くても型エラーになりません。',
              en: '`vp lint` reports `k8ordo(no-literal-path)` at `/products`. A path written as a string is no type error, whether the route table has it or not.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="fix" title={text({ ja: '直す', en: 'Fix it' })}>
        <CodeCard
          code={FIXED}
          lang="tsx"
          marks={[1, 6]}
          title="src/components/header.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`href()`で、対応表のパターンからURLを作ります。対応表に無いパターンは、型エラーになります。',
              en: '`href()` builds the URL from a pattern of the route table. A pattern the table lacks is a type error.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
