import { field } from '@k8ordo/field';
import { defineForm, sameAs } from '@k8ordo/form';

import * as m from '../../../messages';

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const signupForm = defineForm({
  fields: {
    handle: field.string({
      required: true,
      minLength: 3,
      maxLength: 20,
      pattern: '[a-z0-9_]+',
      messages: {
        valueMissing: m.formErrors.demoHandleTooShort,
        tooShort: m.formErrors.demoHandleTooShort,
        tooLong: m.formErrors.demoHandleTooLong,
        patternMismatch: m.formErrors.demoHandlePattern,
      },
    }),
    password: field.password({
      required: true,
      minLength: 8,
      messages: {
        valueMissing: m.formErrors.demoPasswordTooShort,
        tooShort: m.formErrors.demoPasswordTooShort,
      },
    }),
    confirm: field.password(),
  },
  rules: [sameAs('confirm', 'password', m.formErrors.demoMismatch)],
});
