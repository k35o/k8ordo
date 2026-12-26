import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const STATIC = `pnpm exec vite build
pnpm exec vite preview`;

const NODE = `pnpm exec vite build
PORT=8080 node dist/server.js`;

const RUNTIME = `import handler from './dist/rsc/index.js';

Deno.serve((request) => handler(request));`;

const VERCEL = `import { vercel } from '@k8ordo/framework/vercel';
import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    framework({
      mode: 'server',
      deploy: vercel({ regions: ['hnd1'] }),
    }),
  ],
});`;

const BASE = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/docs/',
  plugins: [framework({ mode: 'static', site: 'https://example.com' })],
});`;

export default function FrameworkDeployPage() {
  const staticHost = text({ ja: '静的なホスト', en: 'A static host' });
  const nodeJsServer = text({
    ja: 'Node.jsのサーバー',
    en: 'A Node.js server',
  });
  const otherRuntimes = text({ ja: 'ほかのランタイム', en: 'Other runtimes' });
  const vercelTitle = text({ ja: 'Vercel', en: 'Vercel' });
  const pageUrl = text({ ja: 'ページのURL', en: 'A page’s URL' });
  const basePath = text({ ja: 'ベースのパス', en: 'A base path' });
  return (
    <LearnPage
      introduction={text({
        ja: 'ビルドしたものを、静的なホストかサーバーで配信します。',
        en: 'Serve the build from a static host or a server.',
      })}
      path="/:locale/framework/deploy"
    >
      <LearnSection id="static" title={staticHost}>
        <CodeCard code={STATIC} lang="bash" />
        <p>
          <Rich>
            {text({
              ja: 'staticモードのビルドは、`dist/client/`を書きます。このディレクトリを、そのまま静的なホストに置きます。',
              en: 'A static build writes `dist/client/`. Put that directory on any static host as it is.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vite preview`は、静的なホストと同じように答えます。探す順はURLと同じ名前のファイル、ディレクトリの`index.html`、`_redirects`の規則です。どれも無ければ`404.html`を返します。',
              en: '`vite preview` answers as a static host would: the file, a directory’s `index.html`, then a `_redirects` rule, and `404.html` when none fits.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`fallback.tsx`があると、ビルドは`_redirects`も書きます。NetlifyとCloudflareは、このファイルを読みます。',
              en: 'With a `fallback.tsx`, the build also writes `_redirects`, which Netlify and Cloudflare read.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="node" title={nodeJsServer}>
        <CodeCard code={NODE} lang="bash" marks={[2]} />
        <p>
          <Rich>
            {text({
              ja: 'serverモードのビルドは依存をすべて含むので、`dist/`だけで動きます。',
              en: 'A server build bundles every dependency, so `dist/` runs on its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`node dist/server.js`は、環境変数の`PORT`と`HOST`を読みます。無いときは、`3000`と`localhost`です。',
              en: '`node dist/server.js` reads `PORT` and `HOST`, which default to `3000` and `localhost`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`SIGTERM`か`SIGINT`を受けると、新しい接続を受け付けなくなります。応答中のリクエストと`waitUntil()`のPromiseが終わってから、終了します。',
              en: 'On `SIGTERM` or `SIGINT` it stops listening, finishes the answers under way and every `waitUntil()` promise, then exits.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="runtime" title={otherRuntimes}>
        <CodeCard code={RUNTIME} lang="ts" marks={[3]} title="main.ts" />
        <p>
          <Rich>
            {text({
              ja: '`dist/rsc/index.js`は、`Request`を受け取って`Response`を返す関数をdefault exportします。Node.jsのAPIは、`node:async_hooks`の`AsyncLocalStorage`だけを使います。',
              en: '`dist/rsc/index.js` default-exports a function from a `Request` to a `Response`. Its only Node.js API is `AsyncLocalStorage` from `node:async_hooks`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'この関数は`dist/client/`のファイルを返しません。ファイルのURLには、この関数より先に、`dist/client/`を配信する静的ファイルのサーバーで答えます。ランタイムに`waitUntil`があれば、2つ目の引数に`{ waitUntil }`を渡します。',
              en: 'It serves no files, so put something that serves `dist/client/` in front of it. Where the runtime has a `waitUntil`, pass `{ waitUntil }` as the second argument.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'テストしているランタイムは、Denoだけです。',
              en: 'Deno is tested. Other runtimes are not.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="vercel" title={vercelTitle}>
        <CodeCard code={VERCEL} lang="ts" marks={[9]} title="vite.config.ts" />
        <p>
          <Rich>
            {text({
              ja: '`framework()`の`deploy`に`vercel()`を渡すと、`vite build`の後に`.vercel/output/`も書きます。これを`vercel deploy --prebuilt`でデプロイします。',
              en: 'With `vercel()` as `framework()`’s `deploy`, `vite build` also writes `.vercel/output/`, for `vercel deploy --prebuilt`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vercel()`のオプションは、モードごとに決まっています。ほかのモードのオプションを渡すと、型エラーになります。',
              en: 'Each option of `vercel()` belongs to one mode. An option of the other mode is a type error.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、`dist/client/`のファイルはそのまま配られ、ほかのURLには1つのNode.jsの関数が答えます。`regions`は、その関数を動かすリージョンです。',
              en: 'In server mode, the files are served as they are, and one Node.js function answers every other URL. `regions` says where that function runs.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`waitUntil()`を使うときは、`@vercel/functions`も入れます。入れていないと、ビルドが止まります。',
              en: 'With `waitUntil()`, install `@vercel/functions` too. Without it, the build stops.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="page-url" title={pageUrl}>
        <p>
          <Rich>
            {text({
              ja: 'ページのURLは、`href`が返す1つだけです。`/about/`は`/about`へ転送します。',
              en: 'A page answers at one URL, the one `href` returns: `/about/` is redirected to `/about`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`vercel()`でないホストに静的なビルドを置くときは、ホストの設定で決まります。Cloudflareの既定は、逆に`/about`を`/about/`へ転送します。`fallback.tsx`が無ければ、`assets.html_handling`を`"drop-trailing-slash"`にします。',
              en: 'A static build on a host other than `vercel()` follows that host’s setting. Cloudflare’s default does the opposite, redirecting `/about` to `/about/`: without a `fallback.tsx`, set `assets.html_handling` to `"drop-trailing-slash"`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="base" title={basePath}>
        <CodeCard code={BASE} lang="ts" marks={[5]} title="vite.config.ts" />
        <p>
          <Rich>
            {text({
              ja: 'Viteの`base`を`/docs/`にすると、サイトは`https://example.com/docs/`の下に置かれます。',
              en: 'With Vite’s `base` set to `/docs/`, the site sits under `https://example.com/docs/`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`src/routes/`のファイルは、ベースを含めずに書きます。`src/routes/about/page.tsx`は、`/docs/about`のページです。',
              en: 'The route files are still written from the root: `src/routes/about/page.tsx` is the page of `/docs/about`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`href('/about')`は`/docs/about`を返し、`usePathname()`はベースを除いた`/about`を返します。ベースの外のURLは、404になります。",
              en: "`href('/about')` returns `/docs/about`, and `usePathname()` returns `/about`, without the base. A URL outside the base is a 404.",
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
