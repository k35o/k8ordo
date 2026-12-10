import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const ANALYTICS = `import { usePageView } from '@k8ordo/router';

export function Analytics() {
  usePageView(({ url, navigationType }) => {
    navigator.sendBeacon(
      '/views',
      JSON.stringify({ path: url.pathname, navigationType }),
    );
  });
  return null;
}`;

export default function RouterPageViewsPage() {
  const usePageViewText = text({
    ja: '`usePageView`',
    en: '`usePageView`',
  });
  const whenCalled = text({
    ja: '関数が呼ばれるとき',
    en: 'When it is called',
  });
  const whenNotCalled = text({
    ja: '関数が呼ばれないとき',
    en: 'When it is not called',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'ユーザーにページを表示するたびに、ページビューをアクセス解析へ送ります。',
        en: 'Send a page view to your analytics each time the visitor is shown a page.',
      })}
      path="/:locale/router/page-views"
    >
      <LearnSection id="where" title={usePageViewText}>
        <CodeCard
          code={ANALYTICS}
          lang="tsx"
          marks={[4, 7]}
          title="src/components/analytics.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`usePageView`は、ユーザーにページを表示するたびに、渡した関数を呼びます。関数が受け取る`url`は表示したページのURLで、`navigationType`はそのページを表示したナビゲーションの種類です。',
              en: '`usePageView` calls the function each time the visitor is shown a page. The function gets the page’s `url` and the `navigationType` that brought it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '関数が呼ばれるのは、ブラウザが画面を表示した後です。そのため、関数の中で`document.title`を読むと、新しいページのタイトルが返ります。',
              en: 'It runs after paint, so `document.title` is already the new page’s.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Analytics`を一番外側のレイアウトに置くと、どのページを表示したときも呼ばれます。ページのコンポーネントに置くと、そのページを表示したときだけ呼ばれます。',
              en: 'Put `Analytics` in the root layout, and it hears every page. Put it in a page, and it hears that page alone.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '関数はいつも最新のpropsを読めるので、`useCallback`で包む必要はありません。',
              en: 'The function always sees the latest props, so it needs no `useCallback`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="count" title={whenCalled}>
        <p>
          <Rich>
            {text({
              ja: '渡した関数は、ページ全体を読み込んだときと、ページを切り替えたときに呼ばれます。リンクや`navigation.navigate()`での切り替えも、戻るボタンや進むボタンでの切り替えも含みます。',
              en: 'It is called when the page first loads, and on every page change: by a link, by `navigation.navigate()`, or by back and forward.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "ページを切り替えたときの`navigationType`は、`'push'`と`'replace'`、`'traverse'`のどれかです。ページ全体を読み込んだときは、再読み込みを表す`'reload'`のこともあります。",
              en: "`navigationType` is `'push'`, `'replace'` or `'traverse'`. On the first load it may also be `'reload'`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "戻るボタンや進むボタンで、ブラウザがキャッシュしていたページをそのまま表示したときも呼ばれます。このときの`navigationType`は`'traverse'`です。",
              en: "It is called, too, when back or forward brings the page back from the browser’s back-forward cache. `navigationType` is then `'traverse'`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="skip" title={whenNotCalled}>
        <ul>
          {[
            () =>
              text({
                ja: '`/products?q=pen`から`/products?q=cup`のように、パスが変わらないナビゲーション',
                en: 'A navigation that keeps the path, such as `/products?q=pen` to `/products?q=cup`',
              }),
            () =>
              text({
                ja: '読み込みの途中で取りやめになったページの切り替え',
                en: 'A page change called off before its page arrived',
              }),
            () =>
              text({
                ja: 'サーバーレンダリング',
                en: 'A server render',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: 'Strict Modeで2回レンダーしても、1回の表示で呼ばれるのは1回だけです。`<Activity>`で隠したコンポーネントをもう一度表示しても、同じページを表示しているあいだは呼ばれません。',
              en: 'Strict Mode and an `<Activity>` hidden and shown again never call it twice for one showing.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
