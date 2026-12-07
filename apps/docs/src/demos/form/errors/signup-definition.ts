import { field } from '@k8ordo/field';
import { defineForm, sameAs } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

const demoHandleTooShort = () =>
  text({
    ja: 'ハンドルは3文字以上にしてください',
    en: 'Use at least 3 characters for the handle',
  });

const demoPasswordTooShort = () =>
  text({
    ja: 'パスワードは8文字以上にしてください',
    en: 'Use at least 8 characters for the password',
  });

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
        valueMissing: demoHandleTooShort,
        tooShort: demoHandleTooShort,
        tooLong: () =>
          text({
            ja: 'ハンドルは20文字までです',
            en: 'Keep the handle to 20 characters',
          }),
        patternMismatch: () =>
          text({
            ja: '小文字の英字、数字、アンダースコアだけを使ってください',
            en: 'Use only lowercase letters, digits and underscores',
          }),
      },
    }),
    password: field.password({
      required: true,
      minLength: 8,
      messages: {
        valueMissing: demoPasswordTooShort,
        tooShort: demoPasswordTooShort,
      },
    }),
    confirm: field.password(),
  },
  rules: [
    sameAs('confirm', 'password', () =>
      text({
        ja: 'パスワードが一致しません',
        en: 'The passwords do not match',
      }),
    ),
  ],
});
