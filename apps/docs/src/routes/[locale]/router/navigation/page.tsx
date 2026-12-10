import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const CODE = `import { href } from '@k8ordo/router';
import { useTransition } from 'react';

import { createProduct } from '../lib/products';

export function NewProductButton() {
  const [isPending, startTransition] = useTransition();
  const create = () => {
    startTransition(async () => {
      const product = await createProduct();
      const url = href('/products/:id', { id: product.id });
      await navigation.navigate(url).finished;
    });
  };
  return (
    <button disabled={isPending} onClick={create} type="button">
      New product
    </button>
  );
}`;

const SCROLL = `<a href={\`\${href('/guide')}#install\`}>Install</a>`;

const DOWNLOAD = `<a download href={withBase('/report.pdf')}>Report</a>`;

const TRANSITION = `import { Outlet } from '@k8ordo/router';
import { ViewTransition } from 'react';

export function RootLayout() {
  return (
    <ViewTransition
      default="none"
      update={{
        'navigation-traverse': 'slide-back',
        default: 'slide',
      }}
    >
      <Outlet />
    </ViewTransition>
  );
}`;

export default function RouterNavigationPage() {
  const changingFromCode = text({
    ja: 'コードからの切り替え',
    en: 'Changing from code',
  });
  const pagesAndState = text({
    ja: 'ページの切り替えと状態の変更',
    en: 'Page changes and state changes',
  });
  const scrollAndFocus = text({
    ja: 'スクロールとフォーカス',
    en: 'Scroll and focus',
  });
  const backAndForward = text({
    ja: '戻るボタンと進むボタン',
    en: 'Back and forward',
  });
  const leftToTheBrowser = text({
    ja: 'ブラウザに任せるもの',
    en: 'Left to the browser',
  });
  const linksToFiles = text({
    ja: 'ファイルへのリンク',
    en: 'Links to files',
  });
  const transitionTypes = text({ ja: '遷移の種類', en: 'Transition types' });
  return (
    <LearnPage
      introduction={text({
        ja: 'コードからページを切り替え、ファイルへのリンクや切り替えのアニメーションを書きます。',
        en: 'Change the page from code, and write links to files and animations for page changes.',
      })}
      path="/:locale/router/navigation"
    >
      <LearnSection id="code" title={changingFromCode}>
        <CodeCard
          code={CODE}
          lang="tsx"
          marks={[11, 12]}
          title="src/components/new-product-button.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'コードからページを切り替えるときは、`href(…)`で作ったURLを`navigation.navigate()`に渡します。',
              en: 'To change the page from code, pass the URL `href(…)` builds to `navigation.navigate()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`navigation.navigate()`が返す`finished`は、Reactが次のページをDOMに反映した時点で解決します。ブラウザが画面を表示するのは、その後です。',
              en: 'The `finished` that `navigation.navigate()` returns resolves when React commits the next page, before the browser paints it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`startTransition`の中で`finished`を待つと、次のページがDOMに反映されるまで`isPending`は`true`のままです。',
              en: 'Awaited inside `startTransition`, it keeps `isPending` true until the next page is in the DOM.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '後から別のナビゲーションが始まると、前のナビゲーションの`finished`は`AbortError`でrejectされます。前のナビゲーションの行き先は、表示されません。',
              en: 'When a later navigation starts, the earlier one’s `finished` rejects with an `AbortError`, and its page is never shown.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="state" title={pagesAndState}>
        <p>
          <Rich>
            {text({
              ja: 'パスが変わるナビゲーションは、ページの切り替えです。次のページを読み込むあいだも、現在のページは画面に残り、操作できます。次のページの準備ができると、入れ替わります。',
              en: 'A navigation that changes the path is a page change. While the next page loads, the current one stays on screen and keeps working. The next page takes its place once it is ready.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/products?q=pen`から`/products?q=cup`のように、パスが同じナビゲーションは状態の変更です。何も読み込まず、コンポーネントもマウントし直しません。スクロール位置とフォーカスも、そのままです。',
              en: 'A navigation that keeps the path, such as `/products?q=pen` to `/products?q=cup`, is a state change. Nothing loads or remounts, and scroll and focus stay where they were.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'URLのクエリや`#`の後ろを値として読み書きするときは、',
              en: 'To read and write the query or the `#` part as values, use ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/state">
            <InlineCode>@k8ordo/state</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'を使います。`@k8ordo/router`が読むのは、パスだけです。',
              en: '. `@k8ordo/router` reads the path alone.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="scroll" title={scrollAndFocus}>
        <CodeCard code={SCROLL} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'リンクや`navigation.navigate()`で切り替えたページは、先頭から表示されます。URLに`#`があれば、`#`の後ろと同じ`id`か`name`を持つ要素の位置から表示されます。',
              en: 'A page reached by a link or `navigation.navigate()` starts at the top. When the URL has a `#`, it starts at the element whose `id` or `name` is the part after the `#`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '例のリンクを開くと、`/guide`の`id="install"`の要素の位置から表示されます。',
              en: 'The link here opens `/guide` at the element with `id="install"`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'フォーカスは、ブラウザが新しいページを開いたときと同じく`<body>`に戻ります。状態の変更では、フォーカスは動きません。',
              en: 'Focus returns to `<body>`, as when the browser opens a new page. A state change leaves focus where it was.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="traverse" title={backAndForward}>
        <p>
          <Rich>
            {text({
              ja: '戻るボタンや進むボタンで移動すると、そのページを離れたときのスクロール位置に戻ります。',
              en: 'Going back or forward returns to the scroll position the visitor left that page at.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<Router>`は、ページを離れるたびにスクロール位置を記録し、直近の100件を`sessionStorage`に残します。別のサイトへ移ってから戻っても、再読み込みしても、位置は戻ります。',
              en: '`<Router>` records the position every time a page is left, and keeps the last 100 in `sessionStorage`. The position comes back after a trip to another site, and after a reload.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '戻すのは、ページ全体のスクロール位置だけです。サイドバーのように、要素の中でスクロールする部分の位置は戻りません。',
              en: 'Only the page’s own scroll position comes back, not that of an inner scroll container such as a sidebar.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '次のページの読み込み中にユーザーが戻ると、ページの切り替えは取りやめになります。何も読み込まず、スクロール位置もそのままです。',
              en: 'Going back while the next page is loading calls the change off. Nothing loads, and the scroll position stays.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="browser" title={leftToTheBrowser}>
        <p>
          <Rich>
            {text({
              ja: '`<Router>`は、以下のナビゲーションを横取りせず、ブラウザに任せます。',
              en: '`<Router>` leaves these navigations to the browser:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            () =>
              text({
                ja: '別のオリジンへの移動',
                en: 'A move to another origin',
              }),
            () => text({ ja: '再読み込み', en: 'A reload' }),
            () =>
              text({
                ja: '`/guide`から`/guide#install`のような、同じページの中の`#`への移動',
                en: 'A move to a `#` within the same page, such as `/guide` to `/guide#install`',
              }),
            () =>
              text({
                ja: '`download`属性の付いたリンクのクリック',
                en: 'A link with `download`',
              }),
            () =>
              text({
                ja: 'POSTのフォームの送信',
                en: 'A form sent with POST',
              }),
            () =>
              text({
                ja: 'URLとページの対応表に合わないパスへの移動',
                en: 'A move to a path the table does not match',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: 'GETのフォームの送信は、`<Router>`が横取りします。',
              en: 'A GET form is handled by `<Router>`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="download" title={linksToFiles}>
        <CodeCard code={DOWNLOAD} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '表に`/*`があると、`/report.pdf`のようなファイルのパスも表に合います。そのままでは、`<Router>`がリンクを横取りして`/*`のページを表示します。',
              en: 'With `/*` in the table, the path of a file such as `/report.pdf` matches too, and `<Router>` would take the link and render the `/*` page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ファイルへのリンクには、`download`属性を付けてブラウザに任せます。',
              en: 'Mark a link to a file with `download`, and the browser handles it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="transition" title={transitionTypes}>
        <CodeCard
          code={TRANSITION}
          lang="tsx"
          marks={[9, 10]}
          title="src/pages/root-layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページを切り替えるたびに、`<Router>`は`addTransitionType`で遷移の種類を2つ足します。Reactの`<ViewTransition>`は、この種類でアニメーションを選びます。',
              en: 'On each page change, `<Router>` adds two transition types with `addTransitionType`. React’s `<ViewTransition>` picks its animation by them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '1つは、どの切り替えにも付く`navigation`です。もう1つは、戻るボタンや進むボタンでは`navigation-traverse`です。ほかの切り替えでは、`navigation-push`か`navigation-replace`です。',
              en: 'One is `navigation`. The other is `navigation-traverse` for back and forward, and `navigation-push` or `navigation-replace` for any other change.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '例の`update`では、戻るボタンや進むボタンで`slide-back`、ほかの切り替えで`slide`というクラス名が付きます。どう動くかは、`::view-transition-old(.slide)`や`::view-transition-new(.slide)`をセレクタにしたCSSで書きます。',
              en: 'With this `update`, back and forward get the class `slide-back`, and every other change gets `slide`. The CSS for those classes says how each one moves.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '状態の変更ではページが変わらないので、アニメーションは起きません。',
              en: 'A state change never changes the page, so it never animates.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
