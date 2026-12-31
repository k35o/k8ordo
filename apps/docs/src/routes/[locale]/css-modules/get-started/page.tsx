import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const TSCONFIG = `{
  "include": ["src"],
  "contentMappers": [{ "package": "@k8ordo/css-modules" }]
}`;

const SCRIPTS = `{
  "scripts": {
    "typecheck": "tsc --noEmit --runExternalCode",
    "check:css": "css-modules check"
  }
}`;

const CARD = `.card {
  color: var(--color-fg-bsae);
  padding: 13px;
}

.title {
  font-size: var(--font-size-lg);
}`;

const CARD_TSX = `import styles from './card.module.css';

export function Card() {
  return (
    <article className={styles.card}>
      <h2 className={styles.titel}>Title</h2>
    </article>
  );
}`;

const TYPE_ERROR = `src/card.tsx(6,29): error TS2551: Property 'titel' does not
exist on type '{ readonly card: string; readonly title: string; }'.
Did you mean 'title'?`;

const REPORT = `src/card.module.css:2:10 error tokens/unknown: --color-fg-bsae is not
defined in the global CSS; did you mean --color-fg-base?
src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for
spacing; use a --spacing-* token, or var(--spacing), alone or
multiplied in calc()
src/card.module.css:6:1 error usage/unused-class: .title is never used`;

const FIXED = `.card {
  color: var(--color-fg-base);
  padding: calc(var(--spacing) * 3);
}

.title {
  font-size: var(--font-size-lg);
}`;

export default function CssModulesGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/css-modules')}
      path="/:locale/css-modules/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall dev name="@k8ordo/css-modules" />
        <p>
          <Rich>
            {text({
              ja: 'ソースはTypeScriptで読み、Baselineの判定は`web-features`から読みます。どちらもアプリが版を決めます。',
              en: 'It reads the sources through TypeScript and Baseline from `web-features`. The application owns the version of both.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="setup"
        title={text({
          ja: '`tsconfig.json`に足す',
          en: 'Add it to `tsconfig.json`',
        })}
      >
        <CodeCard
          code={TSCONFIG}
          lang="json"
          marks={[3]}
          title="tsconfig.json"
        />
        <p>
          <Rich>
            {text({
              ja: 'ソースを`include`に入れている`tsconfig.json`に足します。`tsconfig.app.json`に分けているアプリでは、そちらに足します。',
              en: 'Add it to the `tsconfig.json` whose `include` holds the sources. In an application that splits it, that is `tsconfig.app.json`.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={SCRIPTS}
          lang="json"
          marks={[3, 4]}
          title="package.json"
        />
        <p>
          <Rich>
            {text({
              ja: 'TypeScriptは、CSS Modulesの型を読むときにこのパッケージを動かします。`tsc`はパッケージを勝手に動かさないので、`--runExternalCode`で許可します。',
              en: 'TypeScript runs this package to read the types of a CSS Module. `tsc` runs no package on its own, so `--runExternalCode` allows it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '設定ファイルはありません。`src`にある`.module.css`がすべて対象になります。',
              en: 'There is no configuration file. Every `.module.css` in `src` is covered.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="types"
        title={text({ ja: 'クラス名の型を確かめる', en: 'See the types' })}
      >
        <CodeCard code={CARD} lang="css" title="src/card.module.css" />
        <CodeCard code={CARD_TSX} lang="tsx" marks={[6]} title="src/card.tsx" />
        <CodeCard code={TYPE_ERROR} lang="text" title="pnpm typecheck" />
        <p>
          <Rich>
            {text({
              ja: '`styles`は、スタイルシートに書いたクラスだけを持つ型になります。エディタの補完にもクラス名が出て、定義への移動でスタイルシートが開きます。',
              en: '`styles` has the classes the stylesheet declares and nothing else. An editor completes them, and go to definition opens the stylesheet.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="check"
        title={text({
          ja: 'スタイルシートを検査する',
          en: 'Check the stylesheets',
        })}
      >
        <CodeCard code={REPORT} lang="text" title="pnpm check:css" />
        <p>
          <Rich>
            {text({
              ja: 'このアプリは`@k8ordo/ui`を使っているので、値を`@k8ordo/ui`のトークンと照らし合わせます。ルールはすべて有効で、オプションはありません。',
              en: 'This application uses `@k8ordo/ui`, so the values are held to its tokens. Every rule is on, and there are no options.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="fix" title={text({ ja: '直す', en: 'Fix it' })}>
        <CodeCard
          code={FIXED}
          lang="css"
          marks={[2, 3]}
          title="src/card.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: '`card.tsx`の`styles.titel`も`styles.title`に直すと、型エラーと`.title`のエラーがどちらも消えます。',
              en: 'Correct `styles.titel` to `styles.title` in `card.tsx` too, and both the type error and the report on `.title` are gone.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
