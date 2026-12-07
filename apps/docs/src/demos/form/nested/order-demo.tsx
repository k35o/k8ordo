'use client';

import { useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';
import { Button, Code, FormControl, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { orderForm } from './order-definition';

import styles from './order-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(orderForm)` で導いたもの。 */
  fields: PreparedForm<typeof orderForm>;
};

// 静的なサイトで送信先が無いので、送れる値になったところで止め、送られる
// はずだった名前と値を並べる。添字の付いた name を見せるのがこのデモの役目
export function OrderDemo({ fields }: Props) {
  const form = useForm(fields);
  const { items } = form.fields;
  const [sent, setSent] = useState<Array<[string, string]> | null>(null);

  return (
    <form
      {...form.props}
      className={styles.form}
      onSubmit={(event) => {
        form.props.onSubmit(event);
        if (event.defaultPrevented) {
          setSent(null);
          return;
        }
        event.preventDefault();
        setSent(
          [...new FormData(event.currentTarget)].map(([name, value]) => [
            name,
            typeof value === 'string' ? value : value.name,
          ]),
        );
      }}
    >
      {items.rows.map((row) => {
        const { name, quantity } = row.fields;
        return (
          <fieldset className={styles.row} key={row.key}>
            <legend className={styles.legend}>
              {text({
                ja: `${String(row.index + 1)}行目`,
                en: `Row ${String(row.index + 1)}`,
              })}
            </legend>
            <div className={styles.name}>
              <FormControl
                errorText={name.error}
                label={text({ ja: '品名', en: 'Item' })}
                renderInput={(props) => (
                  <TextField {...props} {...name.props} autoComplete="off" />
                )}
                required={name.required}
              />
            </div>
            <div className={styles.quantity}>
              <FormControl
                errorText={quantity.error}
                label={text({ ja: '数量', en: 'Quantity' })}
                renderInput={(props) => (
                  <TextField {...props} {...quantity.props} />
                )}
                required={quantity.required}
              />
            </div>
            {items.canRemove && (
              <Button color="base" onClick={row.remove} variant="outline">
                {text({ ja: '消す', en: 'Remove' })}
              </Button>
            )}
          </fieldset>
        );
      })}
      <div className={styles.actions}>
        {items.canAdd && (
          <Button color="base" onClick={items.add} variant="outline">
            {text({ ja: '行を足す', en: 'Add a row' })}
          </Button>
        )}
        <Button type="submit" variant="solid">
          {text({ ja: '送信', en: 'Submit' })}
        </Button>
      </div>
      {sent !== null && (
        <dl className={styles.values}>
          {sent.map(([name, value]) => (
            <div className={styles.entry} key={name}>
              <dt>
                <Code>{name}</Code>
              </dt>
              <dd className={styles.value}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </form>
  );
}
