import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';
import type { SitePath } from '../../../../links';

type Symptom = {
  id: string;
  title: string;
  cause: string;
  fix: string;
  fixLink?: { path: SitePath; after: string };
};

export default function RouterTroubleshootingPage() {
  const symptoms: readonly Symptom[] = [
    {
      id: 'reload',
      title: text({
        ja: 'リンクで起きる再読み込み',
        en: 'Full page reload on a link click',
      }),
      cause: text({
        ja: 'リンク先のパスが、ルート表のどのパターンにも合っていません。ルーターが処理するのは、表に合うパスへのナビゲーションだけです。それ以外は、ブラウザの通常のページの読み込みになります。アプリを`base`の下で配信しているときは、`base`の外のパスも同じです。',
        en: 'No pattern in the route table matches the link’s path. The router handles only navigations to paths the table matches. Everything else is an ordinary page load by the browser. When the app is served under a `base`, a path outside the `base` is left to the browser as well.',
      }),
      fix: text({
        ja: 'リンク先のパターンをルート表に足します。リンクを`href`で作れば、表に無いパターンは型エラーになります。',
        en: 'Add the pattern to the route table. Build links with `href`, and a pattern missing from the table is a type error.',
      }),
    },
    {
      id: 'file',
      title: text({
        ja: 'ファイルへのリンクで出る`/*`のページ',
        en: 'The `/*` page on a link to a file',
      }),
      cause: text({
        ja: 'ルート表の最後の`/*`は、どのパスにも合います。ホストが配信するファイルへのリンクも、ルーターが処理してしまいます。',
        en: 'The `/*` at the end of the route table matches every path, so the router handles a link to a file the host serves as well.',
      }),
      fix: text({
        ja: 'ファイルへのリンクに`download`属性を付けます。ブラウザがダウンロードとして扱うので、ルーターは処理しません。',
        en: 'Give the link the `download` attribute. The browser treats the click as a download, and the router leaves it alone.',
      }),
    },
    {
      id: 'order',
      title: text({
        ja: '`/products/new`で出る`/products/:id`のページ',
        en: 'The `/products/:id` page at `/products/new`',
      }),
      cause: text({
        ja: '照合はルート表を上から順にたどり、最初に合ったパターンを選びます。`/products/:id`が先に書かれていると、`new`も`:id`に合います。',
        en: 'The router checks the route table from the top and takes the first pattern that matches. With `/products/:id` written first, `new` matches `:id`.',
      }),
      fix: text({
        ja: '`/products/new`のような固定のパターンを、`:id`のパターンより前に書きます。',
        en: 'Write a literal pattern such as `/products/new` before the `:id` pattern.',
      }),
    },
    {
      id: 'use-params',
      title: text({
        ja: '`useParams: asked for the params of … under a page of …`',
        en: '`useParams: asked for the params of … under a page of …`',
      }),
      cause: text({
        ja: '`useParams`に渡したパターンと、そのコンポーネントを描画しているページのパターンが違います。複数のページで使うコンポーネントや、レイアウトの中で呼ぶと起きます。',
        en: 'The pattern given to `useParams` is not the pattern of the page the component renders under. It happens in a component shared by several pages, or in a layout.',
      }),
      fix: text({
        ja: 'ページのコンポーネントの中で、そのページのパターンを渡して呼びます。複数のページで使うコンポーネントでは、`useMatch`で開いているページとその`params`を調べます。',
        en: 'Call it in the page component, with that page’s pattern. In a component shared by several pages, check which page is open, and its `params`, with `useMatch`.',
      }),
    },
    {
      id: 'framework-hooks',
      title: text({
        ja: '`useParams: no matched <Router> above it`',
        en: '`useParams: no matched <Router> above it`',
      }),
      cause: text({
        ja: '`useParams`は、`<Router>`の照合の結果を読みます。`<Router>`の外や、`<Router>`の無い`@k8ordo/framework`の下で呼ぶと、このエラーになります。',
        en: '`useParams` reads the match held by `<Router>`. Called outside `<Router>`, or under `@k8ordo/framework`, which has no `<Router>`, it throws this error.',
      }),
      fix: text({
        ja: '自分で`<Router>`を置くアプリでは、その下で呼びます。フレームワークの下では、Client Componentで今の場所を知るのに`usePathname`か`useMatch`を使います。ページが`params`を受け取る方法は、',
        en: 'In an app that mounts `<Router>` itself, call it under it. Under the framework, use `usePathname` or `useMatch` to know where you are in a Client Component. For how a page receives `params`, see ',
      }),
      fixLink: {
        path: '/:locale/framework/params',
        after: text({ ja: 'を見てください。', en: '.' }),
      },
    },
    {
      id: 'use-pathname',
      title: text({
        ja: '`usePathname: no <Router> above it`',
        en: '`usePathname: no <Router> above it`',
      }),
      cause: text({
        ja: 'サーバーでの描画中とハイドレーション中は、ブラウザのURLを読めません。そのとき`usePathname`は、`<Router>`かフレームワークのランタイムが渡すパスを読みます。どちらも上に無いと、このエラーになります。',
        en: 'During a server render and hydration, the browser’s URL cannot be read. `usePathname` then reads the pathname provided by `<Router>` or by the framework’s runtime. With neither above it, this error is thrown.',
      }),
      fix: text({
        ja: '`<Router>`の下か、フレームワークが描画するページの中で使います。`@k8ordo/router/host`で自前のホストを作っているときは、同じ入口の`<PathnameProvider>`で描画中のパスを渡します。',
        en: 'Use it under `<Router>` or in a page the framework renders. In a host of your own built on `@k8ordo/router/host`, provide the pathname being rendered through that entry’s `<PathnameProvider>`.',
      }),
    },
    {
      id: 'early',
      title: text({
        ja: 'ページより先に変わるアクティブなリンク',
        en: 'Active link that changes before the page',
      }),
      cause: text({
        ja: 'ナビゲーションではURLが先に変わり、新しいページは準備ができてから画面に出ます。`usePathname`と`useMatch`はURLを読むので、前のページが出ている間に新しいパスを返します。ブラウザのアドレスバーと同じ順序です。',
        en: 'A navigation changes the URL first, and the new page appears once it is ready. `usePathname` and `useMatch` read the URL, so they return the new pathname while the previous page is still on screen. This is the same order the browser’s address bar follows.',
      }),
      fix: text({
        ja: '読み込み中を見せたいときは、`usePendingPathname`で読み込み中のパスを読みます。自分で始めたナビゲーションなら、`navigation.navigate()`が返した`finished`を待ちます。',
        en: 'To show that a page is loading, read the pending pathname with `usePendingPathname`. For a navigation you started, await the `finished` that `navigation.navigate()` returned.',
      }),
    },
    {
      id: 'lazy',
      title: text({
        ja: '読み込み中に何も出ない`React.lazy`のページ',
        en: 'A `React.lazy` page that shows nothing while loading',
      }),
      cause: text({
        ja: '`error`を書いたオブジェクトは、その下のページを`fallback`が`null`の`<Suspense>`で包みます。その下で`React.lazy`のページがサスペンドすると、この`<Suspense>`が`null`を出します。上のレイアウトの`<Suspense>`の`fallback`は使われません。',
        en: 'An object with an `error` wraps the pages below it in a `<Suspense>` whose `fallback` is `null`. When a `React.lazy` page suspends under it, that `<Suspense>` renders `null`, and the `fallback` of a layout’s `<Suspense>` above is never used.',
      }),
      fix: text({
        ja: '同じオブジェクトに`loading`を書くか、`error`より下に`<Suspense>`を置きます。',
        en: 'Give the same object a `loading`, or put a `<Suspense>` below the `error`.',
      }),
    },
    {
      id: 'abort',
      title: text({
        ja: '`AbortError`でrejectする`finished`',
        en: '`finished` rejecting with `AbortError`',
      }),
      cause: text({
        ja: 'そのナビゲーションが終わる前に、別のナビゲーションが始まりました。追い越されたナビゲーションは中断され、`finished`は中断の理由でrejectします。',
        en: 'Another navigation started before this one finished. The overtaken navigation is aborted, and its `finished` rejects with the abort reason.',
      }),
      fix: text({
        ja: '追い越されうる場所で`finished`を待つときは、名前が`AbortError`の`DOMException`だけを無視します。ほかのエラーはそのまま`throw`し直します。',
        en: 'Where `finished` can be overtaken, ignore only a `DOMException` named `AbortError`, and rethrow anything else.',
      }),
    },
    {
      id: 'fade',
      title: text({
        ja: 'ボタンで起きるクロスフェード',
        en: 'Page cross-fade on every button press',
      }),
      cause: text({
        ja: '`<ViewTransition>`が、ページの切り替え以外のトランジションでも動いています。`@k8ordo/ui`の`Button`のアクションの実行中もトランジションです。',
        en: 'The `<ViewTransition>` runs for transitions other than page changes. A pending action of `@k8ordo/ui`’s `Button` is a transition too.',
      }),
      fix: text({
        ja: "`<ViewTransition>`の`default`を`none`にし、`update`に`{ navigation: 'auto', default: 'none' }`を渡します。ルーターが付ける`navigation`の種類のときだけ動くようになります。",
        en: "Set the `<ViewTransition>`’s `default` to `none` and pass `{ navigation: 'auto', default: 'none' }` to `update`. It then runs only for the `navigation` transition type the router adds.",
      }),
    },
    {
      id: 'error',
      title: text({
        ja: 'クエリの変更で消えないエラー',
        en: 'Error that stays after a query change',
      }),
      cause: text({
        ja: 'ルート表の`error`の表示は、別のページに移ったときに消えます。クエリだけを変える状態の更新は、ページの切り替えに当たりません。表示はそのまま残ります。',
        en: 'The route table’s `error` display clears when you move to another page. A state update that changes only the query is not a page change, so the display stays.',
      }),
      fix: text({
        ja: '`error`のコンポーネントが受け取る`reset`を呼びます。その場でページが描画し直されます。',
        en: 'Call the `reset` the `error` component receives. The page renders again in place.',
      }),
    },
    {
      id: 'register',
      title: text({
        ja: '`no route table is registered`の型エラー',
        en: 'The `no route table is registered` type error',
      }),
      cause: text({
        ja: '`Register`にルート表が登録されていないか、登録したファイルがTypeScriptの検査の対象に入っていません。フレームワークの下では、`Register`を`.k8ordo`に生成します。ドットで始まるディレクトリは、`include`に親のディレクトリを書いても読み飛ばされます。',
        en: 'No route table is registered on `Register`, or the file that registers it is outside what TypeScript checks. Under the framework, `Register` is generated into `.k8ordo`. A directory whose name starts with a dot is skipped when `include` names only its parent directory.',
      }),
      fix: text({
        ja: '`declare module`でルート表を`Register`に登録し、そのファイルを`include`の範囲に入れます。フレームワークの下では、`k8ordo generate`か`dev`、`build`で`.k8ordo`を生成し、`include`に`.k8ordo/**/*.ts`のグロブを書きます。',
        en: 'Register the route table on `Register` with `declare module`, and keep that file inside what `include` covers. Under the framework, generate `.k8ordo` with `k8ordo generate`, `dev` or `build`, and add the glob `.k8ordo/**/*.ts` to `include`.',
      }),
    },
    {
      id: 'literal',
      title: text({
        ja: '`is not a literal table`の型エラー',
        en: 'The `is not a literal table` type error',
      }),
      cause: text({
        ja: '`Register`に登録した表のキーが、文字列リテラルの型になっていません。`Routes`の型をそのまま書いたときや、子の表を`Record<string, …>`のような型で書いたときに起きます。',
        en: 'The keys of the table registered on `Register` are not string literal types. It happens when `Register` names the `Routes` type itself, or when a branch’s children are typed as a `Record` with string keys.',
      }),
      fix: text({
        ja: '`defineRoutes`にオブジェクトのリテラルで表を書き、その戻り値の型を`typeof routes`で登録します。',
        en: 'Write the table as an object literal in `defineRoutes`, and register the type of what it returns with `typeof routes`.',
      }),
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
        en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
      })}
      path="/:locale/router/troubleshooting"
    >
      {symptoms.map((symptom) => (
        <DocSection id={symptom.id} key={symptom.id} title={symptom.title}>
          <Heading level="h3">{text({ ja: '原因', en: 'Cause' })}</Heading>
          <p>
            <Rich>{symptom.cause}</Rich>
          </p>
          <Heading level="h3">{text({ ja: '直し方', en: 'Fix' })}</Heading>
          <p>
            <Rich>{symptom.fix}</Rich>
            {symptom.fixLink === undefined ? null : (
              <>
                <PageLink path={symptom.fixLink.path} />
                <Rich>{symptom.fixLink.after}</Rich>
              </>
            )}
          </p>
        </DocSection>
      ))}
    </DocPage>
  );
}
