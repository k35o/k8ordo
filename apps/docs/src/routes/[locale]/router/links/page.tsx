import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const HREF = `href('/products'); // '/products'
href('/products/:id', { id: '42' }); // '/products/42'
href('/products/:id', { id: 42 }); // '/products/42'
href('/products/:id', { id: 'a/b' }); // '/products/a%2Fb'`;

const ANCHOR = `import { href } from '@k8ordo/router';

type Props = { id: string; name: string };

export function ProductCard({ id, name }: Props) {
  return <a href={href('/products/:id', { id })}>{name}</a>;
}`;

const NAVIGATE = `navigation.navigate(href('/products/:id', { id: '42' }));
navigation.navigate(href('/products'), { history: 'replace' });`;

const FINISHED = `import { href } from '@k8ordo/router';
import { useTransition } from 'react';

const isAbort = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError';

export function OpenButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();
  const open = () => {
    startTransition(async () => {
      try {
        await navigation.navigate(href('/products/:id', { id })).finished;
      } catch (error) {
        if (!isAbort(error)) throw error;
      }
    });
  };

  return (
    <button disabled={isPending} onClick={open} type="button">
      {isPending ? 'Opening…' : 'Open'}
    </button>
  );
}`;

const DOWNLOAD = `<a download href="/report.pdf">
  Download the report
</a>`;

