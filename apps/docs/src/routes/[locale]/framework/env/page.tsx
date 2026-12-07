import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const DECLARATIONS = `import { field } from '@k8ordo/field';

export const server = field.object({
  DATABASE_URL: field.url({ required: true }),
  DATABASE_TOKEN: field.string({ required: true }),
});

export const client = field.object({
  VITE_PAGE_SIZE: field.integer({ min: 1, default: 20 }),
});`;

const SERVER = `import 'server-only';

import { env } from '@k8ordo/framework/env';
import { createClient } from '@libsql/client';

export const database = createClient({
  url: env.DATABASE_URL,
  authToken: env.DATABASE_TOKEN,
});`;

const REFUSED = `@k8ordo/framework/env: it holds the server's environment, and a module the browser loads cannot read it — these are, and import it:
  src/components/settings.tsx
  src/lib/database.ts`;

const PUBLIC = `'use client';

export function PageSize() {
  const size = import.meta.env.VITE_PAGE_SIZE;
  return <p>{\`\${size} per page\`}</p>;
}`;

const TYPES = `declare module '@k8ordo/framework/env' {
  interface Register {
    env: Produced<typeof server>;
  }
}

declare global {
  interface ImportMetaEnv extends Readonly<Produced<typeof client>> {}
  interface ViteTypeOptions {
    strictImportMetaEnv: unknown;
  }
}`;

const START = `node --env-file=.env dist/server.js`;

