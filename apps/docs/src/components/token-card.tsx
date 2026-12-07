'use client';

import { text } from '@k8ordo/i18n';

import type { SemanticToken } from '../theme/design-tokens';

import styles from './token-card.module.css';

const descriptionOf = (name: string): string | null => {
  switch (name) {
    case 'color-fg-base':
      return text({ ja: '本文の文字', en: 'Body text' });
    case 'color-fg-subtle':
      return text({
        ja: 'プレースホルダーなど、最も薄い文字',
        en: 'The faintest text, such as placeholders',
      });
    case 'color-fg-mute':
      return text({
        ja: '説明やキャプションなど、補足の文字',
        en: 'Supporting text, such as descriptions and captions',
      });
    case 'color-fg-inverse':
      return text({ ja: 'bg-inverseの上に置く文字', en: 'Text on bg-inverse' });
    case 'color-fg-info':
      return text({
        ja: '情報メッセージの文字',
        en: 'Informational message text',
      });
    case 'color-fg-success':
      return text({ ja: '成功メッセージの文字', en: 'Success message text' });
    case 'color-fg-warning':
      return text({ ja: '警告メッセージの文字', en: 'Warning message text' });
    case 'color-fg-error':
      return text({ ja: 'エラーメッセージの文字', en: 'Error message text' });
    case 'color-bg-base':
      return text({ ja: 'カードの背景', en: 'Card background' });
    case 'color-bg-raised':
      return text({
        ja: 'モーダルやメニューなど、重ねて開く要素の背景',
        en: 'Background of overlays such as modals and menus',
      });
    case 'color-bg-surface':
      return text({
        ja: '最も外側の背景。ライトではbg-subtleより明るく、ダークでは暗い',
        en: 'The outermost background: lighter than bg-subtle in light mode, darker in dark mode',
      });
    case 'color-bg-subtle':
      return text({ ja: 'ページの背景', en: 'Page background' });
    case 'color-bg-mute':
      return text({ ja: 'ホバー状態の背景', en: 'Hover-state background' });
    case 'color-bg-emphasize':
      return text({
        ja: 'アクティブ状態の背景',
        en: 'Active-state background',
      });
    case 'color-bg-inverse':
      return text({
        ja: '反転した背景。fg-inverseと組み合わせる',
        en: 'Inverted background, paired with fg-inverse',
      });
    case 'color-bg-info':
      return text({
        ja: '情報メッセージの背景',
        en: 'Informational message background',
      });
    case 'color-bg-success':
      return text({
        ja: '成功メッセージの背景',
        en: 'Success message background',
      });
    case 'color-bg-warning':
      return text({
        ja: '警告メッセージの背景',
        en: 'Warning message background',
      });
    case 'color-bg-error':
      return text({
        ja: 'エラーメッセージの背景',
        en: 'Error message background',
      });
    case 'color-border-base':
      return text({
        ja: '入力欄など、標準の線',
        en: 'Standard borders, such as form fields',
      });
    case 'color-border-subtle':
      return text({ ja: '最も薄い線', en: 'The faintest borders' });
    case 'color-border-mute':
      return text({
        ja: '区切りなど、控えめな線',
        en: 'Restrained borders, such as separators',
      });
    case 'color-border-emphasize':
      return text({
        ja: 'ホバー時など、強調する線',
        en: 'Emphasized borders, as on hover',
      });
    case 'color-border-inverse':
      return text({
        ja: 'bg-inverseの上に引く線',
        en: 'Borders on bg-inverse',
      });
    case 'color-border-info':
      return text({
        ja: '情報の線。フォーカスリングにも使う',
        en: 'Information borders, also the focus ring',
      });
    case 'color-border-success':
      return text({ ja: '成功状態の線', en: 'Success-state borders' });
    case 'color-border-warning':
      return text({ ja: '警告状態の線', en: 'Warning-state borders' });
    case 'color-border-error':
      return text({ ja: 'エラー状態の線', en: 'Error-state borders' });
    case 'color-primary-fg':
      return text({
        ja: 'primaryの文字とアイコン',
        en: 'Primary text and icons',
      });
    case 'color-primary-bg':
      return text({
        ja: 'primaryの塗り。solidのボタンなど',
        en: 'Primary fill, as in a solid button',
      });
    case 'color-primary-bg-subtle':
      return text({
        ja: '最も薄いprimaryの背景。選択状態など',
        en: 'The faintest primary background, as in a selected state',
      });
    case 'color-primary-bg-mute':
      return text({
        ja: '控えめなprimaryの背景',
        en: 'Restrained primary background',
      });
    case 'color-primary-bg-emphasize':
      return text({
        ja: 'ホバー時など、強いprimaryの背景',
        en: 'Emphasized primary background, as on hover',
      });
    case 'color-primary-border':
      return text({ ja: 'primaryの線', en: 'Primary borders' });
    case 'color-secondary-fg':
      return text({
        ja: 'secondaryの文字とアイコン',
        en: 'Secondary text and icons',
      });
    case 'color-secondary-bg':
      return text({ ja: 'secondaryの塗り', en: 'Secondary fill' });
    case 'color-secondary-bg-subtle':
      return text({
        ja: '最も薄いsecondaryの背景',
        en: 'The faintest secondary background',
      });
    case 'color-secondary-bg-mute':
      return text({
        ja: '控えめなsecondaryの背景',
        en: 'Restrained secondary background',
      });
    case 'color-secondary-bg-emphasize':
      return text({
        ja: 'ホバー時など、強いsecondaryの背景',
        en: 'Emphasized secondary background, as on hover',
      });
    case 'color-secondary-border':
      return text({ ja: 'secondaryの線', en: 'Secondary borders' });
    case 'color-group-primary':
      return text({ ja: '1つ目の系列', en: 'First data series' });
    case 'color-group-secondary':
      return text({ ja: '2つ目の系列', en: 'Second data series' });
    case 'color-group-tertiary':
      return text({ ja: '3つ目の系列', en: 'Third data series' });
    case 'color-group-quaternary':
      return text({ ja: '4つ目の系列', en: 'Fourth data series' });
    default:
      return null;
  }
};

export function TokenCard({
  token,
  type = 'fill',
}: {
  token: SemanticToken;
  type?: 'fill' | 'border';
}) {
  const description = descriptionOf(token.name);

  return (
    // 白いページの上に白いカードを置くと、ダークでは影が見えずに地に溶けるので、ページの地の面にする
    <div className={styles.card}>
      <div className={styles.body}>
        <div
          className={styles.swatch}
          style={
            type === 'border'
              ? { border: `2px solid var(--${token.name})` }
              : { backgroundColor: `var(--${token.name})` }
          }
        />
        <div className={styles.text}>
          <p className={styles.name}>{token.name}</p>
          <p className={styles.values}>
            Light <span className={styles.value}>{token.light}</span>
            {' · '}
            Dark <span className={styles.value}>{token.dark}</span>
          </p>
          {description === null ? null : (
            <p className={styles.description}>{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
