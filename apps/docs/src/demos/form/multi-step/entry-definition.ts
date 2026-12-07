import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

const demoEmailInvalid = () =>
  text({
    ja: 'メールアドレスの形式で入力してください',
    en: 'Enter an email address',
  });

const demoMinutesMissing = () =>
  text({ ja: '長さを分で入力してください', en: 'Enter the length in minutes' });

const demoMinutesRange = () =>
  text({
    ja: '5分から60分の間で入力してください',
    en: 'Keep it between 5 and 60 minutes',
  });

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const entryForm = defineForm({
  fields: {
    name: field.string({
      required: true,
      messages: {
        valueMissing: () =>
          text({ ja: '名前を入力してください', en: 'Enter your name' }),
      },
    }),
    email: field.email({
      required: true,
      messages: {
        valueMissing: demoEmailInvalid,
        typeMismatch: demoEmailInvalid,
      },
    }),
    title: field.string({
      required: true,
      messages: {
        valueMissing: () =>
          text({ ja: 'タイトルを入力してください', en: 'Enter a title' }),
      },
    }),
    minutes: field.integer({
      required: true,
      min: 5,
      max: 60,
      messages: {
        valueMissing: demoMinutesMissing,
        badInput: demoMinutesMissing,
        stepMismatch: () =>
          text({ ja: '分は整数で入力してください', en: 'Use whole minutes' }),
        rangeUnderflow: demoMinutesRange,
        rangeOverflow: demoMinutesRange,
      },
    }),
  },
});
