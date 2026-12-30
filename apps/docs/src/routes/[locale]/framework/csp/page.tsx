import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const POLICY = `script-src 'nonce-…' 'strict-dynamic';
object-src 'none';
base-uri 'none'`;

const ADD = `import { framework } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    framework({
      mode: 'server',
      csp: {
        'img-src': ["'self'", 'https://images.example.com'],
        'connect-src': ["'self'", 'https://api.example.com'],
      },
    }),
  ],
});`;

const DENSITY = `export const densityScript = \`document.documentElement.dataset.density =
  localStorage.getItem('density') ?? 'comfortable';\`;`;

const SCRIPT = `'use client';

import { densityScript } from '../lib/density-script';

export function DensityScript({ nonce }: { nonce?: string }) {
  return <script nonce={nonce}>{densityScript}</script>;
}`;

const NONCE = `import type { LayoutProps } from '@k8ordo/framework';
import { nonce } from '@k8ordo/framework/server';

import { DensityScript } from '../components/density-script';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <DensityScript nonce={nonce()} />
      </head>
      <body>{children}</body>
    </html>
  );
}`;

const HASH = `import { framework, scriptHash } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

import { densityScript } from './src/lib/density-script';

export default defineConfig({
  plugins: [
    framework({
      mode: 'static',
      site: 'https://example.com',
      csp: { 'script-src': [await scriptHash(densityScript)] },
    }),
  ],
});`;

export default function FrameworkCspPage() {
  const policyWritten = text({
    ja: '書かれるポリシー',
    en: 'The policy written',
  });
  const addingSources = text({ ja: 'ソースの追加', en: 'Adding sources' });
  const inlineScript = text({
    ja: 'インラインのスクリプト',
    en: 'An inline script',
  });
  const passingTheNonce = text({
    ja: 'nonceの受け渡し',
    en: 'Passing the nonce',
  });
  const addingTheHash = text({ ja: 'ハッシュの追加', en: 'Adding the hash' });
  return (
    <LearnPage
      introduction={text({
        ja: 'フレームワークが書くContent-Security-Policyに、アプリが読み込むオリジンやインラインのスクリプトを足します。',
        en: 'Add your sources to the Content-Security-Policy the framework writes.',
      })}
      path="/:locale/framework/csp"
    >
      <LearnSection id="policy" title={policyWritten}>
        <CodeCard code={POLICY} lang="text" title="Content-Security-Policy" />
        <p>
          <Rich>
            {text({
              ja: "serverモードでは、どのページにもこのContent-Security-Policyのヘッダーが付きます。`'nonce-…'`には、応答ごとに新しい値が入ります。",
              en: "In server mode, every page carries this Content-Security-Policy header. `'nonce-…'` gets a fresh value with every answer.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "staticモードでは、`<meta charSet>`のすぐ後の`<meta http-equiv>`にポリシーを書きます。`script-src`は、`'self'`とフレームワークが書いたインラインのスクリプトのハッシュです。書き出したファイルに、nonceは入りません。",
              en: "In static mode, the policy is a `<meta http-equiv>` right after `<meta charSet>`. Its `script-src` is `'self'` and the hashes of the inline scripts the framework wrote. A file never carries a nonce.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`style-src`は無いので、スタイルは制限されません。`vite dev`はどちらのモードでもポリシーをヘッダーで送り、`'unsafe-eval'`を足します。staticモードでは、インラインのスクリプトをハッシュの代わりにnonceで許し、`'self'`はビルドと同じです。",
              en: "There is no `style-src`, so styles are not restricted. `vite dev` sends the policy as a header in either mode, with `'unsafe-eval'` added. In static mode it allows inline scripts by nonce instead of by hash, and keeps the build’s `'self'`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="add" title={addingSources}>
        <CodeCard
          code={ADD}
          lang="ts"
          marks={[8, 9, 10]}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`csp`には、ディレクティブごとに足すソースを書きます。例では、画像とAPIのオリジンを`img-src`と`connect-src`に足します。',
              en: '`csp` lists the sources to add per directive. Here it adds the image and API origins to `img-src` and `connect-src`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "フレームワークのソースは外せません。同じソースは1回だけ書かれ、ほかのソースが入ったディレクティブからは`'none'`が消えます。",
              en: "The framework’s own sources cannot be removed. Each source appears once, and `'none'` is dropped where another source joins it.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`responseHeaders()`では、このヘッダーを書けません。`framework()`の`headers`で足したヘッダーは、ページの応答には付きません。どの応答にも、ポリシーは1つだけ付きます。',
              en: '`responseHeaders()` refuses this header, and `framework({ headers })` does not reach pages, so no answer carries two policies.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'staticモードのポリシーは`<meta>`なので、`frame-ancestors`と`report-uri`、`sandbox`は足せません。これらは、ホストでヘッダーとして設定します。',
                en: 'Static mode’s policy is a `<meta>`, so it cannot take `frame-ancestors`, `report-uri` or `sandbox`. Set those as a header at the host.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="inline" title={inlineScript}>
        <CodeCard code={DENSITY} lang="ts" title="src/lib/density-script.ts" />
        <CodeCard
          code={SCRIPT}
          lang="tsx"
          marks={[6]}
          title="src/components/density-script.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '画面を表示する前に動かすスクリプトは、本文を`src/lib/`のモジュールに置き、Client Componentで`<script>`としてレンダーします。本文が、ページごとのペイロードに繰り返し入らないためです。',
              en: 'Keep the text of a script that runs before the first paint in a module under `src/lib/`, and render it as a `<script>` from a Client Component, so the text is not repeated in every page’s payload.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '一番外側のレイアウトが`<head>`に書いたインラインのスクリプトは、最初のスタイルシートより前に移され、ページが表示される前に動きます。',
              en: 'An inline script the root layout writes in `<head>` is moved ahead of the first stylesheet, so it runs before the page paints.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="nonce" title={passingTheNonce}>
        <CodeCard
          code={NONCE}
          lang="tsx"
          marks={[11]}
          title="src/routes/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'serverモードでは、一番外側のレイアウトで`<DensityScript>`の`nonce`に`nonce()`を渡します。`nonce()`は、この応答のインラインのスクリプトに付けるnonceを返します。',
              en: 'In server mode, the root layout passes `nonce()`, the nonce this answer’s inline scripts carry.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="hash" title={addingTheHash}>
        <CodeCard code={HASH} lang="ts" marks={[11]} title="vite.config.ts" />
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、一番外側のレイアウトで`<DensityScript />`をnonceなしでレンダーします。代わりに、`scriptHash`で本文のハッシュを作り、`csp`の`script-src`に足します。',
              en: 'In static mode, the root layout renders `<DensityScript />` with no nonce. Instead, `scriptHash` hashes the text, and `csp` adds it to `script-src`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`scriptHash`は、ブラウザと同じく改行をそろえてからハッシュを取ります。`<script>`の中身と同じ文字列を渡します。',
              en: '`scriptHash` normalizes line breaks as a browser does before hashing. Give it the exact string the `<script>` holds.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
