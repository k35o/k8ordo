'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import { Button, Checkbox, Code, FormControl, TextField } from '@k8ordo/ui';

import { jsLiteral } from '../../components/js-literal';
import { demoState } from './demo-state';
import type { searchForm } from './demo-state';

import styles from './form-demo.module.css';

type Props = {
  /** `prepareForm(searchForm)` の結果。Server Component で導かれ、props で渡る。 */
  fields: PreparedForm<typeof searchForm>;
};

export function FormDemo({ fields }: Props) {
  // Server Action の無いサイトなので、送信結果の state は無い
  const form = useForm(fields);
  const { q, min, inStock } = form.fields;
  // フォームが GET で書いた URL を、同じ宣言の state が読み返す
  const [current] = useAppState(demoState);
  const search = demoState.href('', current);

  return (
    <div className={styles.root}>
      <form className={styles.form} method="get" {...form.props}>
        <FormControl
          errorText={q.error}
          label={text({ ja: 'キーワード', en: 'Keyword' })}
          renderInput={(props) => (
            <TextField
              {...props}
              {...q.props}
              defaultValue={current.q}
              type="search"
            />
          )}
          required={q.required}
        />
        <div className={styles.row}>
          <div className={styles.min}>
            <FormControl
              errorText={min.error}
              label={text({ ja: '最小値', en: 'Minimum' })}
              renderInput={(props) => (
                // NumberField は type="text" で描くので、JavaScript が無いと
                // ブラウザが min を検査しない。このデモはその検査も見せる
                <TextField
                  {...props}
                  {...min.props}
                  defaultValue={current.min}
                />
              )}
              required={min.required}
            />
          </div>
          <div className={styles.inStock}>
            <Checkbox
              {...inStock.props}
              defaultChecked={current.inStock}
              label={text({ ja: '在庫ありのみ', en: 'In stock only' })}
            />
          </div>
          <Button type="submit" variant="solid">
            {text({ ja: '絞り込む', en: 'Filter' })}
          </Button>
        </div>
      </form>
      <dl className={styles.values}>
        <dt className={styles.term}>
          {text({ ja: '正規のURL', en: 'Canonical URL' })}
        </dt>
        <dd className={styles.value}>
          <Code>
            {search === ''
              ? text({
                  ja: 'クエリなし（すべて既定値）',
                  en: 'No query (all defaults)',
                })
              : search}
          </Code>
        </dd>
        <dt className={styles.term}>state</dt>
        <dd className={styles.value}>
          <Code>{jsLiteral(current)}</Code>
        </dd>
      </dl>
    </div>
  );
}
