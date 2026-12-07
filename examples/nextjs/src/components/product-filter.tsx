'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import { Button, Checkbox, FormControl, TextField } from '@k8ordo/ui';

import { productsState } from '../state';
import type { productsForm } from '../state';

type Props = {
  prepared: PreparedForm<typeof productsForm>;
};

export function ProductFilter({ prepared }: Props) {
  const form = useForm(prepared);
  const { q, inStock } = form.fields;
  const [current] = useAppState(productsState);
  return (
    <>
      <p data-testid="searching">
        {current.q === ''
          ? text({ ja: 'すべての商品', en: 'All products' })
          : text({
              ja: `「${current.q}」で絞り込み中`,
              en: `Filtering by “${current.q}”`,
            })}
      </p>
      <form className="flex flex-col gap-4" method="get" {...form.props}>
        <FormControl
          errorText={q.error}
          label={text({ ja: 'キーワード', en: 'Keyword' })}
          renderInput={(props) => <TextField {...props} {...q.props} />}
          required={q.required}
        />
        <Checkbox
          {...inStock.props}
          label={text({ ja: '在庫ありだけ', en: 'In stock only' })}
        />
        <Button type="submit" variant="solid">
          {text({ ja: '絞り込む', en: 'Filter' })}
        </Button>
      </form>
    </>
  );
}
