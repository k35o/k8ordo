import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

import * as m from '../../../messages';

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const orderForm = defineForm({
  fields: {
    items: field.list(
      field.object({
        name: field.string({
          required: true,
          messages: { valueMissing: m.formNested.demoNameMissing },
        }),
        quantity: field.integer({
          required: true,
          min: 1,
          messages: {
            valueMissing: m.formNested.demoQuantityMissing,
            badInput: m.formNested.demoQuantityMissing,
            stepMismatch: m.formNested.demoQuantityWhole,
            rangeUnderflow: m.formNested.demoQuantityMin,
          },
        }),
      }),
      {
        min: 1,
        max: 3,
        messages: {
          tooFew: m.formNested.demoItemsMin,
          tooMany: m.formNested.demoItemsMax,
        },
      },
    ),
  },
});
