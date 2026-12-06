'use client';

import { HiddenValue, useForm } from '@k8ordo/form';
import type { PreparedForm } from '@k8ordo/form';
import { Badge, Button, Code } from '@k8ordo/ui';
import { useState } from 'react';

import * as m from '../../../messages';
import type { ratingForm } from './rating-definition';

import styles from './rating-demo.module.css';

type Props = {
  /** ページの Server Component が `prepareForm(ratingForm)` で導いたもの。 */
  fields: PreparedForm<typeof ratingForm>;
};

const STARS = [1, 2, 3, 4, 5] as const;

// 星のボタンは <input name> を持たない、自前の入力部品の例。値は state に持ち、
// 送信には HiddenValue で載せる
export function RatingDemo({ fields }: Props) {
  const form = useForm(fields);
  const [rating, setRating] = useState(0);
  const [sent, setSent] = useState<string | null>(null);

  return (
    <form
      {...form.props}
      className={styles.form}
      onReset={() => {
        form.props.onReset();
        setRating(0);
        setSent(null);
      }}
      onSubmit={(event) => {
        form.props.onSubmit(event);
        if (event.defaultPrevented) {
          return;
        }
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('rating');
        setSent(typeof value === 'string' ? value : '');
      }}
    >
      <fieldset className={styles.field}>
        <legend className={styles.legend}>
          {m.formCustomInputs.demoLabelRating()}
        </legend>
        <div className={styles.stars}>
          {STARS.map((star) => (
            <Button
              aria-label={m.formCustomInputs.demoStar(star)}
              aria-pressed={rating === star}
              color={star <= rating ? 'primary' : 'base'}
              key={star}
              onClick={() => {
                setRating(star);
              }}
              size="sm"
              variant={star <= rating ? 'solid' : 'outline'}
            >
              {String(star)}
            </Button>
          ))}
        </div>
      </fieldset>
      <HiddenValue {...form.fields.rating.hidden} value={String(rating)} />
      <div className={styles.dirty}>
        <span className={styles.dirtyLabel}>isDirty</span>
        <Badge
          label={String(form.isDirty)}
          tone={form.isDirty ? 'warning' : 'neutral'}
        />
      </div>
      <div className={styles.actions}>
        <Button type="submit" variant="solid">
          {m.formCustomInputs.demoSubmit()}
        </Button>
        <Button color="base" type="reset" variant="outline">
          {m.formCustomInputs.demoReset()}
        </Button>
      </div>
      {sent !== null && (
        <p className={styles.sent}>
          <Code>{`rating=${sent}`}</Code>
        </p>
      )}
    </form>
  );
}
