'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { useAppState } from '@k8ordo/state';
import { Button, Checkbox, FormControl, TextField } from '@k8ordo/ui';

import { inStockOnly, keyword, search, searching } from '../messages/products';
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
      <p data-testid="searching">{searching(current.q)}</p>
      <form className="flex flex-col gap-4" method="get" {...form.props}>
        <FormControl
          errorText={q.error}
          label={keyword()}
          renderInput={(props) => <TextField {...props} {...q.props} />}
          required={q.required}
        />
        <Checkbox {...inStock.props} label={inStockOnly()} />
        <Button type="submit" variant="solid">
          {search()}
        </Button>
      </form>
    </>
  );
}
