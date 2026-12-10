import { text } from '@k8ordo/i18n';
import { Carousel } from '@k8ordo/ui';

import { CodeCard } from '../../../components/code-card';
import { CodeToggle } from '../../../components/code-toggle';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { Rich } from '../../../components/rich';

import styles from '../../../styles/pages/router.module.css';

const CHANGE_CARDS = [
  {
    id: 'scroll',
    title: () => text({ ja: 'スクロール', en: 'Scroll' }),
    body: () =>
      text({
        ja: '新しいページは先頭から表示されます。`#install`付きのURLなら、`id="install"`の要素から表示されます。',
        en: 'A new page starts at the top, or at the element the URL’s `#` names.',
      }),
  },
  {
    id: 'traverse',
    title: () => text({ ja: '戻るボタンと進むボタン', en: 'Back and forward' }),
    body: () =>
      text({
        ja: '離れたときのスクロール位置に戻ります。',
        en: 'Returns to where the visitor left the page.',
      }),
  },
  {
    id: 'focus',
    title: () => text({ ja: 'フォーカス', en: 'Focus' }),
    body: () =>
      text({
        ja: 'ブラウザが新しいページを開いたときと同じく、ページの先頭に移ります。',
        en: 'Moves to the start of the page, as on a new document.',
      }),
  },
];

const TABLE = `export const routes = defineRoutes({
  '/': Home,
  '/products/:id': ProductPage,
  '/*': NotFound,
});`;

const BEFORE = `<a href={\`/products/\${product.id}\`}>{product.name}</a>

const current = location.pathname.startsWith('/products');
<a aria-current={current ? 'page' : undefined} href="/products">`;

const AFTER = `<a href={href('/products/:id', { id: product.id })}>{product.name}</a>

const current = useMatch('/products/*', { inclusive: true });
<a aria-current={current ? 'page' : undefined} href={href('/products')}>`;

export default function RouterPage() {
  const typedLinks = text({
    ja: '型の付いたリンク',
    en: 'Typed links',
  });
  const pageChanges = text({
    ja: 'ページの切り替え',
    en: 'Page changes',
  });
  return (
    <PackageLanding
      install="pnpm add @k8ordo/router @k8ordo/field"
      name="@k8ordo/router"
      start="/:locale/router/get-started"
      tagline={text({
        ja: 'Navigation APIで動くReactのルーターです。ページの切り替えは、ふつうの`<a>`タグで書きます。リンク先のパスには、URLとページの対応表から型が付きます。',
        en: 'A React router that runs on the Navigation API. Pages change through a plain `<a>`, and the table of URLs and pages types every link.',
      })}
    >
      <LandingSection
        body={text({
          ja: 'パスとコンポーネントの対応を、1か所に書きます。',
          en: 'Paths and their components are written in one place.',
        })}
        title={text({
          ja: 'URLとページの対応表',
          en: 'The route table',
        })}
      >
        <CodeCard
          code={TABLE}
          lang="ts"
          notes={{
            '/products/:id': text({
              ja: ':idの部分がパラメータになる',
              en: 'The :id part becomes a param',
            }),
            '/*': text({
              ja: 'ほかのどれにも合わないパス',
              en: 'Any path nothing else matches',
            }),
          }}
          title="src/routes.ts"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '表に無いパターンへのリンクは、型エラーになります。',
          en: 'A link to a pattern the table lacks is a type error.',
        })}
        title={typedLinks}
      >
        <CodeToggle
          defaultId="after"
          label={typedLinks}
          options={[
            {
              id: 'before',
              label: text({ ja: 'これまで', en: 'Before' }),
              content: <CodeCard code={BEFORE} lang="tsx" />,
            },
            {
              id: 'after',
              label: '@k8ordo/router',
              content: <CodeCard code={AFTER} lang="tsx" />,
            },
          ]}
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: 'スクロールとフォーカスは、ページを読み込んだときと同じように動きます。',
          en: 'Scroll and focus behave as they do when a page loads.',
        })}
        title={pageChanges}
      >
        <Carousel.Root label={pageChanges} slideSize="sm">
          {CHANGE_CARDS.map((card) => (
            <Carousel.Slide key={card.id} label={card.title()}>
              <div className={styles.frame}>
                <article className={styles.card}>
                  <p className={styles.name}>
                    <Rich>{card.title()}</Rich>
                  </p>
                  <p className={styles.body}>
                    <Rich>{card.body()}</Rich>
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
