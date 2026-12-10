import { text } from '@k8ordo/i18n';

// ui のデモが同じ見本のカードと設定を描くので、文言を 1 か所に置く

export const newBadge = () => text({ ja: '新着', en: 'New' });
export const cardTitle = () => text({ ja: '週のまとめ', en: 'Weekly summary' });
export const notifyLabel = () =>
  text({ ja: 'メールで知らせる', en: 'Email notifications' });
export const openLabel = () => text({ ja: '開く', en: 'Open' });
export const cancelLabel = () => text({ ja: 'キャンセル', en: 'Cancel' });