export default function RouterLinksPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'ルート表のパターンから`href`でリンクのURLを作り、ふつうの`<a>`に渡します。ボタンを押したあとなど、コードからページを移るときは、同じURLを`navigation.navigate()`に渡します。',
        en: 'Build a link’s URL with `href` from a pattern in the route table and hand it to a plain `<a>`. To change pages from code, after a button press for instance, hand the same URL to `navigation.navigate()`.',
      })}
      path="/:locale/router/links"
    >
      <DocSection
        id="href"
        title={text({ ja: 'リンク先のURL', en: 'Link URLs' })}
      >
        <CodeBlock code={HREF} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`href`は、パターンとparamからURLの文字列を作ります。paramの無いパターンには、2つ目の引数を渡しません。',
              en: '`href` builds a URL string from a pattern and its params. A pattern without params takes no second argument.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'paramの値には、文字列のほかに数値と`bigint`と真偽値を渡せます。値は`encodeURIComponent`で符号化されるので、`/`を含む値もパスの1つの区間になります。',
              en: 'A param value is a string, a number, a `bigint` or a boolean. Values are encoded with `encodeURIComponent`, so one containing `/` still becomes a single path segment.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '返り値は、`<a>`の`href`属性にそのまま渡せます。アプリをベースパスの下で配信しているときは、ベースパスが先頭に付きます。詳しくは',
              en: 'The result goes straight into an `<a>`’s `href` attribute. When the app is served under a base path, the base path comes first. See ',
            })}
          </Rich>
          <PageLink path="/:locale/router/base" />
          <Rich>{see}</Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '型エラーを無視して呼ぶと、次の3つの場合に実行時に`href:`で始まる`TypeError`になります。',
                en: 'If a call gets past the type checks, it throws a `TypeError` starting with `href:` at run time in three cases:',
              })}
            </Rich>
          </p>
          <ul>
            {[
              text({
                ja: '`/*`を含むパターン：`is a wildcard, which matches pathnames but names none`',
                en: 'A pattern containing `/*`: `is a wildcard, which matches pathnames but names none`',
              }),
              text({
                ja: '値の無いparam：`needs a value for ":id"`',
                en: 'A param without a value: `needs a value for ":id"`',
              }),
              text({
                ja: 'オブジェクトなど、URLに書けない値：`has no URL spelling`',
                en: 'A value with no URL form, such as an object: `has no URL spelling`',
              }),
            ].map((item) => (
              <li key={item}>
                <Rich>{item}</Rich>
              </li>
            ))}
          </ul>
        </Note>
      </DocSection>

      <DocSection
        id="anchor"
        title={text({ ja: 'リンクの書き方', en: 'Writing a link' })}
      >
        <CodeBlock
          code={ANCHOR}
          lang="tsx"
          marks={{ 6: 'highlight' }}
          title="src/product-card.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'このルーターに`<Link>`コンポーネントはありません。`<a>`をクリックするとブラウザが`navigate`イベントを発火し、ルーターがそれを受け取ってページを切り替えます。パターンの検査は`href`が行うので、リンクは`<a>`のまま書きます。',
              en: 'This router has no `<Link>` component. Clicking an `<a>` fires the browser’s `navigate` event, and the router handles that event and changes the page. `href` checks the pattern, so links stay plain `<a>` elements.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのオリジンやルート表に無いパスへのリンクは、ブラウザがふつうに読み込みます（',
              en: 'A link to another origin, or to a path missing from the route table, is an ordinary page load (see ',
            })}
          </Rich>
          <PageLink path="/:locale/router/how-it-works" />
          <Rich>{text({ ja: '）。', en: ').' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '今開いているページへのリンクに印を付けるには、`useMatch`を使います。書き方は',
              en: 'To mark the link to the page that is open, use `useMatch`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/router/location" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="navigate"
        title={text({ ja: 'コードからの遷移', en: 'Navigation from code' })}
      >
        <CodeBlock code={NAVIGATE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'コードからページを移るときは、`href`で作ったURLをNavigation APIの`navigation.navigate()`に渡します。リンクと同じURLなので、ルーターもリンクと同じように扱います。別のURLへ移るときは履歴に新しいエントリを追加するので、ブラウザの戻るボタンで前のページに戻れます。移るための関数をルーターが別に持たないのは、`href`が型とベースパスをすでに受け持っていて、同じことの2つ目の書き方になるからです。',
              en: 'To change pages from code, hand a URL from `href` to the Navigation API’s `navigation.navigate()`. It is the same URL a link points at, and the router handles it the way it handles the link. Going to another URL adds a new history entry, so the browser’s back button returns to the previous page. The router has no function of its own for this: `href` already covers the types and the base path, and a second one would be a second way to write the same thing.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "今のエントリを置き換えるには、`navigation.navigate()`の2つ目の引数に`{ history: 'replace' }`を渡します。",
              en: "To replace the current entry instead, pass `{ history: 'replace' }` as `navigation.navigate()`’s second argument.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページを変えるのは`navigation.navigate(href(…))`、ページの中の状態だけを変えるのは`@k8ordo/state`の`update()`です。詳しくは',
              en: 'A page change is `navigation.navigate(href(…))`; a change of state within the page is `@k8ordo/state`’s `update()`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/state/url" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="one-way"
        title={text({ ja: 'URLの書き方', en: 'One way per URL' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'URLを扱う操作は、`@k8ordo/router`と`@k8ordo/state`と`@k8ordo/framework`のどれでも、書き方が操作ごとに1つです。',
              en: 'Each thing an application does with a URL has one way to write it, the same under `@k8ordo/router`, `@k8ordo/state` and `@k8ordo/framework`.',
            })}
          </Rich>
        </p>
        <table>
          <thead>
            <tr>
              <th>{text({ ja: 'すること', en: 'To' })}</th>
              <th>{text({ ja: '書き方', en: 'Write' })}</th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                to: text({ ja: 'ページへのリンク', en: 'Link to a page' }),
                write: '`href(pattern, params)`',
              },
              {
                to: text({
                  ja: 'ページへの状態つきのリンク',
                  en: 'Link to a page with its state',
                }),
                write: '`def.href(href(pattern, params), values)`',
              },
              {
                to: text({
                  ja: '今のページの状態だけを変えるリンク',
                  en: 'Link to the page itself with other state',
                }),
                write: "`def.href('', values)`",
              },
              {
                to: text({
                  ja: '表示中のページを調べる',
                  en: 'Ask which page is showing',
                }),
                write: text({
                  ja: 'Server Componentでは`matchPath(pattern, pathname)`、Client Componentでは`useMatch(pattern)`',
                  en: '`matchPath(pattern, pathname)` in a Server Component, `useMatch(pattern)` in a Client Component',
                }),
              },
              {
                to: text({
                  ja: 'コードからページを変える',
                  en: 'Change the page from code',
                }),
                write: '`navigation.navigate(href(pattern, params))`',
              },
              {
                to: text({ ja: '状態を変える', en: 'Change the state' }),
                write: '`update(values)`',
              },
              {
                to: text({
                  ja: 'ページの場所を恒久的に移す',
                  en: 'Move a page for good',
                }),
                write: text({
                  ja: '`redirect.ts`（`to`は表のパターン）',
                  en: '`redirect.ts`, its `to` a table pattern',
                }),
              },
              {
                to: text({
                  ja: 'Server Action、`guard.ts`、`route.ts`からリダイレクトする',
                  en: 'Redirect from a Server Action, a `guard.ts` or a `route.ts`',
                }),
                write: '`redirect(href(pattern, params))`',
              },
              {
                to: text({
                  ja: '表示中のページを別のロケールで開く',
                  en: 'Show the page on screen in another locale',
                }),
                write: '`withBase(locales.localize(pathname, locale))`',
              },
            ].map(({ to, write }) => (
              <tr key={to}>
                <td>
                  <Rich>{to}</Rich>
                </td>
                <td>
                  <Rich>{write}</Rich>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <Rich>
            {text({
              ja: '最後の行だけは、パターンでなく`pathname`からURLを作ります。ほかの場面では、`pathname`と`href()`を比べたりつないだりしません。`pathname`はViteの`base`を含まず、`href()`は含むからです。',
              en: 'The last row is the one URL built from a pathname rather than a pattern. Nowhere else compare or combine `pathname` and `href()`: `pathname` leaves Vite’s `base` out, and `href()` includes it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`[locale]`のアプリでは、ロケールを束ねた`href`を置いたモジュールからだけ`href`をimportします。ルーターの`href`も同じ名前で、型検査も通ってしまいます。束ね方は',
              en: 'In a `[locale]` application, import `href` only from the module that binds the locale: the router’s own `href` has the same name and type-checks too. For binding it, see ',
            })}
          </Rich>
          <PageLink path="/:locale/router/bind-params" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="finished"
        title={text({ ja: '`finished`の待ち方', en: 'Awaiting `finished`' })}
      >
        <CodeBlock
          code={FINISHED}
          lang="tsx"
          marks={{ 12: 'highlight' }}
          title="src/open-button.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`navigation.navigate()`は`{ committed, finished }`を返します。ルーターがインターセプトしたページの変更では、`finished`は新しいページが画面に表示されたときに解決します。',
              en: '`navigation.navigate()` returns `{ committed, finished }`. For a page change the router intercepts, `finished` resolves once the new page is on screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useTransition`のアクションの中で`finished`を待つと、ページが表示されるまで`isPending`が`true`になります。',
              en: 'Await `finished` inside a `useTransition` action, and `isPending` is `true` until the page is on screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '待っている間に別のナビゲーションが始まると、`finished`は`AbortError`という名前の`DOMException`でrejectします。例のように中断だけを無視して、ほかのエラーは`throw`し直します。',
              en: 'If another navigation starts while you wait, `finished` rejects with a `DOMException` named `AbortError`. As in the example, ignore the abort and rethrow anything else.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="download"
        title={text({ ja: 'ファイルへのリンク', en: 'File links' })}
      >
        <CodeBlock code={DOWNLOAD} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'ルート表の最後に`/*`を置くと、表はどのパスにも一致します。ホストが配信するファイルへのリンクもルーターが扱うので、`/report.pdf`を開くとファイルでなく`/*`のページが描画されます。',
              en: 'With `/*` at the end of the route table, the table matches every path. The router then handles a link to a file the host serves too, so opening `/report.pdf` renders the `/*` page instead of the file.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`download`属性を付けると、`navigate`イベントの`downloadRequest`が`null`でなくなります。ルーターはこのイベントを扱わないので、ファイルがそのまま保存されます。',
              en: 'With the `download` attribute, the `navigate` event’s `downloadRequest` is no longer `null`. The router does not handle that event, so the file is saved as is.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`@k8ordo/framework`の下でも、`download`を付けると読み込み直しの往復を省けます。詳しくは',
                en: 'Under `@k8ordo/framework`, `download` also saves a reload. See ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/deploy" />
            <Rich>{see}</Rich>
          </p>
        </Note>
      </DocSection>
    </DocPage>
  );
}
