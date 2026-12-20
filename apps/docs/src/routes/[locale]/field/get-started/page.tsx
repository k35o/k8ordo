import { text } from '@k8ordo/i18n';

import { TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';
import { ReadDemo } from '../../../../demos/field/get-started/read-demo';

const DECLARE = `import { field } from '@k8ordo/field';
import type { ValuesOf } from '@k8ordo/field';

export const filter = {
  q: field.string({ maxLength: 100 }),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'old'], { default: 'new' }),
};

export type Filter = ValuesOf<typeof filter>;`;

const STATE = `import { definePageState } from '@k8ordo/state';

import { filter } from './lib/filter';

export const listState = definePageState('list', { url: filter });`;

const FORM = `import { defineForm } from '@k8ordo/form';

import { filter } from './filter';

export const filterForm = defineForm({ fields: filter });`;

const READ = `import { field, readText } from '@k8ordo/field';

const page = field.integer({ min: 1, default: 1 });

const { value, issues } = readText(page, '0');`;

export default function FieldGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/field')}
      path="/:locale/field/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/field" />
        <p>
          <Rich>{text({ ja: '', en: 'Install it beside ' })}</Rich>
          <LocaleAnchor path="/:locale/state">
            <InlineCode>@k8ordo/state</InlineCode>
          </LocaleAnchor>
          <Rich>{text({ ja: 'や', en: ', ' })}</Rich>
          <LocaleAnchor path="/:locale/form">
            <InlineCode>@k8ordo/form</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のように、宣言を受け取るパッケージと一緒に入れます。設定は要りません。',
              en: ' or any other package that takes declarations. It needs no setup.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="declare"
        title={text({
          ja: '宣言を書く',
          en: 'Declare the values',
        })}
      >
        <CodeCard
          code={DECLARE}
          lang="ts"
          marks={[6, 10]}
          title="src/lib/filter.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`field`は、値の種類ごとに関数を持ちます。関数に制約とデフォルト値を渡して、値を宣言します。`page`は1以上の整数で、値が無いときは`1`です。',
              en: '`field` has a builder for each kind of value, which takes the constraints and the default. `page` is an integer of 1 or more, and reads as `1` when absent.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`ValuesOf`は、宣言から値の型を作ります。`Filter`の`sort`は、`as const`を書かなくても`'new' | 'old'`です。",
              en: "`ValuesOf` makes the values’ type from the declarations. `Filter`’s `sort` is `'new' | 'old'` without `as const`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="hand"
        title={text({
          ja: 'パッケージに渡す',
          en: 'Hand it to a package',
        })}
      >
        <CodeCard code={STATE} lang="ts" marks={[5]} title="src/state.ts" />
        <CodeCard
          code={FORM}
          lang="ts"
          marks={[5]}
          title="src/lib/filter-form.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '同じ`filter`を、`definePageState`の`url`にも、`defineForm`の`fields`にも渡します。',
              en: 'The same `filter` goes to `definePageState`’s `url` and to `defineForm`’s `fields`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'URLが`?page=abc`のとき、stateは`page`をデフォルト値の`1`として読みます。フォームは同じ入力を`badInput`のエラーにして、理由を見せます。',
              en: 'On `?page=abc`, the state reads `page` as its default, `1`. The form refuses the same input as `badInput` and says why.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="read"
        title={text({ ja: '`readText`で読む', en: 'Reading with `readText`' })}
      >
        <CodeCard code={READ} lang="ts" marks={[5]} />
        <p>
          <Rich>
            {text({
              ja: '`readText`は、URLやフォームの文字列を宣言で読み、`value`と`issues`を返します。`issues`は、エラーの理由の一覧です。stateやフォームを通さずに読むときに使います。',
              en: '`readText` reads the strings of a URL or a form through a declaration, and returns `value` and `issues`, the list of refusals. Use it for a value no state or form reads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`'0'`は`min: 1`より小さいので、`issues`に`rangeUnderflow`が入ります。`value`は、デフォルト値の`1`です。",
              en: "`'0'` is below `min: 1`, so `issues` holds a `rangeUnderflow`, and `value` is the default, `1`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'メッセージのようなJSONの値は、`read`で読みます。',
              en: 'A value JSON holds, such as a message, goes through `read` instead.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '`0`を`3`に変えると、`issues`が空になり、`value`は`3`になります。',
            en: 'Change `0` to `3`. `issues` empties, and `value` becomes `3`.',
          }),
          text({
            ja: '`abc`と入力すると、`issues`に`badInput`が入り、`value`はデフォルト値の`1`になります。',
            en: 'Type `abc`. `issues` holds a `badInput`, and `value` is the default, `1`.',
          }),
        ]}
        title={text({
          ja: '宣言で読む',
          en: 'Reading through a declaration',
        })}
      >
        <ReadDemo />
      </TryIt>
    </LearnPage>
  );
}
