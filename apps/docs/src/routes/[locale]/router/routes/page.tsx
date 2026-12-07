import { text } from '@k8ordo/i18n';
import { Code } from '@k8ordo/ui';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

import styles from '../../../../styles/pages/router/routes.module.css';

const SHAPE = `export const routes = defineRoutes({
  '/': Home,
  '/products': {
    layout: ProductsLayout,
    children: {
      '/': ProductList,
      '/:id': ProductPage,
    },
  },
});`;

const PARAM = `const routes = defineRoutes({ '/products/:id': ProductPage });

routes.match('/products/42')?.params; // { id: '42' }
routes.match('/products/a%2Fb')?.params; // { id: 'a/b' }
routes.match('/products/a/b'); // null
routes.match('/products/'); // null`;

const REST = `const routes = defineRoutes({
  '/files': FileIndex,
  '/files/:path+': FilePage,
});

routes.match('/files/a/b')?.params; // { path: ['a', 'b'] }
routes.match('/files/a%2Fb/c')?.params; // { path: ['a/b', 'c'] }
routes.match('/files')?.pattern; // '/files'`;

const REST_LINK = `href('/files/:path+', { path: ['a/b', 'c'] }); // '/files/a%2Fb/c'`;

const WILDCARD = `const routes = defineRoutes({
  '/': Home,
  '/products/:id': ProductPage,
  '/*': NotFound,
});

routes.match('/products/42/reviews')?.pattern; // '/*'
routes.match('/no/such/page')?.pattern; // '/*'`;

const GROUP = `export const routes = defineRoutes({
  '/(marketing)': {
    layout: MarketingLayout,
    children: {
      '/': Home,
      '/pricing': Pricing,
    },
  },
  '/(docs)': {
    layout: DocsLayout,
    children: { '/guide': Guide },
  },
});`;

const ORDER_WRONG = `defineRoutes({
  '/products/:id': ProductPage,
  '/products/new': NewProduct,
});`;

const ORDER_RIGHT = `defineRoutes({
  '/products/new': NewProduct,
  '/products/:id': ProductPage,
});`;

type Refused = { label: string; error: string };

