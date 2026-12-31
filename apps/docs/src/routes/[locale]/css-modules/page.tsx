import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';

const TYPED = `import styles from './card.module.css';

<h2 className={styles.titel}>Title</h2>;`;

const TYPE_ERROR = `Property 'titel' does not exist on type
'{ readonly card: string; readonly title: string; }'.
Did you mean 'title'?`;

const STYLESHEET = `.card {
  color: var(--color-fg-bsae);
  padding: 13px;
}

.badge {
  font-size: var(--font-size-sm);
}`;

const REPORT = `2:10 tokens/unknown: --color-fg-bsae is not defined
     in the global CSS; did you mean --color-fg-base?
3:12 tokens/spacing: 13px is a raw value for spacing;
     use a --spacing-* token, or var(--spacing),
     alone or multiplied in calc()
6:1  usage/unused-class: .badge is never used`;

const OUTSIDE_BASELINE = `.field {
  field-sizing: content;
  forced-color-adjust: none;
}`;

const BASELINE_REPORT = `3:3 baseline: the property forced-color-adjust has
    limited availability, not in Safari, Safari on iOS
    (web-features: forced-colors)`;

const TSCONFIG = `{
  "include": ["src"],
  "contentMappers": [{ "package": "@k8ordo/css-modules" }]
}`;

export default function CssModulesPage() {
  const code = text({ ja: 'コード', en: 'Code' });
  const error = text({ ja: 'エラー', en: 'Error' });
  const typed = text({ ja: 'クラス名の型', en: 'Typed class names' });
  const checked = text({
    ja: 'スタイルシートの検査',
    en: 'Checked stylesheets',
  });
  const outsideBaseline = text({
    ja: 'Baselineの外のCSS',
    en: 'CSS outside Baseline',
  });
  return (
    <PackageLanding
      install="pnpm add -D @k8ordo/css-modules"
      name="@k8ordo/css-modules"
      start="/:locale/css-modules/get-started"
      tagline={text({
        ja: 'CSS Modulesのクラス名に型を付け、使っていないクラスやトークンに無い値を見つけます。',
        en: 'Types for the classes of CSS Modules, and a check for unused classes and values outside the tokens.',
      })}
    >
      <LandingSection
        body={text({
          ja: 'TypeScriptが`.module.css`を読むので、無いクラスを使うと型エラーになります。',
          en: 'TypeScript reads each `.module.css`, so a class it lacks is a type error.',
        })}
        title={typed}
      >
        <CodeToggle
          defaultId="code"
          label={typed}
          options={[
            {
              id: 'code',
              label: code,
              content: <CodeCard code={TYPED} lang="tsx" />,
            },
            {
              id: 'error',
              label: error,
              content: <CodeCard code={TYPE_ERROR} lang="text" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '`css-modules check`は、無いトークン、トークンを使っていない値、使っていないクラスをまとめて報告します。',
          en: '`css-modules check` reports tokens that do not exist, values that bypass them, and classes nothing uses.',
        })}
        title={checked}
      >
        <CodeToggle
          defaultId="code"
          label={checked}
          options={[
            {
              id: 'code',
              label: code,
              content: <CodeCard code={STYLESHEET} lang="css" />,
            },
            {
              id: 'error',
              label: error,
              content: <CodeCard code={REPORT} lang="text" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '主要なブラウザのどれかがまだ出していないCSSは、`web-features`のデータで見つけます。',
          en: 'CSS some core browser has not shipped yet is found with the data of `web-features`.',
        })}
        title={outsideBaseline}
      >
        <CodeToggle
          defaultId="code"
          label={outsideBaseline}
          options={[
            {
              id: 'code',
              label: code,
              content: <CodeCard code={OUTSIDE_BASELINE} lang="css" />,
            },
            {
              id: 'error',
              label: error,
              content: <CodeCard code={BASELINE_REPORT} lang="text" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '`tsconfig.json`に1行足すと、対象のファイルとトークンが見つかります。',
          en: 'One line in `tsconfig.json` is enough to find the files and the tokens.',
        })}
        title={text({ ja: '設定ファイルは不要', en: 'No configuration file' })}
      >
        <CodeCard
          code={TSCONFIG}
          lang="json"
          marks={[3]}
          title="tsconfig.json"
        />
      </LandingSection>
    </PackageLanding>
  );
}
