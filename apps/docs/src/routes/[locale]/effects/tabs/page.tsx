import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const CHANNEL = `type Sync = { type: 'sync'; index: number };

const post = useBroadcastChannel(\`deck:\${slug}\`, {
  parse: parseSync,
  onMessage: ({ index }) => {
    goTo(index);
  },
});

post({ type: 'sync', index: next });`;

const PARSE = `const parseSync = (data: unknown): Sync | undefined =>
  typeof data === 'object' &&
  data !== null &&
  'type' in data &&
  data.type === 'sync' &&
  'index' in data &&
  Number.isInteger(data.index)
    ? { type: 'sync', index: data.index as number }
    : undefined;`;

const NULL_NAME = `const channel = sessionId === null ? null : \`session:\${sessionId}\`;
const post = useBroadcastChannel(channel, { parse: parseSync });`;

export default function EffectsTabsPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`BroadcastChannel`で、同じブラウザのほかのタブとメッセージをやり取りできるようになります。受け取ったメッセージは、使う前に必ず検証します。',
        en: 'Exchange messages with the other tabs of the same browser over a `BroadcastChannel`. What arrives is always checked before you use it.',
      })}
      path="/:locale/effects/tabs"
    >
      <DocSection
        id="channel"
        title={text({ ja: '送信と受信', en: 'Sending and receiving' })}
      >
        <CodeBlock
          callouts={{
            10: text({
              ja: 'イベントハンドラの中で送る',
              en: 'Sent from an event handler',
            }),
          }}
          code={CHANNEL}
          lang="tsx"
          marks={{ 3: 'highlight', 10: 'highlight' }}
          title="deck-sync.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useBroadcastChannel(name, { parse, onMessage })`は、コンポーネントがマウントされている間、`name`という名前の`BroadcastChannel`に参加します。',
              en: '`useBroadcastChannel(name, { parse, onMessage })` joins the `BroadcastChannel` called `name` while the component is mounted.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '返る`post`は、同じチャンネルのほかのタブにメッセージを送る関数です。送ったタブ自身は、自分のメッセージを受け取りません。',
              en: 'It returns `post`, which sends a message to the other tabs on that channel. A tab never receives its own messages.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`onMessage`は、呼ばれる時点で最新の描画のものです。上の例の`goTo`がpropsでも、いまの値を呼びます。',
              en: '`onMessage` is the latest render’s when it runs, so even when `goTo` above is a prop, the current one is called.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="parse" title={text({ ja: '`parse`', en: '`parse`' })}>
        <CodeBlock code={PARSE} lang="ts" title="deck-sync.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`parse`は省略できません。ほかのタブが送るものは、このコードの管理の外にあります。古いデプロイを開いたままのタブや、同じ名前を選んだ別のページが送ることもあります。',
              en: '`parse` is required. What another tab sends is outside this code’s control: an older deployment still open in another tab, or a page that picked the same name.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`onMessage`は、`parse`が受け入れたメッセージだけを受け取ります。`undefined`を返すと、そのメッセージは捨てられます。',
              en: '`onMessage` only sees what `parse` accepts. Return `undefined` to drop a message.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '送るだけで受け取らないコンポーネントも、`parse`を渡します。`post`に渡すメッセージの型は、`parse`が返す型になります。',
              en: 'A sender that receives nothing still passes `parse`: the type of what `post` takes is the type `parse` returns.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="null"
        title={text({ ja: '参加しないとき', en: 'Joining nothing' })}
      >
        <CodeBlock code={NULL_NAME} lang="tsx" title="session-sync.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`name`に`null`を渡すと、どのチャンネルにも参加しません。セッションがまだ始まっていないときに使います。',
              en: '`null` as the `name` joins nothing, for a session that has not started yet.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'そのときに呼んだ`post`は、何も送りません。コンポーネントがマウントされる前に呼んだときも同じです。',
              en: 'Posting then sends nothing, and neither does posting before the component has mounted.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
