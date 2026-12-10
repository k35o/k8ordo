import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const VIDEO = `'use client';

import { useDocumentEvent, useWindowEvent } from '@k8ordo/effects';
import { useRef } from 'react';

export function Video({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useWindowEvent('keydown', (event) => {
    if (event.key === 'k') video.current?.pause();
  });
  useDocumentEvent('visibilitychange', () => {
    if (document.hidden) video.current?.pause();
  });
  return <video controls ref={video} src={src} />;
}`;

const DRAFT = `'use client';

import { useWindowEvent } from '@k8ordo/effects';
import { useState } from 'react';

export function Draft() {
  const [body, setBody] = useState('');
  useWindowEvent(body === '' ? null : 'beforeunload', (event) => {
    event.preventDefault();
  });
  return (
    <textarea
      aria-label="Draft"
      onChange={(event) => setBody(event.target.value)}
      value={body}
    />
  );
}`;

const PLAYER = `'use client';

import { useBroadcastChannel } from '@k8ordo/effects';
import { useRef } from 'react';

const parse = (data: unknown) =>
  data === 'playing' ? data : undefined;

export function Player({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const post = useBroadcastChannel('player', {
    parse,
    onMessage: () => audio.current?.pause(),
  });
  return (
    <audio
      controls
      onPlay={() => post('playing')}
      ref={audio}
      src={src}
    />
  );
}`;

export default function EffectsEventsPage() {
  const pageEvents = text({
    ja: '`window`と`document`のイベント',
    en: '`window` and `document` events',
  });
  const whileNeeded = text({
    ja: '受け取りの一時停止',
    en: 'Listening only while needed',
  });
  const otherTabs = text({ ja: 'ほかのタブ', en: 'Other tabs' });
  return (
    <LearnPage
      introduction={text({
        ja: '`window`と`document`のイベントを受け取り、ほかのタブとメッセージをやりとりします。',
        en: 'Listen to `window` and `document` events, and exchange messages with other tabs.',
      })}
      path="/:locale/effects/events"
    >
      <LearnSection id="event" title={pageEvents}>
        <CodeCard
          code={VIDEO}
          lang="tsx"
          marks={[8, 11]}
          title="src/components/video.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useWindowEvent`は`window`のイベントを、`useDocumentEvent`は`document`のイベントを受け取ります。例では、`k`のキーを押したときと、タブが隠れたときに動画を止めます。',
              en: '`useWindowEvent` listens to a `window` event, and `useDocumentEvent` to a `document` event. Here, the video pauses when the visitor presses `k` or the tab is hidden.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ハンドラが受け取るイベントの型は、イベントの名前で決まります。`keydown`のハンドラは`KeyboardEvent`を受け取るので、`event.key`を読めます。',
              en: 'The event name decides the type of the event the handler receives. A `keydown` handler receives a `KeyboardEvent`, so it can read `event.key`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どちらのフックも、何も返しません。リスナーを付け直すのは、1つ目の引数が変わったときだけです。',
              en: 'Neither hook returns anything. The listener is added again only when the first argument changes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`onChange`のように、要素のイベントにはフックを使いません。`on*`のpropか、クリーンアップ関数を返すrefコールバックで書きます。',
              en: 'An element’s events, such as `onChange`, need no hook: use its `on*` prop, or a ref callback that returns its cleanup.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="pause" title={whileNeeded}>
        <CodeCard
          code={DRAFT}
          lang="tsx"
          marks={[8]}
          title="src/components/draft.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '1つ目の引数に`null`を渡すと、イベントを受け取りません。例では、下書きが空でない間だけ`beforeunload`を受け取ります。書きかけのままタブを閉じようとすると、ブラウザが確認のダイアログを出します。',
              en: 'Pass `null` as the first argument, and nothing is listened to. Here, `beforeunload` is listened to only while the draft is not empty, so closing the tab with a half-written draft brings up the browser’s confirmation.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="tabs" title={otherTabs}>
        <CodeCard
          code={PLAYER}
          lang="tsx"
          marks={[11, 18]}
          title="src/components/player.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useBroadcastChannel`は、同じオリジンのほかのタブとメッセージをやりとりします。1つ目の引数は、チャンネルの名前です。メッセージは返される`post`で送り、ほかのタブからのメッセージは`onMessage`で受け取ります。',
              en: '`useBroadcastChannel` exchanges messages with the other tabs of the same origin. The first argument names the channel. Send with the `post` it returns, and receive the other tabs’ messages in `onMessage`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "例では、あるタブで再生を始めると`'playing'`を送り、受け取ったタブは再生を止めます。送ったタブには、そのメッセージは届きません。",
              en: "Here, starting playback in one tab posts `'playing'`, and the tabs that receive it pause. A tab never receives its own messages.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのタブでは、古い版のページが開いたままのことがあります。`parse`で届いたデータの形を確かめ、合わないときは`undefined`を返して捨てます。',
              en: 'Another tab may still have an older version of the page open. Check what arrived in `parse`, and return `undefined` to drop what does not fit.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: '再読み込みしても残し、どのタブでも同じにしたい値には、',
                en: 'For a value that should survive a reload and be the same in every tab, use `defineLocalState` from ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/state">
              <InlineCode>@k8ordo/state</InlineCode>
            </LocaleAnchor>
            <Rich>
              {text({
                ja: 'の`defineLocalState`を使います。',
                en: '.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
    </LearnPage>
  );
}
