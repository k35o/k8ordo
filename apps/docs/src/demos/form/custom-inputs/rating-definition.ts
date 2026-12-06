import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

import * as m from '../../../messages';

const missing = m.formCustomInputs.demoRatingMissing;

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const ratingForm = defineForm({
  fields: {
    rating: field.integer({
      required: true,
      min: 1,
      max: 5,
      messages: {
        valueMissing: missing,
        badInput: missing,
        stepMismatch: missing,
        rangeUnderflow: missing,
        rangeOverflow: missing,
      },
    }),
  },
});
