import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const DEFINE = `import { defineResource } from '@k8ordo/effects';

export type Source = { code: string; lang: string };

export const highlighted = defineResource({
  load: async ({ code, lang }: Source) => {
    const query = new URLSearchParams({ code, lang });
    const response = await fetch(\`/api/highlight?\${query}\`);
    return (await response.json()) as HighlightedCode;
  },
});`;

const READ = `'use client';

import { useResource } from '@k8ordo/effects';
import { Suspense, useDeferredValue } from 'react';

import { highlighted } from '../lib/highlighted';
import type { Source } from '../lib/highlighted';

function Highlighted({ code, lang }: Source) {
  const tokens = useResource(highlighted, { code, lang });
  return <Tokens tokens={tokens} />;
}

export function Code({ code, lang }: Source) {
  const deferredCode = useDeferredValue(code);
  return (
    <Suspense fallback={<Plain code={code} />}>
      <Highlighted code={deferredCode} lang={lang} />
    </Suspense>
  );
}`;

const LOAD = `const subscription = defineResource({
  load: async (scope: string) => {
    const { serviceWorker } = navigator;
    const registration = await serviceWorker.getRegistration(scope);
    return (await registration?.pushManager.getSubscription()) ?? null;
  },
});`;

const REFRESH = `const [isPending, startTransition] = useTransition();

<button
  disabled={isPending}
  onClick={() => {
    startTransition(async () => {
      await unsubscribe();
      startTransition(() => {
        subscription.refresh(registrationScope);
      });
    });
  }}
  type="button"
>
  Turn off notifications
</button>;`;

