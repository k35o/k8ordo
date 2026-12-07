import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const PARAMS = `href('/products/:id', { id: '42' });
href('/products/:id');
href('/products/:id', { productId: '42' });`;

const REGISTER = `import type { routes } from './routes';

declare module '@k8ordo/router' {
  interface Register {
    routes: typeof routes;
  }
}`;

const CHECKED = `href('/products/:id', { id: '42' });
href('/prodcuts/:id', { id: '42' });`;

const SITE_PATH = `import type { RegisteredNavigablePattern } from '@k8ordo/router';

export type SitePath = Exclude<
  Extract<RegisteredNavigablePattern, \`/:locale\${string}\`>,
  \`/:locale\${string}:\${string}\`
>;`;

export default function RouterTypedPathsPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'リンクのパターンやparamの書き間違いを、型エラーにできるようになります。ルート表から作った型は、自分のコードでも使えます。',
        en: 'Turn a misspelled pattern or param in a link into a type error. You can also use the types derived from the route table in your own code.',
      })}
      path="/:locale/router/typed-paths"
    >
      <DocSection
        id="params"
        title={text({ ja: 'paramの検査', en: 'Param checks' })}
      >
        <CodeBlock
          callouts={{
            2: text({
              ja: 'idが無いので型エラーになる',
              en: 'No id: a type error',
            }),
            3: text({
              ja: 'productIdはパターンに無いので型エラーになる',
              en: 'productId is not in the pattern: a type error',
            }),
          }}
          code={PARAMS}
          lang="ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`href`と`useParams`は、渡したパターンの文字列からparamの型を作ります。paramの渡し忘れや名前の書き間違いは型エラーになります。',
              en: '`href` and `useParams` derive the type of the params from the pattern string they are given. A missing or misspelled param is a type error.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="register"
        title={text({
          ja: 'ルート表の登録',
          en: 'Registering the route table',
        })}
      >
        <CodeBlock code={REGISTER} lang="ts" title="src/k8ordo-router.d.ts" />
        <CodeBlock
          callouts={{
            2: text({
              ja: '表に無いパターンなので型エラーになる',
              en: 'Not a pattern in the table: a type error',
            }),
          }}
          code={CHECKED}
          lang="ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'パターンは、`Register`に登録したルート表と照合します。登録が無いと、パターンを受け取るところがすべて型エラーになり、エラー文に`no route table is registered`と出ます。キーがリテラルでない表を登録しても、`is not a literal table`の型エラーになります。',
              en: 'Patterns are checked against the route table registered on `Register`. Without it, every place that takes a pattern is a type error that says `no route table is registered`. A table whose keys are not literal is a type error too, saying `is not a literal table`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '登録したあとに受け付けるパターンは、次のとおりです。',
              en: 'After registering, each API accepts these patterns:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`href`：リンク先にできるパターン',
              en: '`href`: the patterns a link can point at',
            }),
            text({
              ja: '`useParams`：表のパターン',
              en: '`useParams`: the patterns of the table',
            }),
            text({
              ja: '`useMatch`、`matchPath`：表のパターンと、その後ろに`/*`を付けたもの',
              en: '`useMatch`, `matchPath`: the patterns of the table, and those followed by `/*`',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '登録はアプリの中で1度だけ行います。ライブラリで登録すると、そのライブラリを使うすべてのアプリがその表で検査されてしまいます。',
              en: 'Register once, in the application. A library that registered would have every application that uses it checked against its table.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/state`の`href`は、この`href`が返したURLに状態を載せます。パターンの検査はここで済むので、`@k8ordo/state`に登録するものはありません。書き方は`@k8ordo/state`の',
              en: '`href` of `@k8ordo/state` puts its state on the URL this `href` returned. The pattern is checked here, so there is nothing to register with `@k8ordo/state`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/state/links" />
          <Rich>
            {text({ ja: 'を見てください。', en: ' of `@k8ordo/state`.' })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/framework`では、この登録が`.k8ordo/register.gen.ts`に生成されます。自分では書きません。生成されるファイルは',
                en: 'Under `@k8ordo/framework`, this registration is generated into `.k8ordo/register.gen.ts`. Do not write it yourself. See ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/routing" />
            <Rich>
              {text({
                ja: 'を見てください。',
                en: ' for the generated files.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="types"
        title={text({
          ja: 'ルート表から作る型',
          en: 'Types derived from the table',
        })}
      >
        <CodeBlock code={SITE_PATH} lang="ts" title="src/links.ts" />
        <p>
          <Rich>
            {text({
              ja: '上の`SitePath`は、このサイトで使っている型です。リンク先にできるパターンのうち、`/:locale`で始まり、ロケールのほかにparamを持たないものに絞っています。ナビゲーションのデータに書いたページが表に無ければ、型エラーになります。',
              en: 'The `SitePath` above is the one this site uses: the patterns a link can point at that start with `/:locale` and have no param besides the locale. If the navigation data names a page missing from the table, it is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '登録した表から作られる型は、次の4つです。',
              en: 'Four types are derived from the registered table.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`RegisteredPattern`：表のすべてのページのパターン（`/*`のパターンも含む）',
              en: '`RegisteredPattern`: the pattern of every page in the table, `/*` patterns included',
            }),
            text({
              ja: '`RegisteredNavigablePattern`：リンク先にできるパターン（`/*`を含むものを除く）',
              en: '`RegisteredNavigablePattern`: the patterns a link can point at, without those containing `/*`',
            }),
            text({
              ja: '`RegisteredParams<P>`：パターン`P`へのリンクが受け取るparamの型',
              en: '`RegisteredParams<P>`: the type of the params a link to pattern `P` takes',
            }),
            text({
              ja: '`RegisteredPageParams<P>`：パターン`P`のページが受け取るparamの型',
              en: '`RegisteredPageParams<P>`: the type of the params the page at pattern `P` receives',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '登録の前は、はじめの2つはどのパターンも受け付けません。',
              en: 'Before registering, the first two accept no pattern.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/framework`では、`params`を書いたページへのリンクとそのページは、paramを宣言が読む値の型で扱います。詳しくは',
                en: 'Under `@k8ordo/framework`, links to a page with a `params`, and the page itself, take its params as the type the declaration reads. See ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/params" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>
    </DocPage>
  );
}
