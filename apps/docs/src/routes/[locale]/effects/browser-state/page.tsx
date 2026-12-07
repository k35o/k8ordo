import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const BROWSER_ONLY = `'use client';

import { use } from 'react';
import { browser } from 'react-dom';

export function BaselineNotice() {
  use(browser('the notice depends on what this browser supports'));
  return supportsBaseline() ? null : (
    <p>Your browser is out of date.</p>
  );
}`;

const BROWSER_ONLY_USE = `<Suspense fallback={null}>
  <BaselineNotice />
</Suspense>`;

const ONLINE = `const online = useOnline();

return online ? null : <p>You are offline.</p>;`;

const FULLSCREEN = `const [fullscreen, setFullscreen] = useFullscreen();

<button
  onClick={() => {
    void setFullscreen(!fullscreen);
  }}
  type="button"
>
  {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
</button>;`;

const SCROLL = `import { useScrollDirection } from '@k8ordo/effects';

export const useHidesOnScroll = () =>
  useScrollDirection({ threshold: 64 }) === 'down';`;

export default function EffectsBrowserStatePage() {
  return (
    <DocPage
      introduction={text({
        ja: '3つのフックで、ネットワークと全画面、スクロールの向きを読めるようになります。どのフックも、ハイドレーションの描画ではサーバーと同じ値を返します。',
        en: 'Three hooks read the network, fullscreen and the scroll direction. Each returns the server’s value in the hydration render.',
      })}
      path="/:locale/effects/browser-state"
    >
      <DocSection
        id="server"
        title={text({ ja: 'サーバーでの値', en: 'Values on the server' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'サーバーには訪問者のブラウザが無いので、3つのフックはサーバーで次の値を返します。',
              en: 'The server has no visitor’s browser to read, so on the server the three hooks return:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({ ja: '`useOnline()`：`true`', en: '`useOnline()`: `true`' }),
            text({
              ja: '`useFullscreen()`の値：`false`',
              en: 'the value of `useFullscreen()`: `false`',
            }),
            text({
              ja: '`useScrollDirection()`：`null`',
              en: '`useScrollDirection()`: `null`',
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
              ja: 'ブラウザでも、サーバーのHTMLをハイドレーションする描画ではこの値を返します。ブラウザの値に変わるのは、そのすぐあとの描画です。そのため、ハイドレーションの食い違いは起きません。',
              en: 'In the browser, the render that hydrates the server’s HTML returns them too, and the browser’s value arrives in the render right after. Hydration never mismatches.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションのあとにブラウザがマウントしたコンポーネントは、最初の描画からブラウザの値を読みます。',
              en: 'A component the browser mounts after hydration reads the browser’s value from its first render.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="browser-only"
        title={text({
          ja: 'ブラウザだけのサブツリー',
          en: 'A browser-only subtree',
        })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: 'サーバーはここで止まる',
              en: 'The server stops here',
            }),
          }}
          code={BROWSER_ONLY}
          lang="tsx"
          marks={{ 7: 'highlight' }}
          title="src/components/baseline-notice.tsx"
        />
        <CodeBlock code={BROWSER_ONLY_USE} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでしか描画できない部分は、ブラウザだけで描画します。このパッケージには、ハイドレーションが済んだかどうかを返すフックはありません。',
              en: 'A part only the browser can render renders in the browser alone. This package has no hook that says whether hydration has happened.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`react-dom`の`browser()`を`use()`に渡すと、サーバーはいちばん近い`<Suspense>`のfallbackをHTMLに書きます。コンポーネントの中身はブラウザでだけ描画されるので、`mounted`のようなフラグは要りません。',
              en: 'Pass `browser()` from `react-dom` to `use()`, and the server writes the nearest `<Suspense>` fallback into its HTML. The component renders in the browser alone, with no `mounted` flag.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーのHTMLを出してから、ハイドレーションのあとに描き替えると、レイアウトがずれます。ブラウザでしか分からない値は、それを読むフックがサーバーでの値を持ちます。配色の推測は、`@k8ordo/color-scheme`のフックが持ちます。',
              en: 'Rendering the server’s HTML and then something else once hydrated shifts the layout. A value only the browser knows comes from the hook that reads it, which has its own value for the server. The colour scheme’s guess comes from `@k8ordo/color-scheme`’s hook.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="online"
        title={text({ ja: 'ネットワーク', en: 'Network' })}
      >
        <CodeBlock code={ONLINE} lang="tsx" title="offline-notice.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`useOnline()`は`navigator.onLine`の値を返し、`online`と`offline`のイベントで更新します。サーバーは訪問者の回線を知らないので、`true`として描画します。',
              en: '`useOnline()` returns `navigator.onLine` and updates on the `online` and `offline` events. The server cannot know the visitor’s connection, so it renders `true`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="fullscreen"
        title={text({ ja: '全画面', en: 'Fullscreen' })}
      >
        <CodeBlock
          code={FULLSCREEN}
          lang="tsx"
          marks={{ 5: 'highlight' }}
          title="fullscreen-button.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '値は、いずれかの要素が全画面かどうかです。`setFullscreen(true)`はページ全体（`<html>`）を全画面にし、`setFullscreen(false)`は全画面を終えます。',
              en: 'The value is whether any element is fullscreen. `setFullscreen(true)` puts the whole page (`<html>`) fullscreen, and `setFullscreen(false)` leaves.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`setFullscreen`はブラウザのPromiseを返します。クリックやキー入力の外で呼ぶと、ブラウザが拒んでPromiseはrejectされます。イベントハンドラから呼び、拒まれたときにできることがあればrejectを処理します。',
              en: '`setFullscreen` returns the browser’s promise, which rejects when the browser refuses, as it does outside a click or a key press. Call it from an event handler, and handle the rejection if you can do anything about it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '1つの要素だけを全画面にするときは、ハンドラでその要素の`requestFullscreen()`を呼びます。そのときも値は追従します。',
              en: 'To put one element fullscreen, call its `requestFullscreen()` in the handler. The value follows either way.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="scroll"
        title={text({ ja: 'スクロールの向き', en: 'Scroll direction' })}
      >
        <CodeBlock
          code={SCROLL}
          lang="ts"
          marks={{ 4: 'highlight' }}
          title="src/lib/hides-on-scroll.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "`'down'`か`'up'`を返し、ページがまだスクロールしていなければ`null`を返します。見るのはページ全体の縦のスクロール（`window.scrollY`）だけです。",
              en: "It returns `'down'`, `'up'`, or `null` until the page has scrolled. Only the page’s vertical scroll (`window.scrollY`) counts.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "ページの先頭から`threshold`ピクセル以内で下へスクロールしても、向きは変わりません。下へのスクロールで隠れるバーも、ページの先頭では表示されたままです。上へのスクロールは、どこでも`'up'`になります。",
              en: "Scrolling down within `threshold` pixels of the top leaves the direction as it was, so a bar that hides on the way down stays at the top of the page. Scrolling up turns it `'up'` anywhere.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じ`threshold`で呼んだコンポーネントは、1つの記録を読みます。ヘッダーとドックの判断は食い違わず、あとからマウントしたコンポーネントもいまの向きを読みます。同じ値を2か所で使うなら、上のように自分のフックにまとめます。',
              en: 'Every component that asks with the same `threshold` reads one record, so a header and a dock never disagree, and one mounted later reads the direction the others see. To use one threshold in two places, put the call in a hook of your own, as above.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
