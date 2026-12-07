import { text } from '@k8ordo/i18n';
import { Heading } from '@k8ordo/ui';

import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

type Symptom = {
  id: string;
  title: string;
  cause: string;
  fix: string;
};

export default function FrameworkTroubleshootingPage() {
  const symptoms: readonly Symptom[] = [
    {
      id: 'wants-server',
      title: text({
        ja: "`this application wants mode: 'server'`",
        en: "`this application wants mode: 'server'`",
      }),
      cause: text({
        ja: 'staticモードで、リクエストが要るものを使っています。エラーの1行目は拒んだものの種類を示し、その下の行がファイルを挙げます。',
        en: 'Under static mode, the application uses something that needs a request. The first line of the error says what kind, and the lines below name the files.',
      }),
      fix: text({
        ja: "それが必要なら、`framework()`の`mode`を`'server'`に変えます。`site`と`csp`はstaticモードだけのオプションなので外します。CSPは`guard.ts`で`nonce()`を使ってヘッダーに書きます。型だけを使っているなら、`import type`に書き換えます。staticモードのままで通ります。要らないなら、そのコードを消します。検索や絞り込みのようなGETのフォームなら、Server Actionは要りません。",
        en: "If the application needs it, change the `mode` of `framework()` to `'server'`. Remove `site` and `csp`, which only static mode accepts. Under server mode, write the CSP as a header in `guard.ts`, using `nonce()`. If only types are used, change the import to `import type`, which static mode lets through. If the application does not need it, remove that code. A GET form, such as a search or a filter, needs no Server Action.",
      }),
    },
    {
      id: 'paths',
      title: text({
        ja: '`static build needs the values of …`',
        en: '`static build needs the values of …`',
      }),
      cause: text({
        ja: 'staticモードで、パラメータのディレクトリに`paths.ts`がありません。ビルドはパラメータの値を自分では決められません。',
        en: 'Under static mode, a parameter’s directory has no `paths.ts`. A build cannot choose the values itself.',
      }),
      fix: text({
        ja: 'エラーが挙げたパターンのパラメータごとに、そのディレクトリへ`paths.ts`を置いて値を返します。ビルドの時点で並べられない値に答えたいページなら、横に`fallback.tsx`を置きます。',
        en: 'For each parameter of the patterns the error names, put a `paths.ts` in its directory and return the values. If the page should answer values the build cannot know, give it a `fallback.tsx`.',
      }),
    },
    {
      id: 'unknown-option',
      title: text({
        ja: '`framework() takes no … — under mode: … it takes …`',
        en: '`framework() takes no … — under mode: … it takes …`',
      }),
      cause: text({
        ja: '`framework()`に、そのモードが受け取らないキーを渡しています。綴りの誤りか、`routesDir`や`paths`のように無くなったオプションでよく起きます。型の検査を通らない`vite.config.js`でも、黙って無視せずに止めます。',
        en: 'The config passes `framework()` a key its mode does not take: often a misspelling, or an option that no longer exists, such as `routesDir` or `paths`. It stops even in a `vite.config.js`, which is never type-checked, rather than ignoring the key.',
      }),
      fix: text({
        ja: 'エラーが挙げるキーだけを渡します。ルートのファイルは`src/routes/`に置き、パラメータの値はそのディレクトリの`paths.ts`で返します。',
        en: 'Pass only the keys the error lists. Route files live in `src/routes/`, and a parameter’s values come from the `paths.ts` in its directory.',
      }),
    },
    {
      id: 'paths-values',
      title: text({
        ja: '`… has to return an array of the values of …`',
        en: '`… has to return an array of the values of …`',
      }),
      cause: text({
        ja: '`paths.ts`の関数が、URLに綴れる値の配列以外を返しました。空文字列やオブジェクト、配列でない値でよく起きます。',
        en: 'The function in a `paths.ts` returned something other than an array of values with a URL spelling: often an empty string, an object, or a value that is not an array.',
      }),
      fix: text({
        ja: '値は文字列、数値、bigint、真偽値のどれかにし、空の値は外します。オブジェクトはidなどの値に取り出してから返します。値はエスケープせずに返します。',
        en: 'Return strings, numbers, bigints or booleans, and leave empty values out. Take the id or similar value out of an object before returning it. Return each value unescaped.',
      }),
    },
    {
      id: 'paths-above',
      title: text({
        ja: '`… is asked for its values once per value of the parameters above it, …`',
        en: '`… is asked for its values once per value of the parameters above it, …`',
      }),
      cause: text({
        ja: '`paths.ts`より上のパラメータに、値を返す`paths.ts`がありません。ビルドは上の値ごとに関数を呼ぶので、上の値が無いと呼べません。',
        en: 'A parameter above the `paths.ts` has no `paths.ts` of its own. The build calls the function once per value above it, so without those values it cannot call it.',
      }),
      fix: text({
        ja: 'エラーが挙げたパスに残っているパラメータのディレクトリにも、`paths.ts`を置きます。',
        en: 'Give the directory of the parameter left in the path the error names a `paths.ts` too.',
      }),
    },
    {
      id: 'paths-refused',
      title: text({
        ja: '`the paths.ts files stand where a params declaration refuses the values above them, …`',
        en: '`the paths.ts files stand where a params declaration refuses the values above them, …`',
      }),
      cause: text({
        ja: '上の`paths.ts`が返した値を、その`paths.ts`より上にあるレイアウトの`params`が拒みました。ビルドはその値の下の`paths.ts`を呼びません。`/last/:slug`のように、年を数値として読むレイアウトと同じディレクトリの`paths.ts`が数字でない値を返したときに起きます。',
        en: 'A layout’s `params` above the `paths.ts` rejected a value a `paths.ts` above it returned, so the build did not call the one below for it. It happens as in `/last/:slug`, when the `paths.ts` beside a layout that reads the year as a number lists `last`.',
      }),
      fix: text({
        ja: 'その値を上の`paths.ts`の戻り値から外すか、値を直します。',
        en: 'Leave that value out of what the `paths.ts` above returns, or correct it.',
      }),
    },
    {
      id: 'paths-place',
      title: text({
        ja: "`paths.ts gives the values of its directory's parameter, …`",
        en: "`paths.ts gives the values of its directory's parameter, …`",
      }),
      cause: text({
        ja: '`paths.ts`が、`[id]`のようなパラメータのディレクトリでない場所にあります。どちらのモードでも同じエラーになります。',
        en: 'A `paths.ts` sits in a directory that is not a parameter’s, such as `[id]`. The error is the same under either mode.',
      }),
      fix: text({
        ja: '値を返したいパラメータのディレクトリへ移します。',
        en: 'Move it into the directory of the parameter it returns values for.',
      }),
    },
    {
      id: 'shell-locations',
      title: text({
        ja: '`these shells leave out a parameter a layout above their fallback.tsx receives, …`',
        en: '`these shells leave out a parameter a layout above their fallback.tsx receives, …`',
      }),
      cause: text({
        ja: '`fallback.tsx`より上のレイアウトが受け取るパラメータに、値を返す`paths.ts`がありません。レイアウトはシェルでもHTMLとして書くので、その値が要ります。',
        en: 'A layout above the `fallback.tsx` receives a parameter no `paths.ts` returns values for. The layout is written as HTML in the shell too, so it needs that value.',
      }),
      fix: text({
        ja: 'そのパラメータのディレクトリに`paths.ts`を置きます。`[locale]/paths.ts`が`locales.all`を返せば、シェルは`/ja/posts/:id`のようにロケールごとに書かれます。',
        en: 'Give that parameter’s directory a `paths.ts`. When `[locale]/paths.ts` returns `locales.all`, a shell is written per locale, as at `/ja/posts/:id`.',
      }),
    },
    {
      id: 'reserved',
      title: text({
        ja: '`a paths.ts returned !fallback, …`',
        en: '`a paths.ts returned !fallback, …`',
      }),
      cause: text({
        ja: '`!fallback`は、ビルドがシェルを書くディレクトリの名前です。`paths.ts`の返す値には使えません。',
        en: 'The build writes shells into directories named `!fallback`, so no `paths.ts` may return that value.',
      }),
      fix: text({
        ja: 'その値の名前を変えるか、`paths.ts`の戻り値から外します。',
        en: 'Rename the value, or leave it out of what the `paths.ts` returns.',
      }),
    },
    {
      id: 'shadowed',
      title: text({
        ja: '`the shell for … would also answer …`',
        en: '`the shell for … would also answer …`',
      }),
      cause: text({
        ja: 'シェルの書き換えのルールが、ルート表で先に試されるルートのURLにも当たります。ホスティングでは、そのURLにもシェルが返ってしまいます。',
        en: 'A shell’s rewrite rule would also match URLs of a route the route table tries first, and the host would answer those with the shell.',
      }),
      fix: text({
        ja: '先のルートがページなら、そこにも`fallback.tsx`を置きます。重なるURLが1つだけなら、その値を`paths.ts`で返してページとして書き出します。どちらでもなければ、上のパラメータに`paths.ts`を置き、シェルがそのルートに当たらない場所に書かれるようにします。',
        en: 'If that route is a page, give it a `fallback.tsx` too. If only one URL overlaps, return its value from a `paths.ts` so it is written as a page. Otherwise, give a parameter above a `paths.ts`, so the shell is written where that route cannot match.',
      }),
    },
    {
      id: 'shell-refused',
      title: text({
        ja: '`the shells stand where a params declaration refuses the values above them`',
        en: '`the shells stand where a params declaration refuses the values above them`',
      }),
      cause: text({
        ja: 'シェルより上の`paths.ts`が返した値を、レイアウトの`params`が拒みました。`/fr/posts/:id`のように、ロケールの一覧に無い値でよく起きます。',
        en: 'A layout’s `params` rejected a value a `paths.ts` above the shell returned, often a locale outside the set, as in `/fr/posts/:id`.',
      }),
      fix: text({
        ja: 'その値を`paths.ts`の戻り値から外すか、値を直します。',
        en: 'Leave that value out of what the `paths.ts` returns, or correct it.',
      }),
    },
    {
      id: 'shell-not-found',
      title: text({
        ja: '`the shell for … called notFound() while it rendered`',
        en: '`the shell for … called notFound() while it rendered`',
      }),
      cause: text({
        ja: 'ビルドがシェルを描く間に、レイアウトか`fallback.tsx`のServer Componentが`notFound()`を呼びました。シェルには値が無いので、データにあるかどうかは決められません。',
        en: 'A layout or a Server Component in `fallback.tsx` called `notFound()` while the build rendered the shell. A shell has no value, so there is nothing to look up yet.',
      }),
      fix: text({
        ja: '`notFound()`は、ブラウザで値を読むClient Componentから呼びます。',
        en: 'Call `notFound()` from the Client Component that reads the value in the browser.',
      }),
    },
    {
      id: 'shell-taken',
      title: text({
        ja: '`the shell for … was answered by …`',
        en: '`the shell for … was answered by …`',
      }),
      cause: text({
        ja: 'シェルのURL（`/posts/!fallback`）に、別のルートが答えました。`!fallback`を値として受け取ったページか、ルート表で先に試される、同じ位置に別の名前のパラメータを持つ`fallback.tsx`のページです。',
        en: 'Another route answered the shell’s URL (`/posts/!fallback`): a page that took `!fallback` as a value, or a page tried earlier in the route table with a `fallback.tsx` of its own and a differently named parameter in the same place.',
      }),
      fix: text({
        ja: '`!fallback`を値として受け取るページなら、その値を`paths.ts`の戻り値に入れていないか確かめます。別の`fallback.tsx`なら、上のパラメータに`paths.ts`を置き、シェルがそのルートに当たらない場所に書かれるようにします。',
        en: 'For a page that took `!fallback` as a value, check that no `paths.ts` returns it. For another `fallback.tsx`, give a parameter above a `paths.ts`, so the shell is written where that route cannot match.',
      }),
    },
    {
      id: 'render',
      title: text({
        ja: '`static build could not render …`',
        en: '`static build could not render …`',
      }),
      cause: text({
        ja: 'staticモードのビルドで、そのページの描画中にServer Componentがエラーになりました。上にSuspenseの境界が無いClient Componentがエラーになったときも、同じエラー文が出ます。',
        en: 'Under static mode, a Server Component threw while the build rendered the page. When a Client Component with no Suspense boundary above it throws, the build stops with the same message.',
      }),
      fix: text({
        ja: '元のエラーは、このエラー文より上にページのURLと一緒に出力されています。それを手がかりに直します。',
        en: 'The original error is logged above this message, beside the page’s URL. Start from there.',
      }),
    },
    {
      id: 'dev',
      title: text({
        ja: '`vite dev`でだけ表示できるページ',
        en: 'Pages that render only in `vite dev`',
      }),
      cause: text({
        ja: 'staticモードでも、`vite dev`はファイルを書かずにリクエストのたびにページを描画します。Server Componentがエラーになっても、`500`を返して動き続けます。`paths.ts`がエラーになると、その内容を1度ログに出し、どの値も`page.tsx`で描画します。',
        en: 'Under static mode too, `vite dev` writes no files and renders each page per request. When a Server Component throws, it responds with a `500` and keeps running. When a `paths.ts` throws, it logs the error once and renders every value with `page.tsx`.',
      }),
      fix: text({
        ja: '公開する前に`vite build`を通し、エラーが出たらその文に従って直します。書き出したサイトは`vite preview`で確かめます。ホスティングと同じように、`dist/client/`のファイルだけを返します。',
        en: 'Run `vite build` before you ship, and follow the message it stops with. Check the site it wrote with `vite preview`, which serves only the files in `dist/client/`, as a host does.',
      }),
    },
    {
      id: 'dev-not-found',
      title: text({
        ja: '`vite dev`で404になるパラメータのページ',
        en: 'A page with a parameter is a 404 in `vite dev`',
      }),
      cause: text({
        ja: 'staticモードの`vite dev`は、ビルドしたサイトと同じように答えます。どの`paths.ts`も返さなかった値は、ビルドしてもページが書かれないので404です。ログには`k8ordo: no paths.ts returns /posts/3, so vite dev answers it with the not-found, …`と出ます。横に`fallback.tsx`があれば、シェルで答えます。',
        en: 'Under static mode, `vite dev` answers as the built site will. A value no `paths.ts` returned would have no page in the build, so it is a 404, and the log says `k8ordo: no paths.ts returns /posts/3, so vite dev answers it with the not-found, …`. Where a `fallback.tsx` sits beside the page, the shell answers instead.',
      }),
      fix: text({
        ja: 'ログが挙げたパターンの`paths.ts`で、その値を返します。データに値を足しただけなら再起動は要りません。次のリクエストで`paths.ts`が呼び直されます。',
        en: 'Return the value from the `paths.ts` of the pattern the log names. If the data just gained the value, no restart is needed: the next request calls the `paths.ts` files again.',
      }),
    },
    {
      id: 'status',
      title: text({
        ja: '`200`で返る`404.html`',
        en: '`404.html` served with a `200`',
      }),
      cause: text({
        ja: 'staticモードでは、`404.html`に付くステータスをホスティングが決めます。ビルドが書けるのはページまでで、応答のステータスは書けません。',
        en: 'Under static mode, the status that goes with `404.html` is the host’s to decide. A build can write the page, but not the response.',
      }),
      fix: text({
        ja: 'ホスティングの設定で、存在しないURLに`404.html`を`404`のステータスで返すようにします。',
        en: 'Configure the host to serve `404.html` with a `404` status for unknown URLs.',
      }),
    },
    {
      id: 'github-pages',
      title: text({
        ja: 'GitHub Pagesで404になるビルドしていない値',
        en: 'Values the build did not write are 404 on GitHub Pages',
      }),
      cause: text({
        ja: 'GitHub Pagesには書き換えのルールがありません。`_redirects`を読まないので、ファイルの無いURLには`404.html`を返します。',
        en: 'GitHub Pages has no rewrites and does not read `_redirects`, so a URL with no file gets `404.html`.',
      }),
      fix: text({
        ja: '書き換えのできるホスティングに移すか、値をすべて`paths.ts`で返します。',
        en: 'Move to a host that rewrites, or return every value from a `paths.ts`.',
      }),
    },
    {
      id: 'cloudflare-shell',
      title: text({
        ja: 'Cloudflareで書き出したページにシェルが返る',
        en: 'Written pages answered with the shell on Cloudflare',
      }),
      cause: text({
        ja: 'Cloudflareが読む`_redirects`のルールは、固定のURLが2,000個までです。超えた分は読まれず、書き出したページにもシェルのルールが当たります。ビルドは`_redirects has … rules Cloudflare counts as static`の警告を出します。パラメータを含むルールは100個までで、超えると`… counts as dynamic`の警告になります。',
        en: 'Cloudflare reads at most 2,000 `_redirects` rules for fixed URLs. Past that it skips the rest, and the shell rules catch written pages too. The build warns with `_redirects has … rules Cloudflare counts as static`. Rules with parameters stop at 100, with the warning `… counts as dynamic`.',
      }),
      fix: text({
        ja: 'シェルのあるパターンの下で書き出す値を減らし、残りはシェルに任せます。ファイルを先に返すNetlifyでは、書き出したページにシェルが返ることはありません。',
        en: 'Write fewer values under patterns with a shell, and leave the rest to the shell. Netlify serves files first, so it never answers a written page with a shell.',
      }),
    },
    {
      id: 'cloudflare-loop',
      title: text({
        ja: 'Cloudflareでリダイレクトがループする',
        en: 'Redirect loops on Cloudflare',
      }),
      cause: text({
        ja: 'Workersの静的アセットで、`assets.htmlHandling`が`drop-trailing-slash`になっています。シェルのルールはスラッシュで終わるURLへ書き換えるので、スラッシュを外すリダイレクトとの間でループします。`none`では、シェルが404になります。',
        en: 'Workers static assets run with `assets.htmlHandling` set to `drop-trailing-slash`. The shell rules rewrite to a URL ending in a slash, and the redirect that drops the slash sends the visitor round again. Under `none`, the shell is a 404.',
      }),
      fix: text({
        ja: '`assets.htmlHandling`を既定の`auto-trailing-slash`か`force-trailing-slash`にします。',
        en: 'Set `assets.htmlHandling` to the default `auto-trailing-slash`, or to `force-trailing-slash`.',
      }),
    },
    {
      id: 'cannot-list',
      title: text({
        ja: '`_redirects cannot list …`',
        en: '`_redirects cannot list …`',
      }),
      cause: text({
        ja: '書き出した値に、`:b`のような`:`と英字の並びか`*`が入っています。ホスティングはそれをパラメータとして読むので、そのURLにファイルを返すルールを書けません。Cloudflareでは、そのURLにシェルが返ります。',
        en: 'A value the build wrote holds `:` followed by a letter, as in `:b`, or `*`. Hosts read those as placeholders, so no rule can answer that URL with its file, and on Cloudflare the shell answers it.',
      }),
      fix: text({
        ja: 'URLに`:`や`*`が入らない値にします。',
        en: 'Use values whose URLs hold no `:` or `*`.',
      }),
    },
    {
      id: 'own-redirects',
      title: text({
        ja: "`public/_redirects line … before its shell's rule`",
        en: "`public/_redirects line … before its shell's rule`",
      }),
      cause: text({
        ja: '`public/_redirects`のルールが、シェルのルールより先にシェルの場所に当たります。`/* /index.html 200`のようなルールです。',
        en: 'A rule in `public/_redirects`, such as `/* /index.html 200`, matches a shell location before the shell’s own rule does.',
      }),
      fix: text({
        ja: 'そのルールを外すか、シェルの場所に当たらないように狭めます。',
        en: 'Remove that rule, or narrow it so it misses the shell locations.',
      }),
    },
    {
      id: 'vercel-routes-server',
      title: text({
        ja: "`vercel() takes beforeFiles and beforeNotFound under mode: 'static' only`",
        en: "`vercel() takes beforeFiles and beforeNotFound under mode: 'static' only`",
      }),
      cause: text({
        ja: 'serverモードのアプリが、`vercel()`に`beforeFiles`か`beforeNotFound`を渡しました。serverモードでは、ファイルの無いURLにはどれもハンドラが答えるので、ルートを置く場所がありません。',
        en: 'A server mode application handed `vercel()` `beforeFiles` or `beforeNotFound`. Under server mode the handler answers every URL no file names, so there is nowhere for the routes to go.',
      }),
      fix: text({
        ja: 'オプションを外し、返すものを`guard.ts`や`route.ts`で決めます。',
        en: 'Remove the options, and decide what is sent in a `guard.ts` or a `route.ts`.',
      }),
    },
    {
      id: 'shell-html',
      title: text({
        ja: '`… has "!fallback" in its HTML`',
        en: '`… has "!fallback" in its HTML`',
      }),
      cause: text({
        ja: 'レイアウトは、`pathname`としてシェルのURL（`/posts/!fallback`）を受け取ります。それをリンクやcanonicalに書くと、訪問者のURLと違うものがHTMLに残ります。',
        en: 'Layouts receive the shell’s URL, `/posts/!fallback`, as `pathname`. Written into a link or a canonical URL, it leaves the HTML with something other than the visitor’s URL.',
      }),
      fix: text({
        ja: 'URLから作るものは、ブラウザで`usePathname()`を読むClient Componentで描きます。',
        en: 'Render anything made from the URL in a Client Component that reads `usePathname()` in the browser.',
      }),
    },
    {
      id: 'csp',
      title: text({
        ja: '`the "csp" option cannot go into a page\'s <meta> as it is`',
        en: '`the "csp" option cannot go into a page\'s <meta> as it is`',
      }),
      cause: text({
        ja: "staticモードの`csp`オプションに、`<meta>`では効かないディレクティブか`'strict-dynamic'`などが入っています。`<meta>`で効かないのは`frame-ancestors`、`report-uri`、`sandbox`と`report-to`の4つです。1つのエントリに複数のソースを空白区切りで書いた場合も、同じエラーになります。",
        en: "Under static mode, the `csp` option holds something a `<meta>` cannot carry, such as a directive that works only from a header or `'strict-dynamic'`. Those directives are `frame-ancestors`, `report-uri`, `sandbox` and `report-to`. An entry with several sources separated by spaces gets the same error.",
      }),
      fix: text({
        ja: "`<meta>`で効かないディレクティブは、ホスティングのヘッダーで設定します。`report-to`で違反のレポートを受け取るポリシーも、ヘッダーで設定します。ヘッダーにはページごとのハッシュが入らないので、その`script-src`にはハッシュを並べずに`'self'`と`'unsafe-inline'`を書きます。`'strict-dynamic'`は外します。フレームワークのモジュールのスクリプトは、`'self'`で許可されます。ソースは1つずつ配列の要素にします。",
        en: "Set the directives a `<meta>` ignores as headers at the host, and a policy that reports with `report-to` as a header there too. That header cannot carry the hashes the build adds page by page, so let its `script-src` allow `'self'` and `'unsafe-inline'`, with no hash beside them. Drop `'strict-dynamic'`: the framework’s module script is allowed by `'self'`. Give each source its own array entry.",
      }),
    },
    {
      id: 'forbidden',
      title: text({
        ja: '`403`になるServer Actionの送信',
        en: 'Server Action submissions answered with a `403`',
      }),
      cause: text({
        ja: 'serverモードで、ハンドラが受け付ける`POST`は、`Origin`ヘッダーのホストがリクエストのURLのホストと一致するものだけです。前に置いたプロキシが`Host`を書き換えていると、この2つが一致しません。',
        en: 'Under server mode, the handler accepts a `POST` only when its `Origin` header names the host of the request’s URL. A proxy in front that rewrites `Host` makes the two disagree.',
      }),
      fix: text({
        ja: 'プロキシで、元の`Host`をそのまま渡します。ハンドラを自分で呼ぶ場合は、訪問者がアクセスしたURLで`Request`を作ります。',
        en: 'Have the proxy pass the original `Host` on unchanged. If you call the handler yourself, build the `Request` from the URL the visitor requested.',
      }),
    },
    {
      id: 'redirect',
      title: text({
        ja: '`redirect()`のあとも移らないページ',
        en: 'No redirect after `redirect()`',
      }),
      cause: text({
        ja: 'serverモードで、`redirect()`は例外を使って処理を終えます。`try`の中で呼ぶと、`catch`がその例外を受け取ります。',
        en: 'Under server mode, `redirect()` ends by throwing. Called inside a `try`, the `catch` receives that exception.',
      }),
      fix: text({
        ja: '`redirect()`は`try`の外で呼びます。',
        en: 'Call `redirect()` outside the `try`.',
      }),
    },
    {
      id: 'render-api',
      title: text({
        ja: '`… belongs to what answers the request, and a page is a render`',
        en: '`… belongs to what answers the request, and a page is a render`',
      }),
      cause: text({
        ja: 'serverモードで、ページの描画の中から`cookies()`や`responseHeaders()`、`requestHeaders()`を呼んでいます。これらはリクエストに応答する処理のためのAPIで、ページの描画からは呼べません。',
        en: 'Under server mode, a page calls `cookies()`, `responseHeaders()` or `requestHeaders()` while it renders. These belong to the code that answers the request, not to a render.',
      }),
      fix: text({
        ja: 'リクエストのヘッダーやCookieを読むなら、ページが受け取る`request`を使います。書くなら、`guard.ts`かServer Actionに移します。',
        en: 'To read the request’s headers or cookies, use the `request` the page receives. To write, move the code into a `guard.ts` or a Server Action.',
      }),
    },
    {
      id: 'internal-error',
      title: text({
        ja: '`internal error`とだけ表示されるページ',
        en: 'A page that shows only `internal error`',
      }),
      cause: text({
        ja: 'serverモードで、ハンドラが応答を作れず、`serve()`が`500`を返しています。上にSuspenseの境界が無い場所でServer Componentがエラーになると、こうなります。',
        en: 'Under server mode, the handler could not produce a response, and `serve()` responded with a `500`. A Server Component that throws with no Suspense boundary above it leads here.',
      }),
      fix: text({
        ja: 'エラーの内容は、サーバーのログに`k8ordo: GET /products/1 failed`のような行で出ています。訪問者に自前のエラー画面を見せるなら、`error.tsx`を置きます。',
        en: 'What was thrown is in the server’s log, on a line such as `k8ordo: GET /products/1 failed`. If the visitor should see a page of your own, add an `error.tsx`.',
      }),
    },
    {
      id: 'insecure-cookie',
      title: text({
        ja: 'HTTPで保存されないCookie',
        en: 'Cookies not kept over HTTP',
      }),
      cause: text({
        ja: 'serverモードの`cookies().set()`では、`secure`の既定が`true`です。ブラウザは、HTTPSでないHTTPで受け取った`Secure`のCookieを保存しません。既定が`false`になるのは、HTTPで`localhost`か`127.0.0.1`、`[::1]`に来たリクエストだけです。',
        en: 'Under server mode, `secure` defaults to `true` in `cookies().set()`. A browser does not keep a `Secure` cookie that arrived over HTTP without TLS. The default is `false` only for HTTP requests to `localhost`, `127.0.0.1` or `[::1]`.',
      }),
      fix: text({
        ja: '本番はHTTPSで配信します。それ以外の場所をHTTPで動かすなら、`set`に`secure: false`を渡します。',
        en: 'Serve production over HTTPS. Anywhere else you run over HTTP, pass `secure: false` to `set`.',
      }),
    },
    {
      id: 'same-site',
      title: text({
        ja: '`cookies().set: a cookie with sameSite "none" has to be secure`',
        en: '`cookies().set: a cookie with sameSite "none" has to be secure`',
      }),
      cause: text({
        ja: "serverモードで、`sameSite: 'none'`のCookieに`secure: false`を渡しています。ブラウザは`Secure`の無い`SameSite=None`を捨てるので、`cookies().set()`がその場でエラーにします。",
        en: "Under server mode, a cookie with `sameSite: 'none'` was given `secure: false`. A browser drops `SameSite=None` without `Secure`, so `cookies().set()` throws on the spot.",
      }),
      fix: text({
        ja: "`sameSite: 'none'`のCookieは`secure`のままにして、HTTPSで配信します。",
        en: "Leave a `sameSite: 'none'` cookie `secure`, and serve over HTTPS.",
      }),
    },
    {
      id: 'page-css',
      title: text({
        ja: 'ページでimportしたCSSが、ほかのページに当たらない',
        en: 'CSS a page imports does not reach other pages',
      }),
      cause: text({
        ja: '`page.tsx`・`not-found.tsx`・`route.ts`・`fallback.tsx`がimportしたCSSや、importしたときに動くコードは、そのファイルを描くページを開くまで読まれません。ほかのページがimportしたCSSに頼っていたページは、同じタブでそのページを開いたあとにしか当たりません。Client ComponentがimportしたCSSは、そのページへのリンクを先読みしたときにも読まれます。importしたときに動くコードは、サーバーではそのプロセスでそのページへの最初のリクエストが来たあとに効き、staticモードではそのページのプリレンダーがほかより先に走ったかどうかで書き出すHTMLが変わることがあります。',
        en: 'The CSS a `page.tsx`, `not-found.tsx`, `route.ts` or `fallback.tsx` imports, and the code that runs as it is imported, are not loaded until a page that renders that file is opened. A page relying on CSS another page imports gets it only once that page has been opened in the same tab. The CSS a Client Component imports is loaded as well when a link to that page is fetched ahead. Code that runs as it is imported takes effect on a server once that page has had its first request in that process, and under static mode the HTML written for a page may change with whether that page was prerendered before it.',
      }),
      fix: text({
        ja: 'すべてのページに要るCSSやコードは、ルートの`layout.tsx`でimportします。',
        en: 'Import the CSS and code every page needs in the root `layout.tsx`.',
      }),
    },
    {
      id: 'css-order',
      title: text({
        ja: 'ページの開き方で変わる見た目',
        en: 'Styles that change with how a page is reached',
      }),
      cause: text({
        ja: 'ページやClient ComponentがimportしたCSSが、自分の要素の外にも当たるセレクターを使っています。一度読んだCSSは外しません。そのページを開いたあとや、リンクを先読みしたあとは、移った先のページにも当たります。1つの要素に2つのClient ComponentのCSSを重ね、同じ詳細度で同じプロパティを書いたときも同じです。どちらが当たるかは`<head>`での順で決まり、その順は保証しません。',
        en: 'CSS a page or a Client Component imports uses a selector that reaches past its own elements. CSS once loaded is never taken out, so once that page has been opened, or a link to it fetched ahead, the CSS applies to every page the tab moves to. The same goes for two Client Components’ CSS on one element, setting the same property with selectors of equal specificity. Which one applies goes by their order in `<head>`, and that order is not guaranteed.',
      }),
      fix: text({
        ja: 'ページやClient ComponentがimportするCSSは、CSS Modulesのクラスのように自分の要素だけに当たるセレクターで書きます。すべてのページに当てるCSSは、ルートの`layout.tsx`でimportします。2つのClient ComponentのCSSで上書きするときは、詳細度を上げるか、ルートの`layout.tsx`がimportするCSSの先頭でカスケードレイヤーの順を宣言します。',
        en: 'Write the CSS a page or a Client Component imports with selectors that reach only its own elements, such as a CSS Module’s classes. Import CSS every page needs in the root `layout.tsx`. Where one Client Component’s CSS overrides another’s, give it a higher specificity, or declare the order of cascade layers at the top of the CSS the root `layout.tsx` imports.',
      }),
    },
    {
      id: 'unused-preload',
      title: text({
        ja: '`… was preloaded using link preload but not used within a few seconds …`',
        en: '`… was preloaded using link preload but not used within a few seconds …`',
      }),
      cause: text({
        ja: 'リンクを先読みしたあと、そのページに移らずにいると出るChromiumの警告です。先読みでは、そのページのServer ComponentのCSSも`<link rel="preload" as="style">`で取得します。このCSSが当たるのは、そのページに移ったときです。staticモードのタッチの端末は画面のリンクを先読みするので、警告が増えます。',
        en: 'Chromium says this when a link was fetched ahead and its page was not visited. A prefetch also fetches that page’s Server Component CSS with `<link rel="preload" as="style">`, and that CSS applies only once the page is visited. Under static mode a touch screen fetches the links on screen ahead, so the warnings add up there.',
      }),
      fix: text({
        ja: 'そのページに移ったときに取得したCSSをそのまま使うので、警告は残しておいて構いません。長い一覧などで減らしたいときは、リンクか囲む要素に`data-k8ordo-prefetch="false"`を付けます。',
        en: 'The CSS fetched is used as it is once the page is visited, so the warning can be left alone. To have fewer of them, as for a long list, mark the link or an element around it `data-k8ordo-prefetch="false"`.',
      }),
    },
    {
      id: 'hydration',
      title: text({
        ja: '本番でだけ出るハイドレーションのエラー',
        en: 'Hydration errors only in production',
      }),
      cause: text({
        ja: 'ルートレイアウトが描画した文書は、まるごとハイドレーションの対象です。CDNの機能でHTMLが書き換えられると、Reactが描画する内容とHTMLが食い違います。Webフォントの埋め込み、メールアドレスの難読化、スクリプトの遅延読み込みがその例です。',
        en: 'The whole document the root layout renders is hydrated. When a CDN feature rewrites the HTML, it no longer matches what React renders. Web-font inlining, email obfuscation and script deferral are such features.',
      }),
      fix: text({
        ja: 'CDNのその機能を切ります。フォントやスクリプトをサイトと同じオリジンから配信すると、CDNが書き換えるものが無くなります。',
        en: 'Turn that feature off. Serving fonts and scripts from your site’s own origin leaves the CDN nothing to rewrite.',
      }),
    },
    {
      id: 'types',
      title: text({
        ja: '生成したあとも出る`no route table is registered`',
        en: '`no route table is registered` with `.k8ordo/` generated',
      }),
      cause: text({
        ja: '`tsconfig.json`の`include`に`.k8ordo/`が含まれていません。`.k8ordo`はドットで始まるので、`".k8ordo"`とディレクトリ名だけを書いても読み込まれません。型はclone直後と同じで、パターンを渡したところが型エラーになります。',
        en: 'The `include` in `tsconfig.json` does not cover `.k8ordo/`. The name starts with a dot, so an entry that names only the directory, `".k8ordo"`, does not pick it up. The types then look as they do right after a clone, and every pattern is a type error.',
      }),
      fix: text({
        ja: '`include`に`.k8ordo/**/*.ts`のようにグロブで書きます。',
        en: 'List it with a glob: `.k8ordo/**/*.ts`.',
      }),
    },
    {
      id: 'fresh-clone',
      title: text({
        ja: 'clone直後の`no route table is registered`',
        en: '`no route table is registered` after a clone',
      }),
      cause: text({
        ja: '`.k8ordo/`は生成物でgitに入らないので、cloneした直後にはまだありません。ルート表が無いあいだ、`PageProps`や`href()`に渡したパターンは、すべて`no route table is registered`の型エラーになります。`env`から読む名前は`no server declaration is registered`、文言は`no locale set is registered`の型エラーになります。',
        en: '`.k8ordo/` is generated and not in git, so a fresh clone does not have it yet. Without the route table, every pattern handed to `PageProps` or `href()` is a type error saying `no route table is registered`. A name read from `env` says `no server declaration is registered`, and a message `no locale set is registered`.',
      }),
      fix: text({
        ja: '`tsc`の前に`k8ordo generate`を実行して、`.k8ordo/`を生成します。ビルドはしないので、CIでも`tsc`の前に置けます。',
        en: 'Run `k8ordo generate` before `tsc`, so `.k8ordo/` is generated. It builds nothing, so it goes before `tsc` in CI as well.',
      }),
    },
    {
      id: 'locales-unexported',
      title: text({
        ja: '`src/i18n.ts does not export …`',
        en: '`src/i18n.ts does not export …`',
      }),
      cause: text({
        ja: '`@k8ordo/i18n`に依存するアプリで、`src/i18n.ts`がロケールの集合を`locales`という名前でexportしていません。`export *`と、型だけのexportは数えません。このとき`@k8ordo/i18n`の`Register`は生成されず、すべての文言が`no locale set is registered`の型エラーになります。',
        en: 'In an application that depends on `@k8ordo/i18n`, `src/i18n.ts` does not export the locale set by the name `locales`. `export *` and a type-only export do not count. `@k8ordo/i18n`’s `Register` is then not generated, and every `text()` call is a type error saying `no locale set is registered`.',
      }),
      fix: text({
        ja: "`src/i18n.ts`から、`export const locales = defineLocales(…)`のように名前を付けてexportします。別のモジュールで定義しているなら、`export { locales } from './lib/locales'`でも構いません。",
        en: "Export it from `src/i18n.ts` by name, as in `export const locales = defineLocales(…)`. A set defined in another module can be re-exported with `export { locales } from './lib/locales'`.",
      }),
    },
    {
      id: 'register-missing',
      title: text({
        ja: '生成されない`Register`',
        en: '`Register` not generated',
      }),
      cause: text({
        ja: 'アプリの`package.json`の`dependencies`と`devDependencies`のどちらにも、`@k8ordo/i18n`がありません。ほかのパッケージの依存として入っていても、アプリの依存に無ければ`Register`は生成されません。`src/i18n.ts`が無いときも生成されません。どちらも警告は出ません。',
        en: 'The application’s `package.json` lists `@k8ordo/i18n` in neither `dependencies` nor `devDependencies`. Installed only as another package’s dependency, it does not count, and `Register` is not generated. Nor is it without a `src/i18n.ts`. Neither case warns.',
      }),
      fix: text({
        ja: '`@k8ordo/i18n`をアプリの依存に足します。ロケールの集合は、`src/i18n.ts`から`locales`という名前でexportします。',
        en: 'Add `@k8ordo/i18n` to the application’s dependencies, and export the locale set from `src/i18n.ts` as `locales`.',
      }),
    },
    {
      id: 'grammar',
      title: text({
        ja: '`routes/ holds only page.tsx, …`',
        en: '`routes/ holds only page.tsx, …`',
      }),
      cause: text({
        ja: '`routes/`の中に、`page.tsx`や`layout.tsx`のようなルートのファイルでないものがあります。拡張子だけが違う`page.ts`や、`_parts/`のように`_`で始まるディレクトリの中のファイルも同じです。そのディレクトリにページが無ければ、`declares no route`のエラーも出ます。',
        en: 'A file under `routes/` is not a route file such as `page.tsx` or `layout.tsx`. That includes `page.ts`, with the wrong extension, and a file in a directory whose name starts with `_`, such as `_parts/`. When that directory has no page, the build also reports that it `declares no route`.',
      }),
      fix: text({
        ja: '部品は`src/components/`へ、それ以外のモジュールは`src/lib/`へ移し、importを書き換えます。ページなら拡張子を`.tsx`にします。',
        en: 'Move components to `src/components/` and every other module to `src/lib/`, and update the imports. For a page, use the `.tsx` extension.',
      }),
    },
    {
      id: 'fallback-grammar',
      title: text({
        ja: '`fallback.tsx`の置き場所のエラー',
        en: '`fallback.tsx` placement errors',
      }),
      cause: text({
        ja: '`fallback.tsx`は、パラメータを持つ`page.tsx`の横に置くファイルです。そうでない場所にあると、`routes/<path>: fallback.tsx …`の行がエラーに並びます。どちらのモードでも同じです。',
        en: 'A `fallback.tsx` belongs beside a `page.tsx` that has a parameter. Anywhere else, the error lists a line `routes/<path>: fallback.tsx …`, under either mode.',
      }),
      fix: text({
        ja: '横に`page.tsx`が無いなら、ページのディレクトリへ移します。横の`layout.tsx`は、1つ上のディレクトリへ移すか、中身を`page.tsx`と`fallback.tsx`に入れます。パラメータの無いページの`fallback.tsx`は消します。上のレイアウトがすべてのパラメータを受け取るときも、`fallback.tsx`を消して値を`paths.ts`で返します。',
        en: 'With no `page.tsx` beside it, move the `fallback.tsx` to the page’s directory. Move a `layout.tsx` beside it one directory up, or fold it into `page.tsx` and `fallback.tsx`. Remove a `fallback.tsx` for a page with no parameter. When a layout above receives every parameter, remove the `fallback.tsx` too, and return the values from a `paths.ts`.',
      }),
    },
    {
      id: 'sync-schema',
      title: text({
        ja: '`params: a route file exports … as params, which takes field.object({ … }) …`',
        en: '`params: a route file exports … as params, which takes field.object({ … }) …`',
      }),
      cause: text({
        ja: 'ルートのファイルが、`field.object({ … })`で作っていない値を`params`としてexportしています。zodのスキーマや、手で書いたオブジェクトがこれに当たります。パターンを読む時点でエラーになります。',
        en: 'A route file exports, as `params`, a value `field.object({ … })` did not build, such as a zod schema or an object written by hand. It throws as the pattern is read.',
      }),
      fix: text({
        ja: '`@k8ordo/field`の`field`で宣言を書き直します。読んだ値の変換や、データがあるかどうかの確認は宣言に書けないので、ページで行い、合わなければ`notFound()`を呼びます。',
        en: 'Rewrite the declaration with `field` from `@k8ordo/field`. A transform, or a check that the data exists, has no place in a declaration: make it in the page, and call `notFound()` when it fails.',
      }),
    },
    {
      id: 'server-only',
      title: text({
        ja: "`'server-only' cannot be imported in client build`",
        en: "`'server-only' cannot be imported in client build`",
      }),
      cause: text({
        ja: '`server-only`をimportしたモジュールが、Client Componentから読まれています。エラーの2行目から下が、そこに至ったimportの連鎖です。',
        en: 'A module that imports `server-only` is reached from a Client Component. The lines below the first are the chain of imports that got it there.',
      }),
      fix: text({
        ja: 'Client Componentからは直接importせず、Server Componentで読んだ値をpropsで渡します。',
        en: 'Do not import it from the Client Component. Import it in a Server Component instead, and pass what it gives you down as props.',
      }),
    },
    {
      id: 'functions',
      title: text({
        ja: '`Functions cannot be passed directly to Client Components`',
        en: '`Functions cannot be passed directly to Client Components`',
      }),
      cause: text({
        ja: 'Server ComponentからClient Componentへ、関数をpropsで渡しています。propsはシリアライズして送るので、関数は渡せません。',
        en: 'A Server Component passes a function to a Client Component as a prop. Props are serialized on the way, and a function cannot be.',
      }),
      fix: text({
        ja: '関数を呼んだ結果の値を渡すか、関数をClient Componentの側へ移します。',
        en: 'Pass the value the function returns, or move the function into the Client Component.',
      }),
    },
    {
      id: 'route-hook',
      title: text({
        ja: '`useParams: no matched <Router> above it`',
        en: '`useParams: no matched <Router> above it`',
      }),
      cause: text({
        ja: '`@k8ordo/router`から`useParams()`をimportしています。このフレームワークではブラウザがルート表を持たないので、読むルートがありません。',
        en: '`useParams()` is imported from `@k8ordo/router`. Under this framework the browser holds no route table, so it has no route to read.',
      }),
      fix: text({
        ja: 'ページが受け取った`params`を、propsでClient Componentに渡します。Client Componentの中では、`useMatch()`にパターンを渡しても読めます。',
        en: 'Pass the `params` the page received down to the Client Component as props. Inside the Client Component, `useMatch()` given the pattern reads them too.',
      }),
    },
  ];

  return (
    <DocPage
      introduction={text({
        ja: 'よくある症状の原因と直し方です。エラー文で探すときは、ページの中を検索してください。',
        en: 'Common symptoms, their causes and their fixes. To look up an error, search this page for its wording.',
      })}
      path="/:locale/framework/troubleshooting"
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
          </p>
        </DocSection>
      ))}
    </DocPage>
  );
}
