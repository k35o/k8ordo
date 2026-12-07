import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

const demoQuantityMissing = () =>
  text({ ja: '数量を入力してください', en: 'Enter a quantity' });

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const orderForm = defineForm({
  fields: {
    items: field.list(
      field.object({
        name: field.string({
          required: true,
          messages: {
            valueMissing: () =>
              text({ ja: '品名を入力してください', en: 'Enter an item' }),
          },
        }),
        quantity: field.integer({
          required: true,
          min: 1,
          messages: {
            valueMissing: demoQuantityMissing,
            badInput: demoQuantityMissing,
            stepMismatch: () =>
              text({ ja: '整数で入力してください', en: 'Use a whole number' }),
            rangeUnderflow: () =>
              text({ ja: '1以上にしてください', en: 'Order at least one' }),
          },
        }),
      }),
      {
        min: 1,
        max: 3,
        messages: {
          tooFew: () =>
            text({
              ja: '1行以上入力してください',
              en: 'Add at least one item',
            }),
          tooMany: () =>
            text({ ja: '3行までにしてください', en: 'Keep it to three items' }),
        },
      },
    ),
  },
});
