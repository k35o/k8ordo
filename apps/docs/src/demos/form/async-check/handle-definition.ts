import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

import * as m from '../../../messages';

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const handleForm = defineForm({
  fields: {
    handle: field.string({
      required: true,
      minLength: 3,
      pattern: '[a-z0-9_]+',
      messages: {
        valueMissing: m.formAsyncCheck.demoHandleTooShort,
        tooShort: m.formAsyncCheck.demoHandleTooShort,
        patternMismatch: m.formAsyncCheck.demoHandlePattern,
      },
    }),
  },
});
