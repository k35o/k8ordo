import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const TITLE = `export function TalkPage({ talk }: { talk: Talk }) {
  return (
    <article>
      <title>{talk.title}</title>
      <meta content={talk.summary} name="description" />
      <h1>{talk.title}</h1>
    </article>
  );
}`;

const COMPUTED = `const visible = todos.filter((todo) => showDone || !todo.done);`;

const DATA_SERVER = `import { Suspense } from 'react';

import { getComments } from '../lib/comments';
import { Comments } from './comments';

export function Talk({ slug }: { slug: string }) {
  return (
    <Suspense fallback={<p>Loading comments…</p>}>
      <Comments comments={getComments(slug)} />
    </Suspense>
  );
}`;

const DATA_CLIENT = `'use client';

import { use } from 'react';

type Props = { comments: Promise<Comment[]> };

export function Comments({ comments }: Props) {
  return <CommentList items={use(comments)} />;
}`;

const ACTION = `const [error, action, isPending] = useActionState(subscribe, null);

<form action={action}>
  <input name="email" type="email" />
  <button disabled={isPending} type="submit">
    Subscribe
  </button>
  {error}
</form>;`;

const LAYOUT = `.sidebar {
  display: none;

  @media (width >= 48rem) {
    display: block;
  }
}

.card {
  container-type: inline-size;
}

@container (inline-size >= 30rem) {
  .body {
    display: grid;
    grid-template-columns: 1fr 2fr;
  }
}`;

const POPOVER = `<button popoverTarget="menu" type="button">
  Menu
</button>
<div id="menu" popover="auto">
  <MenuItems />
</div>`;

