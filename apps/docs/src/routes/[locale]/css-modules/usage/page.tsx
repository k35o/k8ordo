import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const CARD = `.card {
  display: grid;
}

.badge {
  display: inline-flex;
}`;

const CARD_TSX = `import styles from './card.module.css';

export function Card() {
  return <article className={styles.card} />;
}`;

const CARD_REPORT = `src/card.module.css:5:1 error usage/unused-class: .badge is never used`;

const BUTTON = `import type { ReactNode } from 'react';

import styles from './button.module.css';

type Props = { size: 'sm' | 'md'; children: ReactNode };

export function Button({ size, children }: Props) {
  return <button className={styles[size]}>{children}</button>;
}`;

const BUTTON_REPORT = `src/button.module.css:9:1 error usage/unused-class: .lg is never used`;

const BADGE = `import styles from './badge.module.css';

type Props = { tone: string };

export function Badge({ tone }: Props) {
  return <span className={styles[tone]} />;
}`;

const BADGE_REPORT = `src/badge.tsx:6:27 error usage/unanalyzable: a class is accessed
dynamically here, so usage of src/badge.module.css cannot be determined`;

const LEGACY_REPORT = `src/legacy.module.css:1:1 error usage/unused-module:
src/legacy.module.css is never imported`;

export default function CssModulesUsagePage() {
  return (
    <LearnPage
      introduction={text({
        ja: 'どのソースからも使われていないクラスを、型の情報から見つけます。',
        en: 'Find, from the types of the sources, the classes nothing uses.',
      })}
      path="/:locale/css-modules/usage"
    >
      <LearnSection
        id="unused"
        title={text({ ja: '使っていないクラス', en: 'Unused classes' })}
      >
        <CodeCard
          code={CARD}
          lang="css"
          marks={[5]}
          title="src/card.module.css"
        />
        <CodeCard code={CARD_TSX} lang="tsx" title="src/card.tsx" />
        <CodeCard code={CARD_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '文字列の検索ではなく、TypeScriptの型で使用箇所を調べます。分割代入や、別のファイルを経由した再エクスポートも追います。',
              en: 'Uses are read through TypeScript’s checker, not by searching text, so destructuring and re-exports through other files count.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="variants"
        title={text({
          ja: 'propsで選ぶクラス',
          en: 'Classes picked by a prop',
        })}
      >
        <CodeCard
          code={BUTTON}
          lang="tsx"
          marks={[5, 8]}
          title="src/button.tsx"
        />
        <CodeCard code={BUTTON_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '`styles[size]`は、`size`の型にある`sm`と`md`を使ったものとして数えます。`button.module.css`に`.lg`が残っていると、エラーになります。',
              en: '`styles[size]` counts as a use of `sm` and `md`, the names in the type of `size`. A `.lg` left in `button.module.css` is reported.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="unanalyzable"
        title={text({
          ja: 'どのクラスか決まらない書き方',
          en: 'When the class cannot be told',
        })}
      >
        <CodeCard
          code={BADGE}
          lang="tsx"
          marks={[3, 6]}
          title="src/badge.tsx"
        />
        <CodeCard code={BADGE_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: "`tone`が`string`だと、どのクラスを使うかが型から決まりません。`'info' | 'error'`のように、名前を並べた型にします。`styles`をpropsで渡す書き方も、同じエラーになります。",
              en: "With `tone` a `string`, the type does not tell which class is used. Give it a union such as `'info' | 'error'`. Passing `styles` itself as a prop is reported the same way.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="modules"
        title={text({
          ja: 'importしていないファイル',
          en: 'Files nothing imports',
        })}
      >
        <CodeCard code={LEGACY_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: 'どのソースからもimportされていない`.module.css`は、ファイルごとエラーになります。',
              en: 'A `.module.css` no source imports is reported as a whole.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
