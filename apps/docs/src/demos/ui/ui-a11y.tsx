import { text } from '@k8ordo/i18n';
import { Card } from '@k8ordo/ui';

import { Rich } from '../../components/rich';

import styles from './ui-a11y.module.css';

const A11Y_ITEMS = [
  {
    id: 'contrast',
    title: () => text({ ja: 'コントラスト', en: 'Contrast' }),
    body: () =>
      text({
        ja: '文字の色は、ページとカードの背景に対してWCAGのAAAを満たします。',
        en: 'Text colors meet WCAG AAA on the page and card grounds.',
      }),
  },
  {
    id: 'high-contrast',
    title: () => text({ ja: '高コントラスト', en: 'High contrast' }),
    body: () =>
      text({
        ja: 'OSのコントラストを上げる設定と、Windowsの強制カラーに合わせて表示します。',
        en: 'The OS high-contrast setting and Windows contrast themes are followed.',
      }),
  },
  {
    id: 'motion',
    title: () => text({ ja: '動きを減らす設定', en: 'Reduce Motion' }),
    body: () =>
      text({
        ja: 'OSで動きを減らす設定にすると、開閉やタブの切り替え、スクロールの動きを止めます。',
        en: 'With reduced motion set in the OS, opening and closing, tab changes and scrolling stop animating.',
      }),
  },
  {
    id: 'keyboard',
    title: () => text({ ja: 'キーボード', en: 'Keyboard' }),
    body: () =>
      text({
        ja: 'キーボードで操作するとフォーカスの位置を示し、処理中のボタンもフォーカスを外しません。',
        en: 'Keyboard focus is always shown, and a busy button keeps it.',
      }),
  },
  {
    id: 'screen-reader',
    title: () => text({ ja: '読み上げ', en: 'Screen readers' }),
    body: () =>
      text({
        ja: 'エラーテキストは入力欄に結び付けて読み上げ、必須のフィールドは「必須」を1回だけ伝えます。',
        en: 'Error messages are tied to their field and announced, and a required field says so once.',
      }),
  },
  {
    id: 'tests',
    title: () => text({ ja: '自動テスト', en: 'Automated tests' }),
    body: () =>
      text({
        ja: 'すべてのストーリーを、ライトとダークの両方でaxeにかけています。',
        en: 'Every story runs through axe in both light and dark.',
      }),
  },
];

export function UiA11y() {
  return (
    <ul className={styles.grid}>
      {A11Y_ITEMS.map((item) => (
        <li className={styles.cell} key={item.id}>
          <Card>
            <div className={styles.item}>
              <h3 className={styles.title}>{item.title()}</h3>
              <p className={styles.body}>
                <Rich>{item.body()}</Rich>
              </p>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