export default function EffectsInsteadPage() {
  const see = text({ ja: 'にあります。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`useEffect`を書く前に、Reactやブラウザ、ほかのパッケージにある書き方を確かめられます。このパッケージにフックが無いものは、ここに挙げた書き方で書きます。',
        en: 'Before writing a `useEffect`, check what React, the browser or another package already does. What this package has no hook for is written one of these ways.',
      })}
      path="/:locale/effects/instead"
    >
      <DocSection
        id="react"
        title={text({ ja: 'Reactにある書き方', en: 'What React does' })}
      >
        <DocSubsection
          id="title"
          title={text({
            ja: '`<title>`と`<meta>`',
            en: '`<title>` and `<meta>`',
          })}
        >
          <CodeBlock
            code={TITLE}
            lang="tsx"
            marks={{ 4: 'highlight', 5: 'highlight' }}
            title="src/components/talk-page.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'ドキュメントのタイトルや`<meta>`は、コンポーネントの中にそのまま書きます。React 19は、これらを`<head>`へ移して描画します。',
                en: 'Write the document’s title or a `<meta>` inside the component. React 19 hoists them into `<head>`.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="computed"
          title={text({ ja: '計算できる値', en: 'Computed values' })}
        >
          <CodeBlock code={COMPUTED} lang="tsx" title="todo-list.tsx" />
          <p>
            <Rich>
              {text({
                ja: 'propsやstateから計算できる値は、描画の中で計算します。effectでstateにコピーしません。',
                en: 'A value computed from props or state is computed during render, not copied into state by an effect.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="handler"
          title={text({ ja: '操作への応答', en: 'Responding to the visitor' })}
        >
          <p>
            <Rich>
              {text({
                ja: '訪問者が何かしたときの処理は、そのイベントハンドラに書きます。変えたstateにeffectで反応させる必要はありません。',
                en: 'Something to do because the visitor did something goes in the event handler, not in an effect that reacts to the state it set.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="data"
          title={text({ ja: 'サーバーのデータ', en: 'Data from the server' })}
        >
          <CodeBlock
            code={DATA_SERVER}
            lang="tsx"
            marks={{ 9: 'highlight' }}
            title="src/components/talk.tsx"
          />
          <CodeBlock
            code={DATA_CLIENT}
            lang="tsx"
            marks={{ 8: 'highlight' }}
            title="src/components/comments.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'サーバーで読めるデータは、Server Componentで読み込みを始め、Promiseのままpropsで渡します。Client Componentは`use()`で読みます。',
                en: 'Data the server can read starts loading in a Server Component, which passes the promise down as a prop. The Client Component reads it with `use()`.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="action"
          title={text({ ja: 'サーバーでの変更', en: 'Changes on the server' })}
        >
          <CodeBlock
            code={ACTION}
            lang="tsx"
            marks={{ 1: 'highlight', 3: 'highlight' }}
            title="subscribe-form.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'サーバーでの変更はActionで書きます。Server Functionを`useActionState`か`useTransition`で呼べば、送信中の状態と結果はReactが持ちます。',
                en: 'A change on the server is an Action: a Server Function called through `useActionState` or `useTransition`, which hold the pending state and the result.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="error"
          title={text({ ja: '描画のエラー', en: 'Render errors' })}
        >
          <p>
            <Rich>
              {text({
                ja: '描画のエラーはエラーバウンダリで受け取ります。報告するだけなら、ルートの`onCaughtError`と`onUncaughtError`に書きます。',
                en: 'A render error is caught by an error boundary. To report it, use the root’s `onCaughtError` and `onUncaughtError`.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="effect-event"
          title={text({ ja: '自分で書くeffect', en: 'An effect of your own' })}
        >
          <p>
            <Rich>
              {text({
                ja: 'それでもeffectを書くなら、最新のpropsは`useEffectEvent`で読みます。その前に、このパッケージのフックのどれかがそのeffectにあたらないか確かめてください。',
                en: 'If you still write an effect, read the latest props with `useEffectEvent`. First, though, check whether one of this package’s hooks is that effect.',
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="platform"
        title={text({
          ja: 'ブラウザにある書き方',
          en: 'What the platform does',
        })}
      >
        <DocSubsection
          id="element"
          title={text({
            ja: '要素のイベントとObserver',
            en: 'Element events and observers',
          })}
        >
          <p>
            <Rich>
              {text({
                ja: '要素のイベントは`on*`のpropで、Observerはref callbackで書きます。書き方は',
                en: 'An element’s events go in its `on*` props, and observers in a ref callback. Both are shown in ',
              })}
            </Rich>
            <PageLink path="/:locale/effects/events" />
            <Rich>{see}</Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="scroll"
          title={text({
            ja: '描画した要素へのスクロール',
            en: 'Scrolling to a rendered element',
          })}
        >
          <p>
            <Rich>
              {text({
                ja: '描画した要素へスクロールするときは、その要素のref callbackで`scrollIntoView()`を呼びます。',
                en: 'To scroll to an element once it renders, call `scrollIntoView()` in a ref callback on it.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="layout"
          title={text({
            ja: '画面とコンテナの大きさ',
            en: 'Viewport and container size',
          })}
        >
          <CodeBlock code={LAYOUT} lang="css" title="layout.module.css" />
          <p>
            <Rich>
              {text({
                ja: '画面やコンテナの大きさに合わせたレイアウトは、CSSのメディアクエリとコンテナクエリで書きます。`useMediaQuery`や`useWindowSize`はありません。',
                en: 'Layout by viewport or container size is CSS media queries and container queries. There is no `useMediaQuery` or `useWindowSize`.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="disclosure"
          title={text({ ja: '開閉', en: 'Opening and closing' })}
        >
          <CodeBlock
            code={POPOVER}
            lang="tsx"
            marks={{ 1: 'highlight', 4: 'highlight' }}
            title="menu.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: '開閉は`popover`と`<dialog>`で書きます。ボタンから`<dialog>`を開くのは、`command`と`commandfor`の属性です。`useDisclosure`はありません。',
                en: 'Opening and closing is `popover` and `<dialog>`, and a button opens a `<dialog>` with the `command` and `commandfor` attributes. There is no `useDisclosure`.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="browser-only"
          title={text({
            ja: 'ブラウザだけのサブツリー',
            en: 'A browser-only subtree',
          })}
        >
          <p>
            <Rich>
              {text({
                ja: 'ブラウザでしか描画できないサブツリーは、`<Suspense>`の中で`react-dom`の`browser()`を`use()`に渡します。`mounted`のようなフラグや、ハイドレーションが済んだかを返すフックは要りません。書き方は',
                en: 'A subtree only the browser can render passes `browser()` from `react-dom` to `use()`, inside a `<Suspense>`. No `mounted` flag, and no hook that says whether hydration has happened. It is shown in ',
              })}
            </Rich>
            <PageLink path="/:locale/effects/browser-state" />
            <Rich>{see}</Rich>
          </p>
        </DocSubsection>
        <DocSubsection
          id="service-worker"
          title={text({
            ja: 'Service Workerの登録',
            en: 'Registering a service worker',
          })}
        >
          <p>
            <Rich>
              {text({
                ja: 'Service Workerは、クライアントのエントリから一度だけ登録します。コンポーネントの中には書きません。',
                en: 'Register a service worker with one call from the client entry, outside any component.',
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection
        id="packages"
        title={text({
          ja: 'ほかのパッケージが扱うもの',
          en: 'What other packages own',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ほかのk8ordoのパッケージが扱うものにも、このパッケージのフックはありません。',
              en: 'What another k8ordo package owns has no hook here either.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: 'localStorageやsessionStorage、Cookie、URLに置く値は`@k8ordo/state`が扱います。',
              en: 'What is kept in localStorage, sessionStorage, cookies or the URL is `@k8ordo/state`’s.',
            }),
            text({
              ja: '配色と`prefers-color-scheme`は`@k8ordo/color-scheme`が扱います。',
              en: 'The colour scheme and `prefers-color-scheme` are `@k8ordo/color-scheme`’s.',
            }),
            text({
              ja: 'パス名とナビゲーションは`@k8ordo/router`が扱います。',
              en: 'The pathname and navigation are `@k8ordo/router`’s.',
            }),
            text({
              ja: 'クリップボードへのコピーは`@k8ordo/ui`の`CopyButton`が扱います。',
              en: 'Copying to the clipboard is `@k8ordo/ui`’s `CopyButton`.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection
        id="missing"
        title={text({
          ja: 'このパッケージに無いフック',
          en: 'Hooks that are not here',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`useMount`や`useEffectOnce`、`useUpdateEffect`はありません。どのフックも同期する相手の名前を持ちます。相手を名指さないフックは、名前を変えただけの`useEffect`です。',
              en: 'There is no `useMount`, `useEffectOnce` or `useUpdateEffect`. Every hook here names the system it talks to, and a hook that names none is a `useEffect` under another name.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useToggle`や`useDebounce`、`usePrevious`のような、Reactの状態を扱うだけのフックもありません。どれも`useState`で書くもので、書き方はそれ1つです。',
              en: 'Nor are there React state helpers such as `useToggle`, `useDebounce` or `usePrevious`. They wrap `useState`, which is the one way to write them.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
