import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const CONFIG = `import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/docs/',
  plugins: [react()],
});`;

const LINKS = `href('/products'); // '/docs/products'
href('/'); // '/docs/'`;

const READ = `// at /docs/products
usePathname(); // '/products'`;

const HELPERS = `withBase('/products'); // '/docs/products'
withoutBase('/docs/products'); // '/products'
withoutBase('/docs'); // '/'
withoutBase('/elsewhere'); // null
withBase('/products', '/docs/'); // '/docs/products'`;

export default function RouterBasePage() {
  return (
    <DocPage
      introduction={text({
        ja: '`https://example.com/docs/`のように、アプリをベースパスの下で配信するときの書き方です。ルート表は`/`から書いたままで、ベースパスの付け外しはルーターが行います。',
        en: 'How to serve the app below a base path, such as `https://example.com/docs/`. The route table stays written from `/`, and the router adds and removes the base path.',
      })}
      path="/:locale/router/base"
    >
      <DocSection
        id="config"
        title={text({ ja: 'Viteの`base`', en: 'Vite’s `base`' })}
      >
        <CodeBlock
          code={CONFIG}
          lang="ts"
          marks={{ 5: 'highlight' }}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ベースパスはViteの`base`で指定します。ルーターは`import.meta.env.BASE_URL`からその値を読みます。',
              en: 'Set the base path with Vite’s `base`. The router reads it from `import.meta.env.BASE_URL`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ルート表は変えません。`/products`のページは、表では`/products`のままで、アドレスバーでは`/docs/products`になります。',
              en: 'The route table does not change. The `/products` page stays `/products` in the table and is `/docs/products` in the address bar.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="links"
        title={text({ ja: 'リンク先のURL', en: 'Link URLs' })}
      >
        <CodeBlock code={LINKS} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`href`は、作るURLの先頭にベースパスを付けます。そのため、戻り値の型はルート表のパスでなく`string`です。コードから移るときも、このURLを`navigation.navigate()`に渡します。',
              en: '`href` puts the base path in front of the URL it builds. So it returns a `string`, not a path in the route table. A navigation from code hands the same URL to `navigation.navigate()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`でベースパスが付くURLは、',
              en: 'Which URLs get the base path under `@k8ordo/framework` is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/deploy" />
          <Rich>{text({ ja: 'で説明しています。', en: '.' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/state`の`href`には、`href`が返したURLをそのまま渡します。状態を載せるだけで、ベースパスは足しません。詳しくは`@k8ordo/state`の',
              en: 'Hand the URL `href` returned to `@k8ordo/state`’s `href` as it is: that puts the state on it and adds no base path. See ',
            })}
          </Rich>
          <PageLink path="/:locale/state/links" />
          <Rich>
            {text({
              ja: 'を見てください。',
              en: ' in the `@k8ordo/state` guide.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="read"
        title={text({ ja: '読み取るパス', en: 'Paths you read' })}
      >
        <CodeBlock code={READ} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`usePathname`は、ベースパスを外したパスを返します。`/docs/products`を開いているとき、値は`/products`です。返ってきたパスは、ルート表のパターンとそのまま比べられます。',
              en: '`usePathname` returns the path without the base path: `/products` at `/docs/products`. What comes back compares directly with the route table’s patterns.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useMatch`と`<Router>`も、ベースパスを外したパスでルート表と照合します。',
              en: '`useMatch` and `<Router>` also match the route table against the path without the base path.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ベースパスの外のURLは、ルート表に何が書いてあっても`<Router>`は照合しません。ブラウザの通常の遷移になります。',
              en: '`<Router>` does not match a URL outside the base path, whatever the route table says. The browser navigates to it as usual.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="helpers"
        title={text({
          ja: '`withBase`と`withoutBase`',
          en: '`withBase` and `withoutBase`',
        })}
      >
        <CodeBlock
          callouts={{
            5: text({
              ja: 'Viteを通らないコードでは、2つ目の引数でベースパスを渡す',
              en: 'Code Vite does not process passes the base path as the second argument',
            }),
          }}
          code={HELPERS}
          lang="ts"
          marks={{ 5: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: '`withBase`と`withoutBase`は、ルーターが行う付け外しを自分のコードで使うための関数です。ルート表にあるURLは、`fetch()`で読むものも`href`で作ります。`withBase`を使うのは、`public/`のファイルのような表の外のパスだけです。`withoutBase`は、ベースパスの外のパスに`null`を返します。ベースパスそのもの（`/docs`）は、末尾のスラッシュが無くても`/`になります。',
              en: '`withBase` and `withoutBase` let your own code add and remove the base path the way the router does. A URL of the route table is built with `href`, one you `fetch()` included; `withBase` is only for a path outside the table, such as a file in `public/`. `withoutBase` returns `null` for a path outside the base path. The base path itself, `/docs`, becomes `/` with or without its trailing slash.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Viteを通らないコードには`import.meta.env`が無いので、ルーターはベースパスを読めません。',
              en: 'Code that Vite does not process has no `import.meta.env` to read the base path from.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`./`のような相対の`base`はパスを指していないので、どちらの関数も何も付け外ししません。',
              en: 'A relative `base` such as `./` names no path, so neither function adds or removes anything.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
