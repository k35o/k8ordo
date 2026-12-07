import { text } from '@k8ordo/i18n';

// コンポーネントのページが共通して持つ見出しとリンク。どのページも同じ文言なので、
// ページごとには書かない

export const storybookLink = () =>
  text({ ja: 'Storybookで見る', en: 'View in Storybook' });

export const importTitle = () => text({ ja: 'インポート', en: 'Import' });

export const usageTitle = () => text({ ja: '使い方', en: 'Usage' });

export const basicUsageTitle = () =>
  text({ ja: '基本的な使い方', en: 'Basic usage' });

export const propsTitle = () => text({ ja: 'Props', en: 'Props' });
