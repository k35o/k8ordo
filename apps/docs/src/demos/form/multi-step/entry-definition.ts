import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

import * as m from '../../../messages';

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const entryForm = defineForm({
  fields: {
    name: field.string({
      required: true,
      messages: { valueMissing: m.formMultiStep.demoNameMissing },
    }),
    email: field.email({
      required: true,
      messages: {
        valueMissing: m.formMultiStep.demoEmailInvalid,
        typeMismatch: m.formMultiStep.demoEmailInvalid,
      },
    }),
    title: field.string({
      required: true,
      messages: { valueMissing: m.formMultiStep.demoTitleMissing },
    }),
    minutes: field.integer({
      required: true,
      min: 5,
      max: 60,
      messages: {
        valueMissing: m.formMultiStep.demoMinutesMissing,
        badInput: m.formMultiStep.demoMinutesMissing,
        stepMismatch: m.formMultiStep.demoMinutesWhole,
        rangeUnderflow: m.formMultiStep.demoMinutesRange,
        rangeOverflow: m.formMultiStep.demoMinutesRange,
      },
    }),
  },
});
