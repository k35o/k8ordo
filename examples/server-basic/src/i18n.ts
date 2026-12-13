import { defineLocales } from '@k8ordo/i18n';

// ロケールは [locale] の下のページだけのもの。ほかのページは既定の en で描く
export const locales = defineLocales({
  locales: {
    en: { timeZone: 'UTC' },
    ja: { timeZone: 'Asia/Tokyo' },
  },
});