export default function FrameworkEnvPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'アプリが読む環境変数を、`src/env.ts`に`field`で宣言します。サーバーの変数は`env`から、公開の変数は`import.meta.env`から、どちらも宣言が読んだ値として読めます。',
        en: 'Declare the environment variables the application reads in `src/env.ts`, with `field`. The server’s are read from `env` and the public ones from `import.meta.env`, both as the declarations read them.',
      })}
      path="/:locale/framework/env"
    >
      <DocSection id="schemas" title={text({ ja: '宣言', en: 'Declarations' })}>
        <CodeBlock code={DECLARATIONS} lang="ts" title="src/env.ts" />
        <p>
          <Rich>
            {text({
              ja: '`server`と`client`の2つを、`@k8ordo/field`の`field`で作った`field.object({ … })`としてexportします。両モードで同じように書けます。',
              en: 'Export two declarations, `server` and `client`, each a `field.object({ … })` built with `field` from `@k8ordo/field`. Both modes read them the same way.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どちらの変数かは名前で決まります。Viteの`envPrefix`（既定は`VITE_`）で始まる変数は公開の変数で、`client`に宣言します。それ以外はサーバーの変数で、`server`に宣言します。それぞれの宣言には、自分の側の変数だけが渡ります。',
              en: 'The name decides which side a variable is on. One starting with Vite’s `envPrefix` (`VITE_` by default) is public, and goes in `client`. Any other is the server’s, and goes in `server`. Each declaration is given the variables of its own side only.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`VITE_`で始まる変数を`server`に宣言すると、何も読む前にエラーになります。Viteがその値をブラウザにも渡すためです。`field.list()`と`field.object()`も、1つの文字列では表せないのでエラーになります。',
                en: 'Declaring a variable that starts with `VITE_` in `server` is an error before anything is read: Vite hands its value to the browser too, so it can never be the server’s alone. So is a `field.list()` or a `field.object()` on either side, which one string cannot hold.',
              })}
            </Rich>
          </p>
        </Note>
        <DocSubsection
          id="reading"
          title={text({ ja: '変数の読み方', en: 'How a variable is read' })}
        >
          <p>
            <Rich>
              {text({
                ja: '変数が持つのは1つの文字列で、宣言の種類がそれを読みます。種類と制約は、ルートのパラメータの宣言と同じです。`field.integer()`は数として、`field.boolean()`は`true`か`false`だけを読みます。',
                en: 'A variable holds one string, which the declared kind reads, with the same kinds and constraints a route parameter takes. `field.integer()` reads it as a number, and `field.boolean()` reads only `true` or `false`.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: "設定されていない変数は、`default`を読みます。`default`が無ければ、`required`を付けた変数はエラーになります。どちらも無ければ種類ごとの空の値で、文字列の種類は`''`、`field.boolean()`は`false`、ほかの種類は`undefined`です。",
                en: "An unset variable reads as its `default`. Without one, a `required` variable is refused, and any other reads as its kind’s empty value: `''` for a text kind, `false` for `field.boolean()`, and `undefined` for the rest.",
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: "`NAME=`のような空の変数は、文字列の種類では`''`です。空を拒むのは`required`だけで、HTMLの`minlength`と同じく`minLength`は空の文字列を拒みません。数や真偽値などほかの種類では、空の変数は設定されていないものとして読みます。",
                en: "An empty variable, `NAME=`, reads as `''` in a text kind. Only `required` refuses it: like HTML’s `minlength`, `minLength` never refuses an empty string. In any other kind, such as a number or a boolean, an empty variable reads as unset.",
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="server"
        title={text({ ja: 'サーバーの変数', en: 'Server variables' })}
      >
        <CodeBlock
          code={SERVER}
          lang="ts"
          marks={{ 3: 'highlight', 7: 'highlight', 8: 'highlight' }}
          title="src/lib/database.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`env`には、`server`の宣言が読んだ値が入っています。`field.integer()`なら数値です。読み取り専用で、型も宣言から付きます。',
              en: '`env` holds what the `server` declaration read: a number, with `field.integer()`. It is read-only, and typed by the declaration.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハンドラが動かすコードから読みます。ページとレイアウト、`route.ts`、Server Actionなどです。ハンドラはアプリのどのモジュールより先に環境変数を読むので、モジュールの最上位で読んでも宣言が読んだ値が入っています。',
              en: 'Code the handler runs reads it: a page, a layout, a `route.ts`, a Server Action. The handler reads the environment before any module of the application, so a module’s top level sees what the declaration read too.',
            })}
          </Rich>
        </p>
        <CodeBlock code={REFUSED} lang="text" />
        <p>
          <Rich>
            {text({
              ja: "`'use client'`のモジュールや、それがimportするモジュールから`@k8ordo/framework/env`をimportすると、ビルドがエラーになります。importしているモジュールを全部挙げます。`vite dev`では、そのモジュールを変換した時点でエラーになります。",
              en: "A `'use client'` module, or a module one imports, that imports `@k8ordo/framework/env` fails the build, which names every such module. Under `vite dev` the module fails as it is compiled.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハンドラの外で`env`を読むと、`env: read where the request handler has not loaded src/env.ts`というエラーになります。`env`を読むコードは、ビルドしたハンドラを通してテストします。',
              en: 'Reading `env` outside the handler fails with `env: read where the request handler has not loaded src/env.ts`. Test code that reads it through the built handler.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'Client Componentに渡したpropsは、HTMLとペイロードに入ります。サーバーの変数をpropsで渡すときは、訪問者に見せてよい値だけにします。',
                en: 'Props passed to a client component end up in the HTML and the payload. Pass a server variable that way only when the visitor may see it.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="public"
        title={text({ ja: '公開の変数', en: 'Public variables' })}
      >
        <CodeBlock
          code={PUBLIC}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/components/page-size.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '公開の変数は、Viteの`import.meta.env`から読みます。フレームワークが`client`の宣言で読み、読んだ値で文字列を置き換えます。ブラウザでもサーバーでも、`VITE_PAGE_SIZE`は数値です。宣言が`undefined`と読んだ変数は、`undefined`のまま書き込みます。',
              en: 'Public variables are read from Vite’s `import.meta.env`. The framework reads them through the `client` declaration and puts what it read in place of each string, so `VITE_PAGE_SIZE` is a number in the browser and on the server alike. A variable the declaration reads as `undefined` is written in as `undefined`.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '公開の変数はバンドルに入ります。秘密の値は置かないでください。',
                en: 'A public variable is in the bundle. Never put a secret in one.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="types" title={text({ ja: '型', en: 'Types' })}>
        <CodeBlock code={TYPES} lang="ts" title=".k8ordo/register.gen.ts" />
        <p>
          <Rich>
            {text({
              ja: '生成される`.k8ordo/register.gen.ts`が、`env`と`import.meta.env`に宣言が読む値の型を付けます。`field.object({ … })`でないものをexportすると、このファイルで型エラーになります。生成した型が無いと、`env`から読む名前はすべて`no server declaration is registered`の型エラーになります。',
              en: 'The generated `.k8ordo/register.gen.ts` types `env` and `import.meta.env` by what the declarations read. Exporting anything but `field.object({ … })` is a type error in that file. Without the generated types, every name read from `env` is a type error saying `no server declaration is registered`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`default`も`required`も無い数や`enum`、日付は、値が無いことがあるので、型に`undefined`が入ります。',
              en: 'A number, an enum, a date or a time with neither `default` nor `required` may hold nothing, so its type includes `undefined`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`src/env.ts`があると、宣言していない公開の変数を読むのは型エラーになります。`MODE`や`DEV`などのViteの変数は、そのまま読めます。',
              en: 'With `src/env.ts` in place, reading a public variable it does not declare is a type error. Vite’s own, such as `MODE` and `DEV`, are read as before.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`k8ordo generate`は、環境変数を読まずに型を書きます。値の無いCIでも型検査できます。',
              en: '`k8ordo generate` writes the types without reading the environment, so CI type-checks without the values.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="when"
        title={text({ ja: '読むタイミング', en: 'When they are read' })}
      >
        <p>
          <Rich>
            {text({
              ja: '宣言で環境変数を読むのは、値が決まったときの1回だけです。リクエストごとには読みません。',
              en: 'The declarations are read once, when the values are known, never per request.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`vite dev`：起動したときに、`.env`ファイルも含めて読みます。宣言に合わなくてもサーバーは止まらず、すべてのリクエストに理由を`500`で返します。',
              en: '`vite dev`: as it starts, `.env` files included. When the values do not satisfy the declarations the server keeps running, and answers every request with a `500` saying why.',
            }),
            text({
              ja: 'staticモード：ビルドのときに、`.env`ファイルも含めて両方を読みます。合わない変数があれば、ビルドがその名前を挙げて止まります。',
              en: 'Static mode: both at build time, `.env` files included. A variable its declaration refuses stops the build, which names it.',
            }),
            text({
              ja: 'serverモード：公開の変数はビルドのときに読みます。サーバーの変数は、デプロイ先でハンドラを読み込むときに`process.env`から読みます。本番では`.env`ファイルを読みません。',
              en: 'Server mode: the public variables at build time. The server’s are read from `process.env` as the handler loads where it is deployed. No `.env` file is read in production.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <CodeBlock code={START} lang="bash" />
        <p>
          <Rich>
            {text({
              ja: '本番で`.env`ファイルを使うときは、Node.jsの`--env-file`で`process.env`に読み込みます。',
              en: 'To use a `.env` file in production, load it into `process.env` with Node.js’s `--env-file`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーの変数が宣言に合わないと、ハンドラは読み込めません。`node dist/server.js`は変数の名前を挙げて、終了コード1で止まります。',
              en: 'When the server’s variables do not satisfy the declaration, the handler does not load: `node dist/server.js` exits with `1`, naming each variable.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cloudflare Workersでは、`nodejs_compat`と2025-04-01以降の互換日付で`process.env`に値が入ります。Denoでは、宣言が読む名前を`--allow-env`で許します。',
              en: 'On Cloudflare Workers, `process.env` holds the Worker’s variables under `nodejs_compat` with a compatibility date of 2025-04-01 or later. Under Deno, allow the names the declaration reads with `--allow-env`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハンドラをほかのランタイムで動かす方法は、',
              en: 'Running the handler on another runtime is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'エラーのメッセージに値は入りません。`DATABASE_URL: is missing`のように、変数の名前と拒んだ理由だけを書きます。',
                en: 'No error message carries a value. Each names the variable and why it was refused, as in `DATABASE_URL: is missing`.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>
    </DocPage>
  );
}
