import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const ONLINE = `const subscribe = (onChange: () => void) => {
  const controller = new AbortController();
  const { signal } = controller;
  window.addEventListener('online', onChange, { signal });
  window.addEventListener('offline', onChange, { signal });
  return () => {
    controller.abort();
  };
};

export const useOnline = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );`;

const WINDOW_EVENT = `export const useWindowEvent = <K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
): void => {
  const onEvent = useEffectEvent(handler);
  useEffect(() => {
    const controller = new AbortController();
    window.addEventListener(
      type,
      (event) => {
        onEvent(event);
      },
      { signal: controller.signal },
    );
    return () => {
      controller.abort();
    };
  }, [type]);
};`;

export default function EffectsHowItWorksPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/effects`がブラウザとの同期をいつ、どこで行うかと、保証することとしないことが分かります。',
        en: 'When and where `@k8ordo/effects` synchronizes with the browser, and what it does and does not guarantee.',
      })}
      path="/:locale/effects/how-it-works"
    >
      <DocSection
        id="snapshots"
        title={text({ ja: '値を返すフック', en: 'Value hooks' })}
      >
        <CodeBlock
          callouts={{
            14: text({ ja: 'ブラウザで読む値', en: 'Read in the browser' }),
            15: text({
              ja: 'サーバーとハイドレーションで読む値',
              en: 'Read on the server and while hydrating',
            }),
          }}
          code={ONLINE}
          lang="ts"
          marks={{ 14: 'highlight', 15: 'highlight' }}
          title="online.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '値を返す3つのフックは、Reactの`useSyncExternalStore`で作っています。3つ目の引数は、サーバーの描画とハイドレーションの描画で使う値です。',
              en: 'The three value hooks are built on React’s `useSyncExternalStore`. Its third argument is the value for the server render and the hydration render.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハイドレーションが終わると、Reactはすぐにもう一度描画し、2つ目の引数でブラウザの値を読みます。ハイドレーションのあとにマウントしたコンポーネントは、最初の描画から2つ目の引数を使います。',
              en: 'Once hydrated, React renders again straight away and reads the browser’s value from the second argument. A component mounted after hydration uses the second argument from its first render.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="effects"
        title={text({
          ja: '購読の始まりと終わり',
          en: 'When subscriptions start and stop',
        })}
      >
        <CodeBlock
          callouts={{
            5: text({
              ja: 'いつも最新のハンドラを呼ぶ',
              en: 'Always calls the latest handler',
            }),
            18: text({
              ja: '`type`が変わったときだけ登録し直す',
              en: 'Added again only when `type` changes',
            }),
          }}
          code={WINDOW_EVENT}
          lang="ts"
          marks={{ 5: 'highlight', 18: 'highlight' }}
          title="events.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'イベントとチャンネル、タイマー、ポーリングはコンポーネントのeffectで始まります。effectはサーバーでは動かないので、サーバーでは何も購読しません。',
              en: 'Events, channels, timers and polls start in the component’s effect. Effects do not run on the server, so nothing subscribes there.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'アンマウントすると、effectの後始末で止まります。リスナーは`AbortController`でまとめて外します。',
              en: 'On unmount, the effect’s cleanup stops them. Listeners are removed together through an `AbortController`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハンドラやコールバックは`useEffectEvent`で包んでいます。effectの依存は`type`や`name`、`ms`、`running`、`key`だけです。コールバックが変わっても、購読はやり直しません。',
              en: 'Handlers and callbacks are wrapped in `useEffectEvent`, and the effect depends only on `type`, `name`, `ms`, `running` or `key`. A new callback never restarts the subscription.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="scroll"
        title={text({ ja: 'スクロールの記録', en: 'The scroll record' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`useScrollDirection`は、`threshold`の値ごとに記録を1つ持ちます。最初のコンポーネントが購読したときに`scroll`イベントのリスナーを登録し、最後のコンポーネントが購読をやめたときに外します。',
              en: '`useScrollDirection` keeps one record per `threshold`. The first component to subscribe adds the `scroll` listener, and the last one to unsubscribe removes it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '記録は、作られた時点の`window.scrollY`から数え始めます。向きが決まるまでの値は`null`です。',
              en: 'A record counts from `window.scrollY` when it is made, and is `null` until a direction is set.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="polling"
        title={text({ ja: 'ポーリングの流れ', en: 'A round of polling' })}
      >
        <p>
          <Rich>
            {text({
              ja: '1回のポーリングでは`poll`を呼び、返った値を確かめてから、その時間だけ`setTimeout`で待ちます。キーが変わるかアンマウントすると、`AbortController`で中断し、待っているタイマーも止めます。',
              en: 'A round calls `poll`, checks what it resolved to, and waits that long with `setTimeout`. A new key or an unmount aborts it through an `AbortController` and clears the pending timer.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`poll`の失敗はstateに入れ、次の描画でコンポーネントがそのエラーで失敗します。中断したあとに起きた失敗は無視します。',
              en: 'A failure of `poll` is put in state, and the component fails with it in the next render. A failure after an abort is ignored.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="resources"
        title={text({ ja: 'リソースのキャッシュ', en: 'The resource cache' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'リソースは、キーを`JSON.stringify`した文字列ごとにPromiseを1つ持ちます。最初に読まれたときに`load`を呼び、そのPromiseを残します。',
              en: 'A resource holds one promise per key, by the key’s `JSON.stringify`. The first read calls `load` and keeps the promise.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`refresh(key)`はPromiseを新しいものに替え、そのキーを読んでいるコンポーネントを再描画します。描画してから購読するまでの間に替わっていたときも、もう一度描画します。',
              en: '`refresh(key)` replaces the promise and re-renders the components reading that key. A refresh that lands between a render and its subscription re-renders too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`useResource`は最初に`use(browser())`を呼びます。サーバーではそこで止まるので、キャッシュには触れません。',
              en: '`useResource` calls `use(browser())` first. On the server it stops there, so it never touches a cache.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="guarantees"
        title={text({ ja: '保証すること', en: 'Guarantees' })}
      >
        <ul>
          {[
            text({
              ja: '値を返すフックは、サーバーとハイドレーションの描画でサーバーの値を返し、そのすぐあとの描画からブラウザの値を返します。ハイドレーションの食い違いは起きません。',
              en: 'A value hook returns the server’s value on the server and in the hydration render, and the browser’s value right after. Hydration never mismatches.',
            }),
            text({
              ja: '`useResource`のサブツリーはサーバーで描画されず、`load`はブラウザでだけ呼ばれます。',
              en: 'A `useResource` subtree is never rendered on the server, and `load` is called in the browser alone.',
            }),
            text({
              ja: 'ハンドラと`onMessage`、タイマーのコールバック、`poll`は呼ばれる時点で最新の描画のものです。コールバックが変わっても、何もやり直しません。',
              en: 'Handlers, `onMessage`, timer callbacks and `poll` are the latest render’s when they run. Nothing restarts because a callback changed.',
            }),
            text({
              ja: 'リスナーとチャンネル、タイマー、ポーリングはマウントで始まってアンマウントで止まります。実行中の`poll`は`signal`で中断されます。',
              en: 'Listeners, channels, timers and polls start when the component mounts and stop when it unmounts. A poll in flight is aborted through its `signal`.',
            }),
            text({
              ja: 'リソースの`load`は、`refresh`しない限りキーごとに1回だけ呼ばれます。',
              en: 'A resource’s `load` is called once per key until `refresh`.',
            }),
            text({
              ja: '同じ`threshold`の`useScrollDirection`は、どのコンポーネントでも同じ向きを返します。',
              en: '`useScrollDirection` with the same `threshold` returns the same direction in every component.',
            }),
            text({
              ja: '負の`threshold`や待ち時間、ポーリングの間隔は、フックの名前で始まるエラーになります。描画のたびにポーリングをやり直すキーは、型エラーになります。',
              en: 'A negative threshold, delay or poll interval throws an error that starts with the hook’s name. A key that would restart polling every render is a type error.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection
        id="non-guarantees"
        title={text({ ja: '保証しないこと', en: 'Not guaranteed' })}
      >
        <ul>
          {[
            text({
              ja: '値を返すフックから描画した部分は、その境界のハイドレーションが終わるまでサーバーの値で表示されます。',
              en: 'What a value hook renders shows the server’s value until its boundary has hydrated.',
            }),
            text({
              ja: '`useOnline`は`navigator.onLine`を読むだけです。サーバーに接続できるかどうかは確かめません。',
              en: '`useOnline` reads `navigator.onLine` and nothing else. It does not check that a server can be reached.',
            }),
            text({
              ja: '`setFullscreen`は、ブラウザが拒んだときのrejectを処理しません。',
              en: '`setFullscreen` does not handle the rejection when the browser refuses.',
            }),
            text({
              ja: '`useScrollDirection`は、ページ全体の縦のスクロールだけを見ます。要素の中のスクロールは数えません。',
              en: '`useScrollDirection` watches the page’s vertical scroll alone, never a scrolling element inside it.',
            }),
            text({
              ja: '`useBroadcastChannel`は、参加する前や`name`が`null`の間に送ったメッセージを残しません。あとから開いたタブは、それまでのメッセージを受け取りません。',
              en: '`useBroadcastChannel` keeps nothing posted before it joins or while `name` is `null`, and a tab opened later receives none of the earlier messages.',
            }),
            text({
              ja: '`usePolling`は、失敗したあとに自分からやり直しません。タブが隠れている間も止まりません。',
              en: '`usePolling` never retries after a failure on its own, and does not pause while the tab is hidden.',
            }),
            text({
              ja: 'リソースの値は、古くなっても読み直しません。読み直すのは`refresh`を呼んだときだけで、rejectされたキーもそのまま残ります。',
              en: 'A resource never loads again on its own. Only `refresh` loads a key again, and a rejected key stays rejected until then.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>
    </DocPage>
  );
}