export default function RouterRoutesPage() {
  const refused: readonly Refused[] = [
    {
      label: text({
        ja: '`/`で始まらないキー',
        en: 'A key that does not start with `/`',
      }),
      error: 'defineRoutes: route pattern "products" must start with "/"',
    },
    {
      label: text({
        ja: 'グループの形になっていない括弧（`/(admin)/new`など）',
        en: 'Parentheses that are not exactly a group, such as `/(admin)/new`',
      }),
      error:
        'defineRoutes: route group "/(admin)/new" must be "/(name)" and nothing else — a regular expression is not part of the grammar',
    },
    {
      label: text({
        ja: '`children`を持たないグループ',
        en: 'A group without `children`',
      }),
      error: 'defineRoutes: route group "/(oops)" must have children',
    },
    {
      label: text({
        ja: '同じパターンの2度目の宣言（入れ子の位置が違っても数えます）',
        en: 'The same pattern declared twice, wherever the copies nest',
      }),
      error: 'defineRoutes: route pattern "/x" is declared twice',
    },
    {
      label: text({
        ja: 'ここまでの書き方に無い区間（`/:id?`、`/files/:path*`、`/foo-:bar`、`/files/*.pdf`など）',
        en: 'A segment none of the forms above spells, such as `/:id?`, `/files/:path*`, `/foo-:bar` or `/files/*.pdf`',
      }),
      error:
        'defineRoutes: route pattern "/:id?" has the segment ":id?", which is not part of the grammar — a segment is a literal holding none of : * ? + { } ( ) \\, a ":name", or — last — a ":name+" or a "*"',
    },
    {
      label: text({
        ja: 'パターンの最後以外に置いた`:name+`と`*`（枝のキーの最後でも、子のキーが後ろに続けば最後ではありません）',
        en: 'A `:name+` or a `*` anywhere but at the end of the full pattern, including at the end of a branch’s key that its children continue',
      }),
      error:
        'defineRoutes: route pattern "/files/:path+/edit" puts ":path+" before the end — a rest param must be the last segment',
    },
    {
      label: text({
        ja: '空の区間（`/a//b`、`/a/`）',
        en: 'An empty segment, as in `/a//b` or `/a/`',
      }),
      error: 'defineRoutes: route pattern "/a/" has an empty segment — …',
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: '`defineRoutes`でルート表を書き、どのパスがどのページになるかを決められるようになります。',
        en: 'Write the route table with `defineRoutes` and decide which page each path becomes.',
      })}
      path="/:locale/router/routes"
    >
      <DocSection
        id="shape"
        title={text({ ja: 'ページとレイアウト', en: 'Pages and layouts' })}
      >
        <CodeBlock
          code={SHAPE}
          lang="ts"
          marks={{ 4: 'highlight', 5: 'highlight' }}
          title="src/routes.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ルート表の値は、ページのコンポーネントか、`children`を持つオブジェクトです。オブジェクトは下のページをまとめ、`layout`があればそのコンポーネントで包みます。',
              en: 'A value in the route table is either a page component or an object with `children`. The object groups the pages below it and wraps them in its `layout` when it has one.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`children`のキーは、親のパターンに続けて読みます。`/:id`は`/products/:id`のページで、`/`は`/products`のページです。`/products/42`を開くと、`ProductsLayout`の`<Outlet />`の位置に`ProductPage`が表示されます。',
              en: 'A key in `children` continues the parent’s pattern: `/:id` is the page at `/products/:id`, and `/` is the page at `/products`. At `/products/42`, `ProductPage` renders where `ProductsLayout` places its `<Outlet />`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'オブジェクトは入れ子にでき、レイアウトも外側から順に入れ子になります。末尾のスラッシュは無いものとして照合するので、`/products/`は`/products`と同じページです。',
              en: 'Objects nest, and their layouts nest with them from the outside in. A trailing slash is ignored when matching, so `/products/` is the same page as `/products`.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'オブジェクトには`error`と`loading`も書けます。書き方は',
                en: 'The object can also hold `error` and `loading`. See ',
              })}
            </Rich>
            <PageLink path="/:locale/router/boundaries" />
            <Rich>
              {text({ ja: 'を見てください。', en: ' for how to write them.' })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="param"
        title={text({ ja: 'パスのparam', en: 'Path params' })}
      >
        <CodeBlock code={PARAM} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`:name`の区間は、パスのその位置にある文字列を受け取ります。受け取るのは空でない1区間だけで、`/`をまたぎません。値はデコードされるので、`%2F`は`/`に戻ります。',
              en: 'A `:name` segment takes the string at that position in the path: exactly one non-empty segment, never across a `/`. The value is decoded, so `%2F` comes back as `/`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'paramの型はパターンの文字列から決まります。`/:locale/products/:id`なら`{ locale: string; id: string }`です。',
              en: 'The type of the params comes from the pattern string. `/:locale/products/:id` gives `{ locale: string; id: string }`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`match`は、`<Router>`が内部で行う照合をそのまま呼ぶ関数です。ブラウザが無くても動くので、パスがどのページになるかをこうして確かめられます。',
              en: '`match` is the same matching `<Router>` performs, as a plain function. It needs no browser, so it is a quick way to check which page a path becomes.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="rest" title={text({ ja: '`:name+`', en: '`:name+`' })}>
        <CodeBlock code={REST} lang="ts" marks={{ 3: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`:name+`の区間は、パスのその位置から後ろの区間をすべて受け取ります。パターンの最後に書きます。値は区間の配列で、区間ごとにデコードされます。',
              en: 'A `:name+` segment takes every segment of the path from its position on. It goes at the end of a pattern. The value is an array of segments, each decoded on its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '受け取る区間は1つ以上です。`/files`は`/files/:path+`に合わないので、`/files`のページは別のパターンで書きます。',
              en: 'It takes one segment or more. `/files` does not match `/files/:path+`, so the page at `/files` is a pattern of its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'paramの型は`readonly string[]`です。`:name`が受け取る1区間のパスにも合うので、`/files/:id`と並べるときは`/files/:id`を先に書きます。',
              en: 'The type of the param is `readonly string[]`. It also matches the one-segment path a `:name` takes, so beside `/files/:id`, write `/files/:id` first.',
            })}
          </Rich>
        </p>
        <CodeBlock code={REST_LINK} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`href`には同じ配列を渡します。区間ごとにエスケープして`/`でつなぎます。空の配列と空文字の区間は`TypeError`になります。',
              en: '`href` takes the same array, escapes each segment and joins them with `/`. An empty array or an empty segment throws a `TypeError`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="wildcard" title={text({ ja: '`/*`', en: '`/*`' })}>
        <CodeBlock code={WILDCARD} lang="ts" marks={{ 4: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`/*`は、それより前のどのパターンにも合わなかったパスに合います。`:name`と違って区間の数を問いません。`/*`に合った部分は`params`に入りません。',
              en: '`/*` takes every path no pattern above it matched. Unlike `:name`, it takes any number of segments. What it takes does not become a param.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products/*`のように前に区間を付けて書くと、`/products`より下のパスだけに合います。`/products`そのものには合いません。',
              en: 'Written after a prefix, as in `/products/*`, it matches only the paths below `/products`, not `/products` itself.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/*`は照合のためのパターンで、リンク先にはなりません。`href`に渡すと、実行時に`TypeError`になります（`href: "/*" is a wildcard, which matches pathnames but names none`）。',
              en: '`/*` is a pattern to match, not one to link to. Passed to `href`, it throws a `TypeError` at runtime (`href: "/*" is a wildcard, which matches pathnames but names none`).',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '表の最後に`/*`を置くときは、ファイルへのリンクに`download`属性を付けます。詳しくは',
                en: 'With `/*` at the end of the table, give a link to a file the `download` attribute. See ',
              })}
            </Rich>
            <PageLink path="/:locale/router/links" />
            <Rich>
              {text({ ja: 'を見てください。', en: ' for the details.' })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="group" title={text({ ja: 'グループ', en: 'Groups' })}>
        <CodeBlock
          code={GROUP}
          lang="ts"
          marks={{ 2: 'highlight', 9: 'highlight' }}
          title="src/routes.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`/(name)`のキーはグループです。下のページをレイアウトで包みますが、パスには何も足しません。`/pricing`は`MarketingLayout`の中に、`/guide`は`DocsLayout`の中に表示されます。',
              en: 'A `/(name)` key is a group. It wraps the pages below it in a layout but adds nothing to the path: `/pricing` renders inside `MarketingLayout` and `/guide` inside `DocsLayout`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'グループは、同じ深さにある2つのまとまりに別々のレイアウトを付けるときに使います。1つのオブジェクトに`/`のキーは1度しか書けないので、`/`のオブジェクトを2つ並べられません。',
              en: 'Use a group when two sets of pages at the same depth need different layouts. An object can hold the `/` key only once, so two `/` objects cannot sit side by side.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="order"
        title={text({ ja: '照合の順序', en: 'Match order' })}
      >
        <CodeBlock
          callouts={{
            3: text({
              ja: 'このパターンが選ばれることはない',
              en: 'This pattern is never chosen',
            }),
          }}
          code={ORDER_WRONG}
          lang="ts"
        />
        <p>
          <Rich>
            {text({
              ja: "照合は表を上から順にたどり、最初に合ったパターンを選びます。具体的なパターンを優先する規則は無く、書いた順がそのまま優先順位です。この順では`/products/new`も`/products/:id`に合い、`id`が`'new'`の`ProductPage`が表示されます。",
              en: "Matching walks the table from the top and takes the first pattern that fits. No rule prefers the more specific pattern: the order you wrote is the precedence. In this order, `/products/new` matches `/products/:id` too, so `ProductPage` renders with `id` set to `'new'`.",
            })}
          </Rich>
        </p>
        <CodeBlock code={ORDER_RIGHT} lang="ts" marks={{ 2: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '決まった区間のパターンを先に書けば、`/products/new`は`NewProduct`になります。`/*`を最後に置くのも同じ理由です。',
              en: 'Write the literal pattern first, and `/products/new` becomes `NewProduct`. `/*` goes last for the same reason.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="unmatched"
        title={text({ ja: '表に無いパス', en: 'Paths outside the table' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`/*`を置かない表では、どのパターンにも合わないパスがあります。`<Router>`はそのパスへの移動を処理しません。ブラウザが通常どおりページを読み込み、サーバーが返す404が表示されます。',
              en: 'A table without `/*` leaves some paths unmatched. `<Router>` does not handle navigation to such a path, so the browser loads the page normally and shows the server’s 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '表に無いパスでアプリを開いたとき、`<Router>`は何も表示しません。',
              en: 'When the app opens at a path outside the table, `<Router>` renders nothing.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="refused"
        title={text({ ja: '拒まれる書き方', en: 'Rejected patterns' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ルート表は、`defineRoutes`を呼んだ時点で検査されます。書き間違いはアプリを起動したときに分かります。エラーはどれも`defineRoutes:`で始まる`TypeError`です。',
              en: 'The route table is checked when `defineRoutes` runs, so a mistake shows up as soon as the app starts. Every error is a `TypeError` starting with `defineRoutes:`.',
            })}
          </Rich>
        </p>
        <ul>
          {refused.map((item) => (
            <li key={item.label}>
              <Rich>{item.label}</Rich>
              <span className={styles.error}>
                <Code>{item.error}</Code>
              </span>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '`URLPattern`はこのページの書き方より多くの書き方を読みます。けれども、paramの型とリンクはこのページの書き方だけを前提にしているので、それ以外の書き方では型と照合の結果が食い違います。`/:id?`の型は`{ "id?": string }`ですが、照合の結果は`{ id }`です。括弧を拒むのは、`URLPattern`が`(…)`を正規表現として読むからです。`children`の無いグループは、親の`/`のページの2度目の宣言になります。',
              en: '`URLPattern` reads more than the forms on this page, but the param types and links assume these forms alone, so any other spelling makes the types and the matching disagree: `/:id?` types as `{ "id?": string }` and matches as `{ id }`. Parentheses are refused because `URLPattern` reads `(…)` as a regular expression. A group without `children` would declare its parent’s `/` page a second time.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
