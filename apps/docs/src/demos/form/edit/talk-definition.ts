import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { text } from '@k8ordo/i18n';

// 編集する前の値。実際のアプリならデータベースから読んだ 1 件にあたる
export const TALK = { title: 'Navigation API入門', public: true };

// ディレクティブ無し: ページ（Server Component）だけが読む。文言は関数のまま
// 渡すので、描画の中で prepareForm が呼んだときのロケールで引かれる。
export const talkForm = defineForm({
  fields: {
    title: field.string({
      required: true,
      maxLength: 60,
      messages: {
        valueMissing: () =>
          text({ ja: 'タイトルを入力してください', en: 'Enter a title' }),
        tooLong: () =>
          text({
            ja: 'タイトルは60文字までです',
            en: 'Keep the title to 60 characters',
          }),
      },
    }),
    public: field.boolean(),
  },
});