export default function EffectsResourcesPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'ブラウザでしか読めない値を、`<Suspense>`の中で`use()`を使って読めるようになります。読み込みはキーごとに1回で、サーバーでは動きません。',
        en: 'Read a value that only the browser can load, with `use()` under a `<Suspense>`. Each key loads once, and never on the server.',
      })}
      path="/:locale/effects/resources"
    >
      <DocSection id="define" title={text({ ja: '定義', en: 'Defining' })}>
        <CodeBlock
          code={DEFINE}
          lang="ts"
          marks={{ 5: 'highlight' }}
          title="src/lib/highlighted.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineResource({ load })`は、ブラウザで読み込む値を定義します。',
              en: '`defineResource({ load })` defines a value that loads in the browser.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`defineResource`はフックではないので、`'use client'`の無いモジュールに置けます。Server Componentのモジュールからも、同じ定義をimportできます。",
              en: "`defineResource` is not a hook, so it goes in a module without `'use client'`, and a Server Component’s module can import the same definition.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="read" title={text({ ja: '読み取り', en: 'Reading' })}>
        <CodeBlock
          callouts={{
            10: text({
              ja: '値が届くまでサスペンドする',
              en: 'Suspends until the value arrives',
            }),
            15: text({
              ja: '新しいキーの読み込み中も前の値を表示する',
              en: 'Keeps the old value on screen while a new key loads',
            }),
            17: text({
              ja: 'サーバーはこのfallbackを描画する',
              en: 'The server renders this fallback',
            }),
          }}
          code={READ}
          lang="tsx"
          marks={{
            10: 'highlight',
            15: 'highlight',
            17: 'highlight',
          }}
          title="src/components/code.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useResource(resource, key)`は、定義した値を`use()`で読みます。Client Componentから呼びます。',
              en: '`useResource(resource, key)` reads the value with `use()`, from a Client Component.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値が届くまでコンポーネントはサスペンドし、rejectされたらいちばん近いエラーバウンダリが受け取ります。`useResource`の上には`<Suspense>`が必要です。',
              en: 'The component suspends until the value arrives, and a rejection goes to the nearest error boundary. It needs a `<Suspense>` above it.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="once"
        title={text({ ja: 'キーごとに1回', en: 'Once per key' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`load`はキーごとに1回だけ呼ばれます。そのキーを読むコンポーネントは、どの描画でも同じPromiseを受け取ります。',
              en: 'Each key loads once. Every component that reads it, in every render, gets the same promise.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`use()`にはこれが必要です。描画の中で作ったPromiseは描画のたびに新しくなり、いつまでもサスペンドします。',
              en: 'That is what `use()` needs: a promise made during render is new every render and suspends forever.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'キーはJSONで書ける値です。JSONにしたときに同じになる2つのキーは、同じ値を読みます。読み込んだ値は、ページを開いている間ずっと残ります。',
              en: 'A key is anything JSON can write, and two keys that write the same JSON read one entry. Entries are kept for the life of the page.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="server"
        title={text({ ja: 'サーバーでの描画', en: 'On the server' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`useResource`は`use(browser())`でブラウザを求めます。サーバーはいちばん近い`<Suspense>`のfallbackをHTMLに書き、`load`はブラウザでだけ動きます。',
              en: '`useResource` asks for the browser with `use(browser())`. The server writes the nearest `<Suspense>` fallback into its HTML, and `load` runs in the browser alone.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リソースをモジュールで定義しても安全なのは、このためです。サーバーでは、モジュールに置いたキャッシュをすべてのリクエストが共有します。そこで読み込むと、ある訪問者のデータが別の訪問者のページに表示されかねません。',
              en: 'That is also why a resource is safe to define in a module. On the server, one module-level cache would be shared by every request, and one visitor’s data would reach another’s page.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="load"
        title={text({ ja: '`load`に書くもの', en: 'What `load` does' })}
      >
        <CodeBlock code={LOAD} lang="ts" title="src/lib/subscription.ts" />
        <p>
          <Rich>
            {text({
              ja: '`load`は描画の途中で呼ばれるので、読み取りだけを書きます。GETのルートへの`fetch`か、上のようなブラウザのAPIです。',
              en: '`load` runs during a render, so it only reads: a `fetch` of a GET route, or a browser API like the one above.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Server Functionは変更のためのものです。呼んだ時点でフレームワークの状態を更新するので、描画の途中で呼ぶと、描画中に別のコンポーネントを更新することになります。呼び出しも1つずつ順番に処理されます。',
              en: 'A Server Function is for changes. It updates the framework’s state the moment it is called, which during a render is an update of another component while rendering, and calls queue one at a time.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーで読めるデータは、リソースを使わずにサーバーで読みます。Server ComponentがPromiseを渡し、Client Componentが`use()`で読みます。',
              en: 'Data the server can read is better read there, with no resource: a Server Component passes the promise down, and a Client Component reads it with `use()`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="new-key"
        title={text({ ja: '新しいキー', en: 'A new key' })}
      >
        <p>
          <Rich>
            {text({
              ja: '新しいキーが`useDeferredValue`から来るときや、`startTransition`の中で変わるときは、読み込みの間も前の値が表示されたままです。',
              en: 'When the key comes from `useDeferredValue`, as in the first example, or changes inside `startTransition`, the old value stays on screen while the new key loads.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'それ以外では、読み込みの間はfallbackが表示されます。',
              en: 'Otherwise the fallback shows meanwhile.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="refresh"
        title={text({ ja: '`refresh`', en: '`refresh`' })}
      >
        <CodeBlock
          callouts={{
            8: text({
              ja: '`await`のあとはもう一度`startTransition`で包む',
              en: 'Wrapped in `startTransition` again after the `await`',
            }),
          }}
          code={REFRESH}
          lang="tsx"
          marks={{ 8: 'highlight', 9: 'highlight' }}
          title="notification-toggle.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`resource.refresh(key)`は、そのキーをもう一度読み込みます。そのキーを読んでいるコンポーネントは、どれも新しい値で再描画されます。アプリが知っている変更のあとに呼びます。',
              en: '`resource.refresh(key)` loads a key again, and every component reading it renders the new value. Call it after a change you know of.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`startTransition`の中で呼ぶと、新しい値が届くまで今の値が表示されたままです。外で呼ぶと、その間はfallbackが表示されます。',
              en: 'Inside `startTransition`, the current value stays on screen until the new one arrives; outside it, the fallback shows meanwhile.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Reactはまだ`await`をまたいでトランジションを引き継がないので、`await`のあとはもう一度`startTransition`で包みます。',
              en: 'React does not carry a transition across an `await` yet, so wrap the call in `startTransition` again after it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'まだ誰も読んでいないキーを渡すと、そのキーの読み込みを始めます。先に読み込んでおくのにも使えます。',
              en: 'A key nobody reads yet starts loading, so `refresh` also loads ahead.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'rejectされた読み込みは、そのキーではrejectのまま残ります。そのキーを読むコンポーネントは、どれもエラーバウンダリのfallbackを表示します。やり直すには`refresh(key)`を呼び、エラーバウンダリをリセットします。',
                en: 'A rejected load stays rejected for its key, so every reader shows the error boundary’s fallback. To retry, call `refresh(key)` and reset the boundary.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
