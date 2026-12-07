import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

const tryErrorEventUrl = () =>
  text({ ja: 'イベントのURLを入力してください', en: 'Enter the event URL' });

const tryErrorMinutes = () =>
  text({ ja: '長さを分で入力してください', en: 'Enter the length in minutes' });

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      maxLength: 120,
      messages: {
        valueMissing: () =>
          text({ ja: 'タイトルを入力してください', en: 'Enter a title' }),
        tooLong: () =>
          text({
            ja: 'タイトルは120文字までです',
            en: 'Keep the title to 120 characters',
          }),
      },
    }),
    eventUrl: field.url({
      required: true,
      messages: {
        valueMissing: tryErrorEventUrl,
        typeMismatch: tryErrorEventUrl,
      },
    }),
    minutes: field.integer({
      required: true,
      min: 5,
      max: 60,
      messages: {
        valueMissing: tryErrorMinutes,
        badInput: tryErrorMinutes,
        stepMismatch: tryErrorMinutes,
        rangeUnderflow: () =>
          text({
            ja: '5分以上にしてください',
            en: 'Make it at least 5 minutes',
          }),
        rangeOverflow: () =>
          text({
            ja: '60分以下にしてください',
            en: 'Make it 60 minutes or less',
          }),
      },
    }),
  },
});
