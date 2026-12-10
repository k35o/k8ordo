'use client';

import { text } from '@k8ordo/i18n';
import { defineRoutes, href, matchPath } from '@k8ordo/router';
import type { Match, MatchablePattern, ParamValue } from '@k8ordo/router';
import { Button } from '@k8ordo/ui';
import type { ComponentType } from 'react';

import { Rich } from '../../components/rich';

import styles from './shop.module.css';

// 窓の中の表はこのサイトの表ではない。生成された Register がパターンの型を
// サイトの表に絞っているので、窓の表のパターンを渡すところでだけ型を広げる
/** The shop's page names, shared with the window's links. */
export const homeLabel = () => text({ ja: 'ホーム', en: 'Home' });
export const productsLabel = () => text({ ja: '商品', en: 'Products' });

export const linkTo = href as unknown as (
  pattern: string,
  params?: Readonly<Record<string, ParamValue | readonly ParamValue[]>>,
) => string;

export const matches = (pattern: string, pathname: string) =>
  matchPath(pattern as MatchablePattern, pathname, { inclusive: true });

const PRODUCTS = [
  { id: '42', name: () => text({ ja: 'キーボード', en: 'Keyboard' }) },
  { id: '7', name: () => text({ ja: 'マウス', en: 'Mouse' }) },
];

type ShopProps = { match: Match; go: (pathname: string) => void };

function Home({ go }: ShopProps) {
  return (
    <div className={styles.page}>
      <p className={styles.title}>{homeLabel()}</p>
      <p className={styles.line}>
        {text({
          ja: '商品の一覧から選んでください。',
          en: 'Pick something from the products.',
        })}
      </p>
      <div className={styles.actions}>
        <Button
          onClick={() => {
            go(linkTo('/products'));
          }}
          size="sm"
        >
          {productsLabel()}
        </Button>
      </div>
    </div>
  );
}

function ProductList({ go }: ShopProps) {
  return (
    <div className={styles.page}>
      <p className={styles.title}>{productsLabel()}</p>
      <div className={styles.actions}>
        {PRODUCTS.map((product) => (
          <Button
            color="base"
            key={product.id}
            onClick={() => {
              go(linkTo('/products/:id', { id: product.id }));
            }}
            size="sm"
            variant="outline"
          >
            {product.name()}
          </Button>
        ))}
      </div>
    </div>
  );
}

function ProductPage({ match, go }: ShopProps) {
  const product = PRODUCTS.find((entry) => entry.id === match.params.id);
  return (
    <div className={styles.page}>
      <p className={styles.title}>
        {product === undefined ? productsLabel() : product.name()}
      </p>
      <p className={styles.line}>
        {product === undefined
          ? text({
              ja: 'この番号の商品はありません。',
              en: 'No product has this number.',
            })
          : `${text({
              ja: '商品番号',
              en: 'Product number',
            })} ${product.id}`}
      </p>
      <div className={styles.actions}>
        <Button
          color="base"
          onClick={() => {
            go(linkTo('/products'));
          }}
          size="sm"
          variant="outline"
        >
          {text({ ja: '一覧へ戻る', en: 'Back to the list' })}
        </Button>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className={styles.page}>
      <p className={styles.title}>
        {text({
          ja: '見つかりません',
          en: 'Not found',
        })}
      </p>
      <p className={styles.line}>
        <Rich>
          {text({
            ja: '表のどれにも合わないパスは、`/*`のページになります。',
            en: 'A path nothing else matches renders the `/*` page.',
          })}
        </Rich>
      </p>
    </div>
  );
}

export const shop = defineRoutes({
  '/': Home,
  '/products': ProductList,
  '/products/:id': ProductPage,
  '/*': NotFound,
});

export function ShopPage({ match, go }: ShopProps) {
  // 表の部品の型は props を取らない形に広がっている。<Router> と違い、この窓は
  // 照合結果と移動先を props で渡すので、描くところでだけ型を戻す
  const Page = match.stack.at(-1) as ComponentType<ShopProps> | undefined;
  return Page === undefined ? null : <Page go={go} match={match} />;
}
