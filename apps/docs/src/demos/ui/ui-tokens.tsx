import { text } from '@k8ordo/i18n';
import { Card } from '@k8ordo/ui';
import type { ReactNode } from 'react';

import {
  BG_TOKENS,
  FG_TOKENS,
  PRIMARY_TOKENS,
  RADII,
  SECONDARY_TOKENS,
  SHADOWS,
  TEXT_SIZES,
} from '../../theme/design-tokens';
import type { SemanticToken } from '../../theme/design-tokens';

import styles from './ui-tokens.module.css';

const STATUS = /-(info|success|warning|error)$/;
const BORDER = /-border$/;

const COLOR_ROWS = [
  {
    id: 'brand',
    title: () => text({ ja: 'ブランド', en: 'Brand' }),
    tokens: [...PRIMARY_TOKENS, ...SECONDARY_TOKENS].filter(
      ({ name }) => !BORDER.test(name),
    ),
  },
  {
    id: 'status',
    title: () => text({ ja: '状態', en: 'Status' }),
    tokens: [...BG_TOKENS, ...FG_TOKENS].filter(({ name }) =>
      STATUS.test(name),
    ),
  },
  {
    id: 'ground',
    title: () =>
      text({
        ja: '背景と文字',
        en: 'Grounds and text',
      }),
    tokens: [...BG_TOKENS, ...FG_TOKENS].filter(
      ({ name }) => !STATUS.test(name) && !name.endsWith('-inverse'),
    ),
  },
] satisfies ReadonlyArray<{
  id: string;
  title: () => string;
  tokens: readonly SemanticToken[];
}>;

function Group({
  title,
  wide,
  children,
}: {
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide === true ? styles.wide : undefined}>
      <Card>
        <div className={styles.group}>
          <h3 className={styles.title}>{title}</h3>
          {children}
        </div>
      </Card>
    </div>
  );
}

export function UiTokens() {
  return (
    <div className={styles.grid}>
      <Group title={text({ ja: '色', en: 'Color' })} wide>
        {COLOR_ROWS.map((row) => (
          <div className={styles.row} key={row.id}>
            <p className={styles.rowTitle}>{row.title()}</p>
            <ul className={styles.swatches}>
              {row.tokens.map(({ name }) => (
                <li className={styles.swatchItem} key={name}>
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: `var(--${name})` }}
                  />
                  <code className={styles.label}>
                    {name.replace('color-', '')}
                  </code>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Group>
      <Group title={text({ ja: '文字', en: 'Type' })} wide>
        <ul className={styles.sizes}>
          {TEXT_SIZES.map(({ name }) => (
            <li className={styles.size} key={name}>
              <span
                style={{
                  fontSize: `var(--font-size-${name})`,
                  lineHeight: `var(--line-height-${name})`,
                }}
              >
                あア
              </span>
              <code className={styles.label}>{name}</code>
            </li>
          ))}
        </ul>
      </Group>
      <Group title={text({ ja: '角丸', en: 'Radius' })}>
        <ul className={styles.shapes}>
          {RADII.filter(({ name }) => name !== 'em').map(({ name }) => (
            <li className={styles.shapeItem} key={name}>
              <span
                className={styles.radius}
                style={{ borderRadius: `var(--radius-${name})` }}
              />
              <code className={styles.label}>{name}</code>
            </li>
          ))}
        </ul>
      </Group>
      <Group title={text({ ja: '影', en: 'Shadow' })}>
        <ul className={`${styles.shapes} ${styles.stage}`}>
          {SHADOWS.map(({ name }) => (
            <li className={styles.shapeItem} key={name}>
              <span
                className={styles.shadow}
                style={{ boxShadow: `var(--shadow-${name})` }}
              />
              <code className={styles.label}>{name}</code>
            </li>
          ))}
        </ul>
      </Group>
    </div>
  );
}
