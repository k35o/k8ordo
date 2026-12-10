import { text } from '@k8ordo/i18n';
import { Carousel } from '@k8ordo/ui';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import { codeLines } from '../../../components/code-tokens';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { PageLink } from '../../../components/page-link';
import { Rich } from '../../../components/rich';
import { PlaceDemo } from '../../../demos/state/place-demo';
import {
  placeOf,
  memoryWhere,
  pageWhere,
} from '../../../demos/state/place-states';
import type { Place } from '../../../demos/state/place-states';

import styles from '../../../styles/pages/state.module.css';

const DECLARE = `export const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
});

const [{ page }, update] = useAppState(listState);`;

const BEFORE = `function Notice() {
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('notice') ?? '{}');
        setDismissed(saved?.dismissed === true);
      } catch {
        setDismissed(false);
      }
    };
    read();
    addEventListener('storage', read);
    return () => removeEventListener('storage', read);
  }, []);
  const dismiss = () => {
    localStorage.setItem('notice', JSON.stringify({ dismissed: true }));
    setDismissed(true);
  };
  if (dismissed) return null;
  return <Banner onClose={dismiss} />;
}`;

const AFTER = `const noticeState = defineLocalState('notice', {
  fields: { dismissed: field.boolean() },
});

function Notice() {
  const [{ dismissed }, update] = useAppState(noticeState);
  if (dismissed) return null;
  return <Banner onClose={() => update({ dismissed: true })} />;
}`;

const placeCode = async ({ state, definer, key, field }: Place) =>
  codeLines(
    `const ${state} = ${definer}('${key}', { … });\nconst [{ ${field} }, update] = useAppState(${state});`,
  );

const PLACES = [
  {
    definer: 'definePageState',
    where: pageWhere,
    use: () =>
      text({
        ja: '検索条件、ページ番号、選んだタブ',
        en: 'Search conditions, page numbers, the selected tab',
      }),
  },
  {
    definer: 'defineLocalState',
    where: () => 'localStorage',
    use: () =>
      text({
        ja: '閉じたお知らせ、表示の好み',
        en: 'A dismissed notice, display preferences',
      }),
  },
  {
    definer: 'defineSessionState',
    where: () => 'sessionStorage',
    use: () =>
      text({
        ja: '入力途中の下書き、手順の進み具合',
        en: 'A half-written draft, progress through steps',
      }),
  },
  {
    definer: 'defineCookieState',
    where: () => 'Cookie',
    use: () =>
      text({
        ja: 'サイドバーの開閉、文字の大きさ',
        en: 'A collapsed sidebar, the text size',
      }),
  },
  {
    definer: 'defineMemoryState',
    where: memoryWhere,
    use: () =>
      text({
        ja: 'パレットの開閉、選択中の項目',
        en: 'An open palette, the selected item',
      }),
  },
];

export default async function StatePage() {
  const comparedWithTheCode = text({
    ja: 'これまでのコードと比べる',
    en: 'Compared with the code before',
  });
  const kindsOfState = text({
    ja: 'stateの種類',
    en: 'Kinds of state',
  });
  const codes = {
    url: await placeCode(placeOf('url')),
    local: await placeCode(placeOf('local')),
    session: await placeCode(placeOf('session')),
    cookie: await placeCode(placeOf('cookie')),
    memory: await placeCode(placeOf('memory')),
  };
  return (
    <PackageLanding
      demo={<PlaceDemo codes={codes} />}
      install="pnpm add @k8ordo/state @k8ordo/field"
      name="@k8ordo/state"
      start="/:locale/state/get-started"
      tagline={text({
        ja: 'URLやlocalStorage、Cookieの値を、Reactの`useState`と同じ形で読み書きします。',
        en: 'A React library for values kept in the URL, localStorage or a cookie, read and written the way `useState` is.',
      })}
    >
      <LandingSection
        body={text({
          ja: '型とデフォルト値は、定義に1回だけ書きます。',
          en: 'Types and defaults are written once, in the definition.',
        })}
        title={text({
          ja: '型とデフォルト値を1か所に',
          en: 'Types and defaults in one place',
        })}
      >
        <CodeCard
          code={DECLARE}
          lang="ts"
          notes={{
            definePageState: text({
              ja: 'URLと履歴エントリに置くstateを定義する',
              en: 'Defines a state kept in the URL and a history entry',
            }),
            integer: text({
              ja: '数値で返る。?page=abcのような読めない値は1になる',
              en: 'Comes back as a number; an unreadable ?page=abc reads as 1',
            }),
            useAppState: text({
              ja: 'useStateと同じく、値と更新する関数の組を返す',
              en: 'Returns the value and an updater, as useState does',
            }),
          }}
          title="src/state.ts"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '手で書くと、JSONの解析や壊れた値の扱い、ほかのタブへの追従をコンポーネントごとに書くことになります。',
          en: 'By hand, every component parses the JSON, handles a broken value and follows other tabs itself.',
        })}
        title={comparedWithTheCode}
      >
        <CodeToggle
          defaultId="after"
          label={comparedWithTheCode}
          options={[
            {
              id: 'before',
              label: text({
                ja: 'これまで',
                en: 'Before',
              }),
              content: <CodeCard code={BEFORE} lang="tsx" />,
            },
            {
              id: 'after',
              label: '@k8ordo/state',
              content: <CodeCard code={AFTER} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={
          <>
            <Rich>
              {text({
                ja: 'よく置く値で比べます。いつまで残るかや、サーバーが読めるかは、',
                en: 'Compared by the values each usually holds. How long each value lasts and whether the server reads it are on the ',
              })}
            </Rich>
            <PageLink path="/:locale/state/kinds" />
            {text({
              ja: 'のページにあります。',
              en: ' page.',
            })}
          </>
        }
        title={kindsOfState}
      >
        <Carousel.Root label={kindsOfState} slideSize="sm">
          {PLACES.map((place) => (
            <Carousel.Slide key={place.definer} label={place.definer}>
              <div className={styles.frame}>
                <article className={styles.place}>
                  <p className={styles.definer}>{place.definer}</p>
                  <p className={styles.where}>{place.where()}</p>
                  <dl className={styles.facts}>
                    <div className={styles.fact}>
                      <dt className={styles.term}>
                        {text({
                          ja: 'よく置く値',
                          en: 'Typical values',
                        })}
                      </dt>
                      <dd className={styles.detail}>
                        <Rich>{place.use()}</Rich>
                      </dd>
                    </div>
                  </dl>
                </article>
              </div>
            </Carousel.Slide>
          ))}
        </Carousel.Root>
      </LandingSection>
    </PackageLanding>
  );
}
