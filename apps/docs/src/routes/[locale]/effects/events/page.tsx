import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const WINDOW = `'use client';

import { useWindowEvent } from '@k8ordo/effects';

export function Slides({ index, onMove }: SlidesProps) {
  useWindowEvent('keydown', (event) => {
    if (event.key === 'ArrowRight') onMove(index + 1);
    if (event.key === 'ArrowLeft') onMove(index - 1);
  });

  return <Slide index={index} />;
}`;

const DOCUMENT = `useDocumentEvent('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save(draft);
});`;

const STOP = `useWindowEvent(presenting ? 'keydown' : null, (event) => {
  if (event.key === 'Escape') setPresenting(false);
});`;

const ELEMENT = `<ul
  ref={(list) => {
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => {
      observer.disconnect();
    };
  }}
/>`;

export default function EffectsEventsPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`window`と`document`が受け取るイベントを、依存配列を書かずに購読できるようになります。要素のイベントは、フックを使わずに書きます。',
        en: 'Listen to the events `window` and `document` receive, with no dependency array. An element’s own events need no hook.',
      })}
      path="/:locale/effects/events"
    >
      <DocSection
        id="window"
        title={text({ ja: '`window`のイベント', en: 'Events on `window`' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: 'いまの`index`を読む',
              en: 'Reads the current `index`',
            }),
          }}
          code={WINDOW}
          lang="tsx"
          marks={{ 6: 'highlight', 7: 'highlight', 8: 'highlight' }}
          title="src/components/slides.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'リスナーは、コンポーネントがマウントされている間に一度だけ`window`へ登録され、アンマウントで外れます。',
              en: 'The listener is added to `window` once while the component is mounted, and removed when it unmounts.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リスナーが呼ぶのは、いつも最新の描画のハンドラです。`index`が変わってもリスナーを登録し直さず、ハンドラは新しい`index`を読みます。依存配列は書きません。',
              en: 'It always calls the latest render’s handler. When `index` changes, nothing is added again, and the handler reads the new `index`. There is no dependency array to write.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "1つ目の引数は`WindowEventMap`のキーで、`event`の型もそのキーに対応します。`'keydown'`なら`KeyboardEvent`です。",
              en: "The first argument is a key of `WindowEventMap`, and the event is typed to match: `'keydown'` gives a `KeyboardEvent`.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="document"
        title={text({ ja: '`document`のイベント', en: 'Events on `document`' })}
      >
        <CodeBlock code={DOCUMENT} lang="tsx" title="draft-editor.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`useDocumentEvent`は、`document`に対して同じことをします。型は`DocumentEventMap`から付きます。上の例は、タブが隠れたときにいまの`draft`を保存します。',
              en: '`useDocumentEvent` does the same on `document`, typed from `DocumentEventMap`. The example saves the current `draft` when the tab is hidden.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="stop" title={text({ ja: '止め方', en: 'Stopping' })}>
        <CodeBlock
          code={STOP}
          lang="tsx"
          marks={{ 1: 'highlight' }}
          title="presentation.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '1つ目の引数に`null`を渡すと、リスナーを外します。上の例は、発表している間だけ`Escape`を受け取ります。',
              en: 'Passing `null` as the first argument removes the listener. The example listens for `Escape` only while presenting.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="elements"
        title={text({ ja: '要素のイベント', en: 'An element’s events' })}
      >
        <CodeBlock
          callouts={{
            5: text({
              ja: '要素が外れるときの後始末を返す',
              en: 'Returns the cleanup for when the element detaches',
            }),
          }}
          code={ELEMENT}
          lang="tsx"
          marks={{ 5: 'highlight', 6: 'highlight', 7: 'highlight' }}
          title="measured-list.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'この2つのフックは、対応する要素が無い`window`と`document`のためのものです。要素のイベントは、その要素の`on*`のpropで受け取ります。全画面の変化も`onFullscreenChange`で受け取れます。',
              en: 'The two hooks are for the targets no element stands for, `window` and `document`. An element’s own events go in its `on*` props, `onFullscreenChange` included.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`on*`のpropが無いものは、上のようにref callbackで登録します。React 19のref callbackは、要素が外れるときに呼ぶ後始末の関数を返せます。`IntersectionObserver`やイベントリスナーも同じ形で書けます。',
              en: 'What has no `on*` prop goes in a ref callback, as above. Since React 19 a ref callback can return the cleanup to run when the element detaches. An `IntersectionObserver` or an event listener takes the same shape.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
