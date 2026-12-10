import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const DEFINE = `import { defineResource } from '@k8ordo/effects';

export const weather = defineResource({
  load: async (city: string) => {
    const response = await fetch(
      \`/api/weather?city=\${encodeURIComponent(city)}\`,
    );
    return (await response.json()) as { temperature: number };
  },
});`;

const READ = `'use client';

import { useResource } from '@k8ordo/effects';

import { weather } from '../lib/weather';

export function Weather({ city }: { city: string }) {
  const { temperature } = useResource(weather, city);
  return <p>{temperature}°C</p>;
}`;

const PAGE = `import { Suspense } from 'react';

import { Weather } from '../../components/weather';

export default function WeatherPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Weather city="Tokyo" />
    </Suspense>
  );
}`;

const REFRESH = `'use client';

import { startTransition } from 'react';

import { weather } from '../lib/weather';

export function RefreshWeather({ city }: { city: string }) {
  return (
    <button
      onClick={() => startTransition(() => weather.refresh(city))}
      type="button"
    >
      Refresh
    </button>
  );
}`;

export default function EffectsResourcesPage() {
  const definingAResource = text({
    ja: 'リソースの定義',
    en: 'Defining a resource',
  });
  const reading = text({
    ja: 'コンポーネントからの読み込み',
    en: 'Reading in a component',
  });
  const loadingAgain = text({ ja: '読み込み直し', en: 'Loading again' });
  return (
    <LearnPage
      introduction={text({
        ja: 'ブラウザで読み込む値を、Suspenseで待って読みます。',
        en: 'Load a value in the browser, and read it with Suspense.',
      })}
      path="/:locale/effects/resources"
    >
      <LearnSection id="define" title={definingAResource}>
        <CodeCard
          code={DEFINE}
          lang="ts"
          marks={[3, 4]}
          title="src/lib/weather.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineResource`は、ブラウザで読み込む値を定義します。フックではないので、コンポーネントの外で1回だけ定義します。`load`は、キーを受け取って値を読み込む関数です。例では、都市の名前がキーです。',
              en: '`defineResource` defines a value that loads in the browser. It is not a hook, so define it once in a module. `load` takes a key and loads its value. Here, the key is a city’s name.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`load`は、ブラウザでのレンダー中に呼ばれます。そのため、GETのAPIへの`fetch`やブラウザのAPIのように、読むだけの処理を書きます。Server Functionは呼ばないでください。',
              en: '`load` runs in the browser during a render, so it should only read: a `fetch` of a GET route, or a browser API. Never call a Server Function from it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーで読めるデータには、リソースを使いません。Server ComponentがPromiseを渡し、Client Componentが`use()`で読みます。',
              en: 'Data the server can read needs no resource: a Server Component passes the promise down, and the Client Component reads it with `use()`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="read" title={reading}>
        <CodeCard
          code={READ}
          lang="tsx"
          marks={[8]}
          title="src/components/weather.tsx"
        />
        <CodeCard
          code={PAGE}
          lang="tsx"
          marks={[7]}
          title="src/routes/weather/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useResource`は、リソースとキーを受け取り、そのキーの値を返します。読み込みが終わるまではサスペンドするので、上に`<Suspense>`を置きます。',
              en: '`useResource` takes a resource and a key, and returns the key’s value. It suspends until the value arrives, so put a `<Suspense>` above it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは読み込まず、一番近い`<Suspense>`のfallbackをレンダーします。ブラウザは、ハイドレーションの後に読み込みます。',
              en: 'The server never loads it and renders the nearest `<Suspense>` fallback. The browser loads it after hydration.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "同じキーの値は、ページを開いている間に1回だけ読み込みます。`'Tokyo'`を読むコンポーネントが2つあっても、読み込みは1回です。`load`が失敗すると、一番近いエラーバウンダリにエラーが渡ります。",
              en: "Each key loads once for the life of the page: two components reading `'Tokyo'` load it once. When `load` fails, the error goes to the nearest error boundary.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="refresh" title={loadingAgain}>
        <CodeCard
          code={REFRESH}
          lang="tsx"
          marks={[10]}
          title="src/components/refresh-weather.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`refresh(key)`は、そのキーの値をすぐに読み込み直し、そのキーを読むコンポーネントを再レンダーします。',
              en: '`refresh(key)` loads the key again at once, and re-renders the components that read it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`startTransition`の中で呼ぶと、読み込みが終わるまで現在の値を表示したままにします。外で呼ぶと、一番近い`<Suspense>`のfallbackが出ます。',
              en: 'Inside `startTransition`, the current value stays on screen until the new one arrives. Outside a transition, the nearest `<Suspense>` shows its fallback.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`load`が失敗したキーは、`refresh`を呼ぶまで失敗したままです。',
              en: 'A key whose `load` failed stays failed until `refresh` is called for it.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
