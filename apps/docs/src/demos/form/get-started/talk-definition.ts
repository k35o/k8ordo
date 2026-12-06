import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

import * as m from '../../../messages';

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      maxLength: 120,
      messages: {
        valueMissing: m.formGetStarted.tryErrorTitle,
        tooLong: m.formGetStarted.tryErrorTitleLong,
      },
    }),
    eventUrl: field.url({
      required: true,
      messages: {
        valueMissing: m.formGetStarted.tryErrorEventUrl,
        typeMismatch: m.formGetStarted.tryErrorEventUrl,
      },
    }),
    minutes: field.integer({
      required: true,
      min: 5,
      max: 60,
      messages: {
        valueMissing: m.formGetStarted.tryErrorMinutes,
        badInput: m.formGetStarted.tryErrorMinutes,
        stepMismatch: m.formGetStarted.tryErrorMinutes,
        rangeUnderflow: m.formGetStarted.tryErrorMinutesMin,
        rangeOverflow: m.formGetStarted.tryErrorMinutesMax,
      },
    }),
  },
});
