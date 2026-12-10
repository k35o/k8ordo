import { text } from '@k8ordo/i18n';

import { Caution } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const FRAMEWORK_SEARCH = `import type { PageProps } from '@k8ordo/framework';

import { listState } from '../../state';

export const search = listState.url;

export default function Products({
  search: { q, page },
}: PageProps<'/products'>) {
  return <ProductList page={page} query={q} />;
}`;

const SEED_LAYOUT = `import { StateSeed } from '@k8ordo/state';
import { cookies } from 'next/headers';

export default async function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja">
      <body>
        <StateSeed cookies={await cookies()}>{children}</StateSeed>
      </body>
    </html>
  );
}`;

const SEED_PAGE = `import { StateSeed } from '@k8ordo/state';

export default async function Page({
  searchParams,
}: PageProps<'/products'>) {
  return (
    <StateSeed search={await searchParams}>
      <ProductList />
    </StateSeed>
  );
}`;

const SERVER_READ = `import type { RouteContext } from '@k8ordo/framework';

import { listState } from '../../state';

export function GET({ request }: RouteContext<'/products.json'>) {
  const { searchParams } = new URL(request.url);
  const { q, page } = listState.parseUrl(searchParams);
  return Response.json(findProducts({ q, page }));
}`;

const SERVER_WRITE = `'use server';

import { cookies } from '@k8ordo/framework/server';

import { sidebarState } from '../state';

export async function toggleSidebar() {
  const { collapsed } = sidebarState.parseCookies(cookies());
  cookies().set(
    ...sidebarState.cookie({ collapsed: !collapsed }, cookies()),
  );
}`;

export default function StateServerPage() {
  return (
    <LearnPage
      introduction={text({
        ja: 'サーバーがレンダーする最初の画面から、URLのクエリやCookieに置いたユーザーの値を表示します。',
        en: 'Show the visitor’s values from the query and from cookies on the very first screen the server draws.',
      })}
      path="/:locale/state/server"
    >
      <LearnSection
        id="readable"
        title={text({
          ja: 'サーバーが読める値',
          en: 'What a server can read',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'サーバーがリクエストから読めるのは、URLのクエリとCookieだけです。`definePageState`の`url`に置いた値と、`defineCookieState`で保存した値は、最初の画面からユーザーの値で表示できます。',
              en: 'A server can read only the query and cookies from a request. Values under `url` of `definePageState` and values saved with `defineCookieState` can show the visitor’s values on the first screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`entry`と`hash`、localStorageとsessionStorage、メモリの値はサーバーに届きません。最初の画面はデフォルト値で、ハイドレーションの後にブラウザの値へ変わります。',
              en: '`entry` and `hash`, localStorage, sessionStorage and memory never reach a server. The first screen shows their defaults, and the browser’s values replace them after hydration.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="framework"
        title={text({
          ja: '`@k8ordo/framework`での使い方',
          en: 'With `@k8ordo/framework`',
        })}
      >
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'のserverモードでは、何も書かなくても、最初の画面がリクエストのクエリとCookieでレンダーされます。',
              en: '’s server mode draws the first screen with the request’s query and cookies, without any code.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードではリクエストが無いので、最初の画面はデフォルト値になり、ハイドレーションの後にユーザーの値へ変わります。',
              en: 'In static mode there is no request, so the first screen shows the defaults and the visitor’s values replace them after hydration.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={FRAMEWORK_SEARCH}
          lang="tsx"
          marks={[5, 8]}
          title="src/routes/products/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページで`search`をexportすると、クエリの値が宣言どおりの型で`search`のpropに入ります。',
              en: 'When a page exports `search`, the query’s values arrive in its `search` prop, typed as declared.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="seed"
        title={text({
          ja: 'ほかのフレームワークでの使い方',
          en: 'With other frameworks',
        })}
      >
        <CodeCard
          code={SEED_LAYOUT}
          lang="tsx"
          marks={[8]}
          title="app/layout.tsx"
        />
        <CodeCard
          code={SEED_PAGE}
          lang="tsx"
          marks={[7]}
          title="app/products/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Next.jsのApp Routerのようなほかのフレームワークでは、Server Componentに`StateSeed`を置いてリクエストを渡します。Cookieはレイアウトで、クエリはページで渡します。',
              en: 'In other frameworks such as the Next.js App Router, place `StateSeed` in a Server Component and hand it the request: the cookies in the layout, the query in the page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`StateSeed`がブラウザに渡すのは、クエリとstateが書いたCookieだけです。セッションのようなほかのCookieはHTMLに入りません。',
              en: '`StateSeed` passes the browser only the query and the cookies a state wrote. No other cookie, such as a session, gets into the HTML.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'Next.jsにはURLへの書き込みを横取りする仕組みが無いので、`url`の値はリンクとGETのフォームで変えます。',
                en: 'Next.js has nothing that intercepts writes to the URL, so change `url` values with links and GET forms there.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection
        id="server"
        title={text({
          ja: 'サーバーでの読み書き',
          en: 'Reading and writing on the server',
        })}
      >
        <CodeCard
          code={SERVER_READ}
          lang="ts"
          marks={[7]}
          title="src/routes/products.json/route.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server Componentや`route.ts`で値を使うときは、定義の`parseUrl`や`parseCookies`で読みます。ブラウザと同じく、宣言に合わない値はデフォルト値になります。',
              en: 'To use the values in a Server Component or a route handler, read them with the definition’s `parseUrl` or `parseCookies`. As in the browser, a value that does not fit becomes the default.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={SERVER_WRITE}
          lang="ts"
          marks={[9, 10]}
          title="src/lib/actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server ActionでCookieの値を変えるときは、定義の`cookie`が返す引数を、`cookies().set`のようなサーバーのCookieのAPIに渡します。変えない項目は、ユーザーが保存した値のまま残ります。',
              en: 'To change a cookie state from a Server Action, hand what the definition’s `cookie` returns to the server’s cookie API, such as `cookies().set`. The fields you do not change keep the visitor’s values.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
