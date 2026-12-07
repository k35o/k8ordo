import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const HEADER = `'use client';

import { useOnline, useScrollDirection } from '@k8ordo/effects';

export function Header() {
  const online = useOnline();
  const hidden = useScrollDirection({ threshold: 64 }) === 'down';

  return (
    <header data-hidden={hidden}>
      {online ? null : <p>You are offline.</p>}
    </header>
  );
}`;

const SHORTCUT = `'use client';

import { useWindowEvent } from '@k8ordo/effects';

export function SearchShortcut({ onOpen }: { onOpen: () => void }) {
  useWindowEvent('keydown', (event) => {
    if (event.key === '/') onOpen();
  });

  return null;
}`;

export default function EffectsGetStartedPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/effects`をインストールし、オフラインを知らせるヘッダーとキーボードのショートカットを作ります。ブラウザの値を読むフックと、`window`のイベントを受け取るフックを1つずつ使います。',
        en: 'Install `@k8ordo/effects`, then build a header that says when the visitor is offline and a keyboard shortcut: one hook that reads the browser, and one that listens to `window`.',
      })}
      path="/:locale/effects/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/effects" />
        <p>
          <Rich>
            {text({
              ja: "どのフックも`'use client'`のモジュールからexportしています。Client Componentから呼びます。",
              en: "Every hook is exported from a `'use client'` module. Call them from Client Components.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="header"
        title={text({ ja: 'ブラウザの値', en: 'Reading the browser' })}
      >
        <CodeBlock
          callouts={{
            6: text({
              ja: 'サーバーとハイドレーションの描画では`true`',
              en: '`true` on the server and while hydrating',
            }),
            7: text({
              ja: '先頭から64pxの間は下へのスクロールを数えない',
              en: 'Scrolling down within 64px of the top does not count',
            }),
          }}
          code={HEADER}
          lang="tsx"
          marks={{ 6: 'highlight', 7: 'highlight' }}
          title="src/components/header.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`useOnline()`は`navigator.onLine`を読み、`online`と`offline`のイベントで値を更新します。`useScrollDirection()`は、ページが最後にスクロールした向きを`'up'`か`'down'`で返します。",
              en: "`useOnline()` reads `navigator.onLine` and updates on the `online` and `offline` events. `useScrollDirection()` returns which way the page last scrolled, `'up'` or `'down'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーは訪問者の回線もスクロールも知らないので、サーバーとハイドレーションの描画では`true`と`null`を返します。ブラウザの値に変わるのは、そのすぐあとの描画からです。ハイドレーションの食い違いは起きません。',
              en: 'The server knows neither the visitor’s connection nor the scroll position, so the server render and the hydration render get `true` and `null`. The browser’s values arrive in the render right after, and hydration never mismatches.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのフックと、それぞれがサーバーで返す値は',
              en: 'The other value hooks, and what each returns on the server, are in ',
            })}
          </Rich>
          <PageLink path="/:locale/effects/browser-state" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="events"
        title={text({ ja: '`window`のイベント', en: 'Events on `window`' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: 'いまの`onOpen`を呼ぶ',
              en: 'Calls the current `onOpen`',
            }),
          }}
          code={SHORTCUT}
          lang="tsx"
          marks={{ 6: 'highlight', 7: 'highlight' }}
          title="src/components/search-shortcut.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`useWindowEvent`は、コンポーネントがマウントされている間だけ`window`にリスナーを登録します。`event`の型は、1つ目の引数の`'keydown'`に合わせて`KeyboardEvent`になります。",
              en: "`useWindowEvent` adds a listener to `window` while the component is mounted. The event is typed from the first argument: `'keydown'` gives a `KeyboardEvent`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '依存配列はありません。リスナーが呼ぶのはいつも最新の描画のハンドラなので、propsの`onOpen`が変わってもリスナーを登録し直しません。',
              en: 'There is no dependency array. The listener always calls the latest render’s handler, so a new `onOpen` prop never adds the listener again.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'フックを探す前に、Reactやブラウザにすでにある書き方を確かめてください。一覧は',
                en: 'Before reaching for a hook, check whether React or the browser already does it. The list is in ',
              })}
            </Rich>
            <PageLink path="/:locale/effects/instead" />
            <Rich>{text({ ja: 'にあります。', en: '.' })}</Rich>
          </p>
        </Note>
      </DocSection>
    </DocPage>
  );
}
