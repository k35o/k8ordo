import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const REPORTED = `import { text } from '@k8ordo/i18n';

export const save = text({ ja: '保存', en: 'Save' });

export const STEPS = [
  { id: 'cart', label: text({ ja: 'カート', en: 'Cart' }) },
];`;

const FIXED = `import { text } from '@k8ordo/i18n';

export const save = () => text({ ja: '保存', en: 'Save' });

export const STEPS = [
  { id: 'cart', label: () => text({ ja: 'カート', en: 'Cart' }) },
];`;

const USE = `export function SaveButton() {
  return <button type="submit">{save()}</button>;
}`;

export default function LintTextPage() {
  return (
    <LearnPage
      introduction={text({
        ja: 'モジュールのトップレベルの`text()`を、呼ぶたびに動く形に直します。',
        en: 'Move a `text()` at module scope to where it runs at every call.',
      })}
      path="/:locale/lint/text"
    >
      <LearnSection
        id="reported"
        title={text({
          ja: 'エラーになる呼び出し',
          en: 'What it reports',
        })}
      >
        <CodeCard
          code={REPORTED}
          lang="ts"
          marks={[3, 6]}
          title="src/lib/words.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '関数の外で呼んだ`text()`は、モジュールを読み込んだときに1回だけ動きます。そのときのロケールの文言が、どのページにも残ります。',
              en: 'A `text()` outside any function runs once, as its module loads. The words of that moment’s locale stay on every page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは、リクエストより前にモジュールを読み込みます。そのため、デフォルトのロケールの文言になります。',
              en: 'On a server, the module loads before any request, so the words are the default locale’s.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ルールは、`@k8ordo/i18n`からimportした`text`を見ます。別の名前でimportしても見つけます。',
              en: 'The rule reads the `text` imported from `@k8ordo/i18n`, under whatever name it was imported.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="fix" title={text({ ja: '直し方', en: 'The fix' })}>
        <CodeCard
          code={FIXED}
          lang="ts"
          marks={[3, 6]}
          title="src/lib/words.ts"
        />
        <CodeCard
          code={USE}
          lang="tsx"
          marks={[2]}
          title="src/components/save-button.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'モジュールのトップレベルのデータには、`text()`を呼ぶ関数を入れます。コンポーネントがその関数を呼ぶと、表示するときのロケールの文言になります。',
              en: 'Data at module scope holds a function that calls `text()`. When a component calls it, the words follow the locale of that render.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'コンポーネントや関数の中、デフォルト引数、クラスのインスタンスのフィールドで呼んだ`text()`は、エラーになりません。どれも呼ぶたびに動くためです。',
              en: 'A `text()` inside a component or a function, in a default parameter or in an instance field is left alone, since each runs at every call.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
