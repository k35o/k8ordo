import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

const demoHandleTooShort = () =>
  text({
    ja: 'ユーザー名は3文字以上にしてください',
    en: 'Use at least 3 characters',
  });

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const handleForm = defineForm({
  fields: {
    handle: field.string({
      required: true,
      minLength: 3,
      pattern: '[a-z0-9_]+',
      messages: {
        valueMissing: demoHandleTooShort,
        tooShort: demoHandleTooShort,
        patternMismatch: () =>
          text({
            ja: '小文字の英字と数字、アンダースコアだけを使ってください',
            en: 'Use only lowercase letters, digits and underscores',
          }),
      },
    }),
  },
});
