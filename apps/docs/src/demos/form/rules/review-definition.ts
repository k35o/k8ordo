import { field } from '@k8ordo/field';
import { defineForm, requiredWhen } from '@k8ordo/form';

import * as m from '../../../messages';

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const reviewForm = defineForm({
  fields: {
    decision: field.enum(['accept', 'reject'], {
      required: true,
      messages: {
        valueMissing: m.formRules.demoDecisionMissing,
        typeMismatch: m.formRules.demoDecisionMissing,
      },
    }),
    reason: field.string(),
    aspects: field.list(field.enum(['content', 'structure', 'timing']), {
      min: 2,
      messages: { tooFew: m.formRules.demoAspectsMin },
    }),
  },
  rules: [
    requiredWhen(
      'reason',
      'decision',
      'reject',
      m.formRules.demoReasonRequired,
    ),
  ],
});
