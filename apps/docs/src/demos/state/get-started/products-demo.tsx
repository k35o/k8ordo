'use client';

import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import { Button, Checkbox, Code } from '@k8ordo/ui';

import { listState } from './list-state';

import styles from './products-demo.module.css';

const PAGE_SIZE = 2;

export function ProductsDemo() {
  const products = [
    {
      id: 'lamp',
      name: text({ ja: 'デスクライト', en: 'Desk lamp' }),
      inStock: true,
    },
    {
      id: 'chair',
      name: text({ ja: '木の椅子', en: 'Wooden chair' }),
      inStock: false,
    },
    {
      id: 'shelf',
      name: text({ ja: '本棚', en: 'Bookshelf' }),
      inStock: true,
    },
    {
      id: 'rug',
      name: text({ ja: 'ラグ', en: 'Rug' }),
      inStock: true,
    },
    {
      id: 'plant',
      name: text({ ja: '鉢植え', en: 'Potted plant' }),
      inStock: false,
    },
    {
      id: 'clock',
      name: text({ ja: '掛け時計', en: 'Wall clock' }),
      inStock: true,
    },
  ] as const;

  const [current, update] = useAppState(listState);
  const matching = products.filter(
    (product) => !current.inStock || product.inStock,
  );
  const pages = Math.ceil(matching.length / PAGE_SIZE);
  // 手で書き換えた ?page=9 のような値でも空の一覧にしないよう、表示だけ丸める
  const page = Math.min(current.page, pages);
  const visible = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const search = listState.href('', current);

  return (
    <div className={styles.root}>
      <Checkbox
        checked={current.inStock}
        label={text({ ja: '在庫があるものだけ', en: 'In stock only' })}
        changeAction={(checked) => {
          update({ inStock: checked, page: 1 });
        }}
      />
      <ul className={styles.list}>
        {visible.map((product) => (
          <li className={styles.product} key={product.id}>
            <span>{product.name}</span>
            <span className={styles.stock}>
              {product.inStock
                ? text({ ja: '在庫あり', en: 'In stock' })
                : text({ ja: '売り切れ', en: 'Sold out' })}
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.pager}>
        <Button
          color="base"
          disabled={page <= 1}
          onClick={() => {
            update({ page: page - 1 }, { history: 'push' });
          }}
          size="sm"
          variant="outline"
        >
          {text({ ja: '前のページ', en: 'Previous page' })}
        </Button>
        <span className={styles.page}>
          {page} / {pages}
        </span>
        <Button
          color="base"
          disabled={page >= pages}
          onClick={() => {
            update({ page: page + 1 }, { history: 'push' });
          }}
          size="sm"
          variant="outline"
        >
          {text({ ja: '次のページ', en: 'Next page' })}
        </Button>
      </div>
      <dl className={styles.values}>
        <dt className={styles.term}>{text({ ja: 'クエリ', en: 'Query' })}</dt>
        <dd className={styles.value}>
          <Code>
            {search === ''
              ? text({
                  ja: 'クエリなし（すべて既定値）',
                  en: 'no query (all defaults)',
                })
              : search}
          </Code>
        </dd>
      </dl>
    </div>
  );
}
