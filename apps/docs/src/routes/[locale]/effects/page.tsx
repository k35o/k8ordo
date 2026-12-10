import { text } from '@k8ordo/i18n';
import { Carousel } from '@k8ordo/ui';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import { codeLines } from '../../../components/code-tokens';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { Rich } from '../../../components/rich';
import { EffectsDemo } from '../../../demos/effects/effects-demo';

import styles from '../../../styles/pages/effects.module.css';

const INSTEAD_CARDS = [
  {
    task: () =>
      text({ ja: 'タイトルと`<meta>`', en: 'The title and `<meta>`' }),
    how: () =>
      text({
        ja: 'コンポーネントの中に書く',
        en: 'Write them in the component',
      }),
  },
  {
    task: () => text({ ja: '要素のイベント', en: 'An element’s events' }),
    how: () =>
      text({
        ja: '`on*`のprop、refコールバック',
        en: 'Its `on*` prop or a ref callback',
      }),
  },
  {
    task: () => text({ ja: '画面の幅', en: 'The screen width' }),
    how: () =>
      text({
        ja: 'メディアクエリ、コンテナクエリ',
        en: 'Media and container queries',
      }),
  },
  {
    task: () =>
      text({
        ja: '開いて閉じる部品',
        en: 'A part that opens and closes',
      }),
    how: () =>
      text({
        ja: '`popover`と`<dialog>`',
        en: '`popover` and `<dialog>`',
      }),
  },
  {
    task: () =>
      text({
        ja: 'ブラウザでしかレンダーできない部品',
        en: 'A part only the browser can show',
      }),
    how: () =>
      text({
        ja: '`use(browser())`と`<Suspense>`',
        en: '`use(browser())` and `<Suspense>`',
      }),
  },
  {
    task: () =>
      text({
        ja: 'サーバーで読めるデータ',
        en: 'Data the server can read',
      }),
    how: () =>
      text({
        ja: 'Promiseを渡し、`use()`で読む',
        en: 'Pass a promise and read it with `use()`',
      }),
  },
  {
    task: () =>
      text({
        ja: '外のシステムとの同期',
        en: 'Syncing with a system outside React',
      }),
    how: () =>
      text({
        ja: '`@k8ordo/effects`のフック',
        en: 'A hook from `@k8ordo/effects`',
      }),
  },
];

const BEFORE = `function Slides({ slides }: { slides: string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setIndex(index + 1);
      if (event.key === 'ArrowLeft') setIndex(index - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index]);
  return <p>{slides[index]}</p>;
}`;

const AFTER = `function Slides({ slides }: { slides: string[] }) {
  const [index, setIndex] = useState(0);
  useWindowEvent('keydown', (event) => {
    if (event.key === 'ArrowRight') setIndex(index + 1);
    if (event.key === 'ArrowLeft') setIndex(index - 1);
  });
  return <p>{slides[index]}</p>;
}`;

export default async function EffectsPage() {
  const comparedWithTheCode = text({
    ja: 'これまでのコードと比べる',
    en: 'Compared with the code before',
  });
  const appsWithoutUseeffect = text({
    ja: 'useEffectのないアプリ',
    en: 'Apps without useEffect',
  });
  const codes = {
    keys: await codeLines(
      "useWindowEvent('keydown', (event) => {\n  setKey(event.key);\n});",
    ),
    tabs: await codeLines(
      "const post = useBroadcastChannel('cart', { parse, onMessage });\npost({ count: count + 1 });",
    ),
    timer: await codeLines(
      'const restart = useTimeout(5000, () => setShown(false));\n<button onClick={restart}>Still here</button>',
    ),
    polling: await codeLines(
      'usePolling(jobId, async (id, signal) => {\n  const job = await fetchJob(id, signal);\n  return job.done ? null : 600;\n});',
    ),
    screen: await codeLines(
      'const online = useOnline();\nconst direction = useScrollDirection();\nconst [fullscreen, setFullscreen] = useFullscreen();',
    ),
  };
  return (
    <PackageLanding
      demo={<EffectsDemo codes={codes} />}
      install="pnpm add @k8ordo/effects"
      name="@k8ordo/effects"
      start="/:locale/effects/get-started"
      tagline={text({
        ja: '`useEffect`を書かずに、ウィンドウのイベントやタイマー、データの読み込みを扱います。',
        en: 'Window events, timers and data loading, without writing `useEffect`.',
      })}
    >
      <LandingSection
        body={text({
          ja: 'イベントの登録とクリーンアップはフックが持ち、ハンドラはいつも最新の値を読みます。',
          en: 'The hook owns subscribing and cleaning up, and the handler always reads the latest values.',
        })}
        title={comparedWithTheCode}
      >
        <CodeToggle
          defaultId="after"
          label={comparedWithTheCode}
          options={[
            {
              id: 'before',
              label: text({ ja: 'これまで', en: 'Before' }),
              content: <CodeCard code={BEFORE} lang="tsx" />,
            },
            {
              id: 'after',
              label: '@k8ordo/effects',
              content: <CodeCard code={AFTER} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '`useEffect`は、Reactの外のシステムと同期するための仕組みです。アプリのコードでは使わず、用途ごとにほかの書き方を選びます。',
          en: '`useEffect` is for syncing with systems outside React. Keep it out of application code, and pick another way for each task.',
        })}
        title={appsWithoutUseeffect}
      >
        <Carousel.Root label={appsWithoutUseeffect} slideSize="sm">
          {INSTEAD_CARDS.map((card) => (
            <Carousel.Slide key={card.task()} label={card.task()}>
              <div className={styles.frame}>
                <article className={styles.card}>
                  <p className={styles.task}>
                    <Rich>{card.task()}</Rich>
                  </p>
                  <p className={styles.how}>
                    <Rich>{card.how()}</Rich>
                  </p>
                </article>
              </div>
            </Carousel.Slide>
          ))}
        </Carousel.Root>
      </LandingSection>
    </PackageLanding>
  );
}
