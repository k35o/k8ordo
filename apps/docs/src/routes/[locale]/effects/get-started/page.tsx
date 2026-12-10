import { text } from '@k8ordo/i18n';

import { TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';
import { KeyDemo } from '../../../../demos/effects/get-started/key-demo';

const SLIDES = `'use client';

import { useWindowEvent } from '@k8ordo/effects';
import { useState } from 'react';

export function Slides({ slides }: { slides: string[] }) {
  const [index, setIndex] = useState(0);
  useWindowEvent('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      setIndex(Math.min(index + 1, slides.length - 1));
    }
    if (event.key === 'ArrowLeft') setIndex(Math.max(index - 1, 0));
  });
  return <p>{slides[index]}</p>;
}`;

const ONLINE = `const online = useOnline();
return online ? null : <p>You are offline.</p>;`;

export default function EffectsGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/effects')}
      path="/:locale/effects/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/effects" />
        <p>
          <Rich>
            {text({
              ja: 'フックは、Client Componentで呼びます。プロバイダも設定も要りません。',
              en: 'Call the hooks in Client Components. No provider or setup is needed.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="use"
        title={text({
          ja: 'イベントを受け取る',
          en: 'Listen to an event',
        })}
      >
        <CodeCard
          code={SLIDES}
          lang="tsx"
          marks={[8]}
          title="src/components/slides.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useWindowEvent`は、`window`のイベントを受け取ります。例では、`keydown`を受け取り、矢印キーでスライドを切り替えます。',
              en: '`useWindowEvent` listens to a `window` event. Here it listens to `keydown`, and the arrow keys change the slide.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'リスナーは、コンポーネントがマウントされている間だけ付きます。アンマウントすると外れます。',
              en: 'The listener is there only while the component is mounted, and goes when it unmounts.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'イベントのたびに、最新のレンダーで渡したハンドラが呼ばれます。そのため、ハンドラで`index`を読んでも依存配列は要りません。',
              en: 'Each event calls the handler from the latest render, so the handler reads `index` with no dependency list.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="value"
        title={text({ ja: '値を読む', en: 'Read a value' })}
      >
        <CodeCard code={ONLINE} lang="tsx" marks={[1]} />
        <p>
          <Rich>
            {text({
              ja: '`useOnline`は、ブラウザがオンラインかどうかを返します。オフラインになると`false`に変わり、例ではお知らせが出ます。',
              en: '`useOnline` returns whether the browser is online. When it goes offline, the value turns `false`, and the notice here appears.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーとハイドレーションのレンダーでは、いつも`true`を返します。そのため、サーバーがレンダーしたHTMLと食い違いません。',
              en: 'On the server and while hydrating, it always returns `true`, so it never disagrees with the HTML the server drew.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: 'キーボードのキーを押すと、押したキーが出ます。',
            en: 'Press a key. The key you pressed shows here.',
          }),
        ]}
        title={text({
          ja: '最後に押したキー',
          en: 'The last key pressed',
        })}
      >
        <KeyDemo />
      </TryIt>
    </LearnPage>
  );
}
