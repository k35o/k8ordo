import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const DECLARE = `import { field } from '@k8ordo/field';

export const server = field.object({
  DATABASE_URL: field.url({ required: true }),
  CACHE_SECONDS: field.integer({ min: 0, default: 60 }),
});

export const client = field.object({
  VITE_COUNTER_LABEL: field.string({ default: 'count' }),
});`;

const SERVER = `import { env } from '@k8ordo/framework/env';

export const pool = createPool(env.DATABASE_URL);`;

const CLIENT = `'use client';

export function Counter() {
  const label = import.meta.env.VITE_COUNTER_LABEL;
  return <button type="button">{label}</button>;
}`;

const MISSING = `src/env.ts: the environment does not satisfy the server declaration:
  DATABASE_URL: is missing`;

export default function FrameworkEnvPage() {
  const declaration = text({ ja: '宣言', en: 'The declaration' });
  const onTheServer = text({ ja: 'サーバーで読む変数', en: 'On the server' });
  const inTheBrowser = text({ ja: 'ブラウザで読む変数', en: 'In the browser' });
  const missingVariable = text({
    ja: '足りない変数',
    en: 'A missing variable',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'サーバーとブラウザが読む環境変数を、`src/env.ts`で宣言します。',
        en: 'Declare the environment variables the server and the browser read, in `src/env.ts`.',
      })}
      path="/:locale/framework/env"
    >
      <LearnSection id="declare" title={declaration}>
        <CodeCard code={DECLARE} lang="ts" marks={[3, 8]} title="src/env.ts" />
        <p>
          <Rich>
            {text({
              ja: '`src/env.ts`では、',
              en: '`src/env.ts` exports `server` and `client`, each a `field.object` from ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/field">
            <InlineCode>@k8ordo/field</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の`field.object`で`server`と`client`を宣言してexportします。',
              en: '.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`VITE_`で始まる名前の値はブラウザに公開されるので、`client`に書きます。ほかの名前は、`server`に書きます。',
              en: 'A name that starts with `VITE_` is public, so it goes in `client`. Every other name goes in `server`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '変数が無いときは、デフォルト値になるか、`required`ならエラーになります。`CACHE_SECONDS`が無ければ、`60`になります。',
              en: 'An unset variable takes its default, or fails when it is `required`. Without `CACHE_SECONDS`, it is `60`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="server" title={onTheServer}>
        <CodeCard
          code={SERVER}
          lang="ts"
          marks={[3]}
          title="src/lib/db.server.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework/env`の`env`は、`server`の宣言で読んだ値です。型が付き、デフォルト値も入っています。',
              en: '`env` from `@k8ordo/framework/env` holds what the `server` declaration read, typed, with defaults applied.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`process.env`を直接読まずに、`env`から読みます。`vite dev`とstaticモードのビルドでは、`.env`のファイルの値も入ります。',
              en: 'Read `env`, never `process.env`. Under `vite dev` and in a static build, it holds the values of `.env` files too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザが読み込むモジュールで`env`をimportすると、エラーになります。Client Componentには、値をpropで渡します。',
              en: 'A module the browser loads that imports `env` is refused. Pass a Client Component the value as a prop.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="client" title={inTheBrowser}>
        <CodeCard
          code={CLIENT}
          lang="tsx"
          marks={[4]}
          title="src/components/counter.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`client`の値は、Viteの`import.meta.env`から読みます。宣言どおりの型が付き、`field.integer()`で宣言した値は数になります。',
              en: '`client`’s values are read from Vite’s `import.meta.env`, typed by the declaration: a `field.integer()` is a number there.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`client`に無い`VITE_`の変数を読むと、型エラーになります。',
              en: 'Reading a `VITE_` variable that `client` does not declare is a type error.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="missing" title={missingVariable}>
        <CodeCard code={MISSING} lang="text" />
        <p>
          <Rich>
            {text({
              ja: 'serverモードでビルドしたサーバーは、起動したときに`process.env`を1回だけ読みます。宣言に合わない変数があると、`node dist/server.js`は終了します。',
              en: 'A server build reads `process.env` once, as it starts. When a variable does not fit the declaration, `node dist/server.js` exits.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vite dev`は止まらずに、どのリクエストにもこのエラーを500で返します。`src/env.ts`を変えると、`vite dev`が再起動します。',
              en: '`vite dev` keeps running, and answers every request with the problem under 500. It restarts when `src/env.ts` changes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーメッセージには、変数の値は出ません。',
              en: 'The message never quotes a value.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
