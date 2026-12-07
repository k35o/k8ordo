import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../components/api-entry';
import { DocPage } from '../../../../components/doc-page';
const FROM = '@k8ordo/effects';
const FROM_TESTING = '@k8ordo/effects/testing';

export default function EffectsReferencePage() {
  const eventType = text({
    ja: '受け取るイベントの種類です。変わると、リスナーを登録し直します。`null`の間は何も受け取りません。',
    en: 'The kind of event. When it changes, the listener is added again; `null` listens to nothing.',
  });
  const eventHandler = text({
    ja: 'イベントごとに呼ぶ関数です。呼ばれるのは、いつも最新の描画のものです。',
    en: 'Called with each event, the latest render’s handler each time.',
  });
  const timerCallback = text({
    ja: '呼ぶ関数です。呼ばれるのは最新の描画のものです。',
    en: 'What to call, the latest render’s each time.',
  });

  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/effects`と`@k8ordo/effects/testing`がexportするフックと関数、型の一覧です。',
        en: 'Everything `@k8ordo/effects` and `@k8ordo/effects/testing` export: the hooks, the functions and the types.',
      })}
      path="/:locale/effects/reference"
    >
      <ApiEntry
        from={FROM}
        id="use-online"
        name="useOnline"
        returns={{
          type: 'boolean',
          description: text({
            ja: '`navigator.onLine`の値です。サーバーとハイドレーションの描画では`true`です。',
            en: 'The value of `navigator.onLine`, and `true` on the server and while hydrating.',
          }),
        }}
        signature="useOnline(): boolean"
        summary={text({
          ja: 'ブラウザがネットワークにつながっているかを`navigator.onLine`で返します。`online`と`offline`のイベントで更新します。',
          en: 'Whether the browser has a network connection, as `navigator.onLine` says, following its `online` and `offline` events.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '2つ目の関数は、ブラウザのPromiseを返します。クリックやキー入力の外で呼ぶと、ブラウザが拒んでrejectされます。',
            en: 'The function returns the browser’s promise, which rejects when the browser refuses, as it does outside a click or a key press.',
          }),
          text({
            ja: 'すでに`<html>`が全画面のときの`true`と、全画面でないときの`false`は何もしません。',
            en: '`true` while `<html>` is already fullscreen, and `false` while nothing is, do nothing.',
          }),
        ]}
        from={FROM}
        id="use-fullscreen"
        name="useFullscreen"
        returns={{
          type: '[boolean, (fullscreen: boolean) => Promise<void>]',
          description: text({
            ja: '1つ目は、いずれかの要素が全画面かどうかです。サーバーとハイドレーションの描画では`false`です。2つ目は、`true`で`<html>`を全画面にし、`false`で全画面を終える関数です。',
            en: 'First, whether any element is fullscreen, `false` on the server and while hydrating. Second, a function that puts `<html>` fullscreen with `true` and leaves with `false`.',
          }),
        }}
        signature="useFullscreen(): [boolean, (fullscreen: boolean) => Promise<void>]"
        summary={text({
          ja: 'いずれかの要素が全画面かどうかと、ページ全体の全画面を切り替える関数を返します。',
          en: 'Whether any element is fullscreen, and a function that puts the whole page fullscreen or leaves.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '同じ`threshold`で呼んだコンポーネントは、1つの記録を読みます。',
            en: 'Every component that asks with the same `threshold` reads one record.',
          }),
          text({
            ja: '負の数や有限でない`threshold`は、`useScrollDirection: threshold must be a non-negative number of pixels`で始まるエラーになります。',
            en: 'A negative or non-finite `threshold` throws an error starting with `useScrollDirection: threshold must be a non-negative number of pixels`.',
          }),
        ]}
        from={FROM}
        id="use-scroll-direction"
        name="useScrollDirection"
        params={[
          {
            name: 'options.threshold',
            type: 'number = 0',
            description: text({
              ja: 'ページの先頭からこのピクセル数以内では、下へのスクロールで向きを変えません。',
              en: 'Scrolling down within this many CSS pixels of the top leaves the direction as it was.',
            }),
          },
        ]}
        returns={{
          type: 'ScrollDirection | null',
          description: text({
            ja: "`'up'`か`'down'`です。向きがまだ無いときと、サーバーとハイドレーションの描画では`null`です。",
            en: "`'up'` or `'down'`. `null` until the page has scrolled, and on the server and while hydrating.",
          }),
        }}
        signature={`useScrollDirection(
  options?: ScrollDirectionOptions,
): ScrollDirection | null`}
        summary={text({
          ja: 'ページが最後に縦にスクロールした向きを返します。',
          en: 'Which way the page last scrolled vertically.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '要素のイベントには使いません。その要素の`on*`のpropか、ref callbackで書きます。',
            en: 'Not for an element’s own events: use its `on*` prop, or a ref callback.',
          }),
        ]}
        from={FROM}
        id="use-window-event"
        name="useWindowEvent"
        params={[
          {
            name: 'type',
            type: '(K extends keyof WindowEventMap) | null',
            description: eventType,
          },
          {
            name: 'handler',
            type: '(event: WindowEventMap[K]) => void',
            description: eventHandler,
          },
        ]}
        signature={`useWindowEvent<K extends keyof WindowEventMap>(
  type: K | null,
  handler: (event: WindowEventMap[K]) => void,
): void`}
        summary={text({
          ja: 'コンポーネントがマウントされている間、`window`が受け取る`type`のイベントごとに`handler`を呼びます。',
          en: 'Calls `handler` with each `type` event `window` receives while the component is mounted.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '要素のイベントには使いません。その要素の`on*`のpropか、ref callbackで書きます。',
            en: 'Not for an element’s own events: use its `on*` prop, or a ref callback.',
          }),
        ]}
        from={FROM}
        id="use-document-event"
        name="useDocumentEvent"
        params={[
          {
            name: 'type',
            type: '(K extends keyof DocumentEventMap) | null',
            description: eventType,
          },
          {
            name: 'handler',
            type: '(event: DocumentEventMap[K]) => void',
            description: eventHandler,
          },
        ]}
        signature={`useDocumentEvent<K extends keyof DocumentEventMap>(
  type: K | null,
  handler: (event: DocumentEventMap[K]) => void,
): void`}
        summary={text({
          ja: 'コンポーネントがマウントされている間、`document`が受け取る`type`のイベントごとに`handler`を呼びます。',
          en: 'Calls `handler` with each `type` event `document` receives while the component is mounted.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '送ったタブ自身は、自分のメッセージを受け取りません。',
            en: 'A tab never receives its own messages.',
          }),
        ]}
        from={FROM}
        id="use-broadcast-channel"
        name="useBroadcastChannel"
        params={[
          {
            name: 'name',
            type: 'string | null',
            description: text({
              ja: 'チャンネルの名前です。`null`ならどのチャンネルにも参加しません。',
              en: 'The channel’s name. `null` joins nothing.',
            }),
          },
          {
            name: 'options.parse',
            type: '(data: unknown) => T | undefined',
            description: text({
              ja: '受け取ったデータをメッセージにする関数です。`undefined`を返すと捨てます。省略できません。',
              en: 'Turns what arrived into a message, or returns `undefined` to drop it. Required.',
            }),
          },
          {
            name: 'options.onMessage',
            type: '((message: T) => void) | undefined',
            description: text({
              ja: '`parse`が受け入れたメッセージごとに呼ぶ関数です。呼ばれるのは最新の描画のものです。',
              en: 'Called with each message `parse` accepts, the latest render’s each time.',
            }),
          },
        ]}
        returns={{
          type: '(message: T) => void',
          description: text({
            ja: 'ほかのタブにメッセージを送る関数です。参加していないときは何も送りません。',
            en: 'A function that posts to the other tabs. While joined to nothing, it sends nothing.',
          }),
        }}
        signature={`useBroadcastChannel<T>(
  name: string | null,
  options: BroadcastChannelOptions<T>,
): (message: T) => void`}
        summary={text({
          ja: 'コンポーネントがマウントされている間、`name`という名前の`BroadcastChannel`に参加します。',
          en: 'Joins the `BroadcastChannel` called `name` while the component is mounted.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '負の数や`Infinity`、`NaN`は、`useInterval: ms must be a non-negative number of milliseconds or null`で始まるエラーになります。',
            en: 'A negative, infinite or `NaN` `ms` throws an error starting with `useInterval: ms must be a non-negative number of milliseconds or null`.',
          }),
        ]}
        from={FROM}
        id="use-interval"
        name="useInterval"
        params={[
          {
            name: 'ms',
            type: 'number | null',
            description: text({
              ja: '間隔のミリ秒です。`null`で止まり、値が変わると数え直します。',
              en: 'The interval in milliseconds. `null` stops it, and a new value starts the count again.',
            }),
          },
          {
            name: 'callback',
            type: '() => void',
            description: timerCallback,
          },
        ]}
        signature="useInterval(ms: number | null, callback: () => void): void"
        summary={text({
          ja: 'コンポーネントがマウントされている間、`ms`ミリ秒ごとに`callback`を呼びます。',
          en: 'Calls `callback` every `ms` milliseconds while the component is mounted.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'その前にアンマウントされたときは呼びません。',
            en: 'It is not called if the component unmounts first.',
          }),
          text({
            ja: '負の数や`Infinity`、`NaN`は、`useTimeout:`で始まるエラーになります。',
            en: 'A negative, infinite or `NaN` `ms` throws an error starting with `useTimeout:`.',
          }),
        ]}
        from={FROM}
        id="use-timeout"
        name="useTimeout"
        params={[
          {
            name: 'ms',
            type: 'number | null',
            description: text({
              ja: '待つミリ秒です。`null`で取り消します。',
              en: 'The wait in milliseconds. `null` cancels it.',
            }),
          },
          {
            name: 'callback',
            type: '() => void',
            description: timerCallback,
          },
        ]}
        returns={{
          type: '() => void',
          description: text({
            ja: '`restart`です。呼んだ時点から待ち直し、コンポーネントを再描画します。',
            en: '`restart`, which starts the wait again from now and re-renders the component.',
          }),
        }}
        signature={`useTimeout(
  ms: number | null,
  callback: () => void,
): () => void`}
        summary={text({
          ja: 'マウントから`ms`ミリ秒後に`callback`を一度だけ呼びます。',
          en: 'Calls `callback` once, `ms` milliseconds after the component mounts.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="use-animation-frame"
        name="useAnimationFrame"
        params={[
          {
            name: 'running',
            type: 'boolean',
            description: text({
              ja: '呼ぶかどうかです。`false`で止まります。',
              en: 'Whether to call it. `false` stops it.',
            }),
          },
          {
            name: 'callback',
            type: '(time: DOMHighResTimeStamp) => void',
            description: text({
              ja: '呼ぶ関数です。フレームの時刻を受け取ります。呼ばれるのは最新の描画のものです。',
              en: 'What to call, with the frame’s timestamp. The latest render’s each time.',
            }),
          },
        ]}
        signature={`useAnimationFrame(
  running: boolean,
  callback: (time: DOMHighResTimeStamp) => void,
): void`}
        summary={text({
          ja: 'コンポーネントがマウントされている間、ブラウザが描画するフレームの前ごとに`callback`を呼びます。',
          en: 'Calls `callback` before every frame the browser paints while the component is mounted.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`poll`がrejectされるか、負の数や有限でない数を返すと、ポーリングは止まります。次の描画でコンポーネントがそのエラーで失敗します。',
            en: 'A rejected `poll`, or one that resolves to a negative or non-finite number, stops polling, and the component fails with the error in its next render.',
          }),
          text({
            ja: '`signal`は、キーが変わったときとアンマウントのときに中断されます。',
            en: '`signal` is aborted when the key changes and when the component unmounts.',
          }),
        ]}
        from={FROM}
        id="use-polling"
        name="usePolling"
        params={[
          {
            name: 'key',
            type: 'K | null',
            description: text({
              ja: 'ポーリングをやり直すきっかけの値です。変わると実行中の`poll`を中断して始め直し、`null`で止まります。',
              en: 'What polling restarts on. A new key aborts the call in flight and starts again, and `null` stops polling.',
            }),
          },
          {
            name: 'poll',
            type: '(key: K, signal: AbortSignal) => Promise<number | null>',
            description: text({
              ja: '問い合わせる関数です。次に呼ぶまでのミリ秒か、終えるなら`null`を返します。呼ばれるのは最新の描画のものです。',
              en: 'Asks once, and resolves to the milliseconds until the next call, or `null` to stop. The latest render’s each time.',
            }),
          },
        ]}
        signature={`usePolling<K extends PollingKey>(
  key: K | null,
  poll: (key: K, signal: AbortSignal) => Promise<number | null>,
): void`}
        summary={text({
          ja: 'マウントしたときに`poll`を呼び、`poll`が返したミリ秒のあとにもう一度呼びます。`null`を返すまで繰り返します。',
          en: 'Calls `poll` once the component mounts, then again as many milliseconds later as it resolves to, until it resolves to `null`.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: "フックではなく、`'use client'`の無いモジュールからexportしています。Server Componentのモジュールからも定義をimportできます。",
            en: "It is not a hook, and its module has no `'use client'`, so a Server Component’s module can import a definition too.",
          }),
          text({
            ja: '`load`には読み取りだけを書きます。Server Functionは呼びません。',
            en: '`load` only reads. It never calls a Server Function.',
          }),
        ]}
        from={FROM}
        id="define-resource"
        name="defineResource"
        params={[
          {
            name: 'options.load',
            type: '(key: K) => Promise<T>',
            description: text({
              ja: 'キーの値を読み込む関数です。ブラウザで、描画の途中に呼ばれます。',
              en: 'Loads the value for a key. It runs in the browser, during a render.',
            }),
          },
        ]}
        returns={{
          type: 'Resource<K, T>',
          description: text({
            ja: '`useResource`に渡すリソースです。',
            en: 'The resource to pass to `useResource`.',
          }),
        }}
        signature={`defineResource<K extends ResourceKey, T>(
  options: ResourceOptions<K, T>,
): Resource<K, T>`}
        summary={text({
          ja: 'ブラウザで読み込む値を定義します。読み込みはキーごとに1回で、ページを開いている間残ります。',
          en: 'Defines a value that loads in the browser. Each key loads once and is kept for the life of the page.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '上に`<Suspense>`が必要です。サーバーではいちばん近い`<Suspense>`のfallbackが描画されます。',
            en: 'It needs a `<Suspense>` above it. On the server, the nearest one’s fallback is rendered.',
          }),
          text({
            ja: '新しいキーの読み込み中も前の値を表示するには、`useDeferredValue`のキーを渡すか、`startTransition`の中でキーを変えます。',
            en: 'To keep the old value on screen while a new key loads, pass a key from `useDeferredValue`, or change it inside `startTransition`.',
          }),
        ]}
        from={FROM}
        id="use-resource"
        name="useResource"
        params={[
          {
            name: 'resource',
            type: 'Resource<K, T>',
            description: text({
              ja: '`defineResource`で定義したリソースです。',
              en: 'A resource from `defineResource`.',
            }),
          },
          {
            name: 'key',
            type: 'K',
            description: text({
              ja: '読む値のキーです。JSONにして同じになるキーは、同じ値を読みます。',
              en: 'The key to read. Keys that write the same JSON read one entry.',
            }),
          },
        ]}
        returns={{
          type: 'T',
          description: text({
            ja: '読み込んだ値です。',
            en: 'The loaded value.',
          }),
        }}
        signature={`useResource<K extends ResourceKey, T>(
  resource: Resource<K, T>,
  key: K,
): T`}
        summary={text({
          ja: 'リソースの`key`の値を`use()`で読みます。値が届くまでサスペンドし、rejectされたらいちばん近いエラーバウンダリが受け取ります。',
          en: 'Reads `resource` for `key` with `use()`. The component suspends until the value arrives, and a rejection goes to the nearest error boundary.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '同じリソースを読むテストの間で呼びます。',
            en: 'Call it between tests that read the same resource.',
          }),
        ]}
        from={FROM_TESTING}
        id="reset-resources"
        name="resetResources"
        signature="resetResources(): void"
        summary={text({
          ja: 'すべてのリソースのキャッシュを空にします。次の読み取りで、どのキーももう一度読み込まれます。',
          en: 'Empties every resource’s cache, so the next read of any key loads it again.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="broadcast-channel-options"
        name="BroadcastChannelOptions"
        signature={`type BroadcastChannelOptions<T> = {
  readonly parse: (data: unknown) => T | undefined;
  readonly onMessage?: (message: T) => void;
};`}
        summary={text({
          ja: '`useBroadcastChannel`の2つ目の引数の型です。',
          en: 'The type of `useBroadcastChannel`’s second argument.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="polling-key"
        name="PollingKey"
        signature="type PollingKey = string | number | boolean;"
        summary={text({
          ja: '`usePolling`のキーの型です。`Object.is`で比べるので、プリミティブだけを受け取ります。',
          en: 'The type of `usePolling`’s key. It is compared with `Object.is`, so only primitives are accepted.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'refresh',
            type: '(key: K) => void',
            description: text({
              ja: 'そのキーをもう一度読み込み、読んでいるコンポーネントを再描画します。`startTransition`の中で呼ぶと、新しい値が届くまで今の値を表示します。まだ誰も読んでいないキーは、読み込みを始めます。',
              en: 'Loads the key again and re-renders the components reading it. Inside `startTransition` they keep the current value on screen until the new one arrives. A key nobody reads yet starts loading.',
            }),
          },
        ]}
        from={FROM}
        id="resource"
        name="Resource"
        signature={`type Resource<K extends ResourceKey, T> = {
  readonly refresh: (key: K) => void;
};`}
        summary={text({
          ja: '`defineResource`が返すリソースの型です。',
          en: 'The type of the resource `defineResource` returns.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="resource-key"
        name="ResourceKey"
        signature={`type ResourceKey =
  | string
  | number
  | boolean
  | null
  | readonly ResourceKey[]
  | { readonly [field: string]: ResourceKey };`}
        summary={text({
          ja: 'リソースのキーの型です。JSONで書ける値です。',
          en: 'The type of a resource’s key: anything JSON can write.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="resource-options"
        name="ResourceOptions"
        signature={`type ResourceOptions<K extends ResourceKey, T> = {
  readonly load: (key: K) => Promise<T>;
};`}
        summary={text({
          ja: '`defineResource`の引数の型です。',
          en: 'The type of `defineResource`’s argument.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="scroll-direction"
        name="ScrollDirection"
        signature="type ScrollDirection = 'up' | 'down';"
        summary={text({
          ja: '`useScrollDirection`が返す向きの型です。',
          en: 'The type of the direction `useScrollDirection` returns.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="scroll-direction-options"
        name="ScrollDirectionOptions"
        signature={`type ScrollDirectionOptions = {
  readonly threshold?: number;
};`}
        summary={text({
          ja: '`useScrollDirection`の引数の型です。',
          en: 'The type of `useScrollDirection`’s argument.',
        })}
      />
    </DocPage>
  );
}
