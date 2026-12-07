import { field } from '@k8ordo/field';
import { defineForm, requiredWhen } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

const demoDecisionMissing = () =>
  text({ ja: '判定を選んでください', en: 'Choose a decision' });

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const reviewForm = defineForm({
  fields: {
    decision: field.enum(['accept', 'reject'], {
      required: true,
      messages: {
        valueMissing: demoDecisionMissing,
        typeMismatch: demoDecisionMissing,
      },
    }),
    reason: field.string(),
    aspects: field.list(field.enum(['content', 'structure', 'timing']), {
      min: 2,
      messages: {
        tooFew: () =>
          text({
            ja: '観点を2つ以上選んでください',
            en: 'Check at least two aspects',
          }),
      },
    }),
  },
  rules: [
    requiredWhen('reason', 'decision', 'reject', () =>
      text({
        ja: '却下するときは理由を入力してください',
        en: 'Give a reason when rejecting',
      }),
    ),
  ],
});
