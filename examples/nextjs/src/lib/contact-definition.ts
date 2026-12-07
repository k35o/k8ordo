import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

// 定義はモジュールの先頭にあるので、文言は関数で渡す。prepareForm と
// parseForm が呼ぶので、そのときのロケールの文になる
const emailInvalid = () =>
  text({
    ja: 'メールアドレスの形で入力してください',
    en: 'Enter an email address',
  });

export const contactForm = defineForm({
  fields: {
    name: field.string({
      required: true,
      maxLength: 40,
      messages: {
        valueMissing: () =>
          text({ ja: '名前を入力してください', en: 'Enter your name' }),
        tooLong: () =>
          text({
            ja: '名前は40文字までです',
            en: 'A name is at most 40 characters',
          }),
      },
    }),
    email: field.email({
      required: true,
      messages: { valueMissing: emailInvalid, typeMismatch: emailInvalid },
    }),
    body: field.string({ required: true }),
  },
});
