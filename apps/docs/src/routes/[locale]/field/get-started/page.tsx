import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Rich } from '../../../../components/rich';

const DECLARE = `import { field } from '@k8ordo/field';

export const filter = {
  q: field.string({ maxLength: 100 }),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'price'], { default: 'new' }),
};`;

const TYPE = `import type { ValuesOf } from '@k8ordo/field';

import { filter } from './filter';

export type Filter = ValuesOf<typeof filter>;
// { q: string; page: number; sort: 'new' | 'price' }`;

const READ = `import { field, read } from '@k8ordo/field';

import { filter } from './filter';

const { value, issues } = read(field.object(filter), {
  q: 'shoes',
  page: '0',
});
// value:  { q: 'shoes', page: 1, sort: 'new' }
// issues: [{ path: ['page'], flag: 'rangeUnderflow', field: … }]`;

export default function FieldGetStartedPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/field`で一覧の絞り込みの値を宣言し、その値の型を作り、外から届いた値を読みます。',
        en: 'Declare the values of a list’s filter with `@k8ordo/field`, name their type, and read a value that came from outside.',
      })}
      path="/:locale/field/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/field" />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/field`は何もimportしません。Reactにも依らないので、サーバーでもブラウザでも`vite.config.ts`でも同じ宣言を読み込めます。',
              en: '`@k8ordo/field` imports nothing, React included, so a declaration module loads on the server, in the browser and in `vite.config.ts` alike.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="declare"
        title={text({ ja: '値の宣言', en: 'Declaring the values' })}
      >
        <CodeBlock
          callouts={{
            6: text({
              ja: '値は`as const`なしでリテラルの型になる',
              en: 'The values are literal types without `as const`',
            }),
          }}
          code={DECLARE}
          lang="ts"
          marks={{ 4: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/lib/filter.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`field`には種類ごとの関数があります。関数の名前が種類を、オプションが制約と既定値を表します。',
              en: '`field` has one builder per kind. The builder names the kind, and its options the constraints and the default.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '戻り値は凍結したオブジェクトです。宣言を受け取るパッケージは、このデータを読みます。',
              en: 'What a builder returns is a frozen object, which a package that takes the declaration reads.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="type"
        title={text({ ja: '値の型', en: 'The value type' })}
      >
        <CodeBlock code={TYPE} lang="ts" marks={{ 5: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`ValuesOf`は宣言のオブジェクトから、読んだ値の型を作ります。1つの宣言なら`ValueOf`です。',
              en: '`ValuesOf` makes the type of the values a record of declarations reads. For one declaration, use `ValueOf`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`page`と`sort`は`default`があるので、`undefined`を含みません。`q`は文字列なので、値が無いときは`''`を読みます。",
              en: "`page` and `sort` have a `default`, so neither includes `undefined`. `q` is text, which reads `''` when there is no value.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="read"
        title={text({ ja: '値の読み取り', en: 'Reading a value' })}
      >
        <CodeBlock code={READ} lang="ts" marks={{ 5: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`read`は、宣言に合わない部分を既定値に置き換えた値と、合わなかった理由の一覧を返します。エラーは投げません。',
              en: '`read` returns the value with every refused part replaced by its default, and the list of refusals. It never throws.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '理由の`flag`は、HTMLの`ValidityState`と同じ名前です。`page`の`0`は`min`を下回るので`rangeUnderflow`になります。',
              en: 'A refusal’s `flag` is named as HTML’s `ValidityState` names it. `page` of `0` is below `min`, so it is `rangeUnderflow`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="hand"
        title={text({ ja: '宣言を渡す先', en: 'Where a declaration goes' })}
      >
        <p>
          <Rich>
            {text({
              ja: '多くの場合、値は自分で読まずに、宣言をほかのパッケージに渡します。',
              en: 'Usually a declaration is handed to another package rather than read by hand.',
            })}
          </Rich>
        </p>
        <ul>
          <li>
            <Rich>
              {text({
                ja: 'URLやストレージの値：',
                en: 'A URL or stored value: ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/state/get-started">
              <code>@k8ordo/state</code>
            </LocaleAnchor>
          </li>
          <li>
            <Rich>
              {text({ ja: 'フォームの入力欄：', en: 'A form’s fields: ' })}
            </Rich>
            <LocaleAnchor path="/:locale/form/get-started">
              <code>@k8ordo/form</code>
            </LocaleAnchor>
          </li>
          <li>
            <Rich>
              {text({
                ja: 'ルートのパラメータと環境変数：',
                en: 'A route’s parameters and environment variables: ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/framework/params">
              <code>@k8ordo/framework</code>
            </LocaleAnchor>
          </li>
        </ul>
        <p>
          <Rich>
            {text({
              ja: '受け付ける宣言の範囲は、渡す先によって違います。状態は`password`を、フォームは既定値が`true`の真偽値を拒みます。どちらも型エラーになり、型を通らずに渡すと、定義を作った時点で名前を挙げたエラーになります。',
              en: 'Which declarations a package takes depends on the place. A state refuses a `password`, and a form a boolean that defaults to `true`. Either is a type error, and one that gets past the types throws as the definition is made, naming the field.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
