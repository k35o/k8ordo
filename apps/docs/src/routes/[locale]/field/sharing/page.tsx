import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const MODULE = `import { field } from '@k8ordo/field';

export const productId = field.integer({ min: 1 });`;

const STATE = `import { definePageState } from '@k8ordo/state';

import { productId } from './lib/fields';

export const listState = definePageState('list', {
  url: { selected: productId },
});`;

const PARAMS = `import { field } from '@k8ordo/field';
import type { PageProps } from '@k8ordo/framework';

import { productId } from '../../../lib/fields';

export const params = field.object({ id: productId });

export default function ProductPage({
  params: { id },
}: PageProps<'/products/:id'>) {
  return <h1>Product {id}</h1>;
}`;

const REFUSE = `definePageState('login', {
  url: { password: field.password() },
});`;

export default function FieldSharingPage() {
  const inAModule = text({ ja: 'モジュールに置いた宣言', en: 'In a module' });
  const routeParams = text({
    ja: 'パスのパラメータ',
    en: 'Route params',
  });
  const refusedDeclarations = text({
    ja: '使えない宣言',
    en: 'What each package refuses',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '宣言をモジュールに置き、URLのクエリとパスのパラメータで同じものを使います。',
        en: 'Keep a declaration in a module, and use the same one for a URL’s query and a route’s params.',
      })}
      path="/:locale/field/sharing"
    >
      <LearnSection id="module" title={inAModule}>
        <CodeCard code={MODULE} lang="ts" title="src/lib/fields.ts" />
        <CodeCard code={STATE} lang="ts" marks={[3, 6]} title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '宣言はただのデータなので、モジュールに置いてimportします。例では、URLのクエリの`?selected=42`を`productId`で読みます。',
              en: 'A declaration is plain data, so put it in a module and import it. Here, `productId` reads the query’s `?selected=42`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'あるパッケージに渡した宣言を、別のパッケージがそのまま読めます。',
              en: 'A declaration made for one package is read by another as it is.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="params" title={routeParams}>
        <CodeCard
          code={PARAMS}
          lang="tsx"
          marks={[6]}
          title="src/routes/products/[id]/page.tsx"
        />
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'では、ページのファイルで`params`をexportすると、パスのパラメータをその宣言で読みます。同じ`productId`で、`/products/42`の`id`は数の`42`になります。',
              en: ' reads a route’s params through the `params` a page file exports. With the same `productId`, `id` on `/products/42` is the number `42`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products/abc`のように宣言で読めない値は、`/products/:id`に合わないものとして扱われます。ほかに合うパターンが無ければ、404になります。',
              en: 'A value the declaration refuses, as in `/products/abc`, means the pattern does not match. Unless another pattern matches, the answer is a 404.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="refuse" title={refusedDeclarations}>
        <CodeCard code={REFUSE} lang="ts" marks={[2]} />
        <p>
          <Rich>
            {text({
              ja: '宣言を受け取るパッケージは、値を保存する先に合わない宣言を受け付けません。例では、URLのクエリにパスワードを宣言しているので、`definePageState`がエラーにします。',
              en: 'A package refuses a declaration that does not fit where it keeps the value. Here, `definePageState` refuses a password in the URL’s query.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '使えない宣言は、型エラーになります。型で分からないときは、実行時にエラーになります。',
              en: 'A refused declaration is a type error, and where the type cannot tell, it throws at run time.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            () =>
              text({
                ja: 'stateでは、`password`と`file`を使えません。値が無いときはデフォルト値を読むので、`required`も使えません。`messages`は、`url`のほかでは使えません。',
                en: 'A state refuses `password` and `file`. It reads an absent value as its default, so it refuses `required` too, and `messages` anywhere but `url`.',
              }),
            () =>
              text({
                ja: 'フォームでは、デフォルト値が`true`の真偽値を使えません。チェックを外したチェックボックスは何も送らず、`true`と読まれてしまうからです。',
                en: 'A form refuses a boolean whose default is `true`. An unchecked box submits nothing, which would read as `true`.',
              }),
            () =>
              text({
                ja: '`@k8ordo/framework`では、パスのパラメータと環境変数の宣言で`password`と`file`と`messages`を使えません。',
                en: '`@k8ordo/framework` refuses `password`, `file` and `messages` in route params and environment variables.',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
      </LearnSection>
    </LearnPage>
  );
}
