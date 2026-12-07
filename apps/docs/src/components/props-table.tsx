import { text } from '@k8ordo/i18n';
import { Code } from '@k8ordo/ui';
import type { FC } from 'react';

import { PageLink } from './page-link';
import { Rich } from './rich';

import styles from './props-table.module.css';

export type PropItem = {
  name: string;
  types: readonly string[];
  defaultValue: string | null;
};

const TypeCodes: FC<{ types: readonly string[] }> = ({ types }) => (
  <span className={styles.types}>
    {types.map((type, i) => (
      <span className={styles.type} key={type}>
        {i > 0 && <span className={styles.subtle}>|</span>}
        <Code>{type}</Code>
      </span>
    ))}
  </span>
);

const DefaultValue: FC<{ value: string | null }> = ({ value }) =>
  value !== null && value !== '' ? <Code>{value}</Code> : <>-</>;

export const PropsTable: FC<{
  items: readonly PropItem[];
  inherits?: string;
  /** 組み込みの文言を文言辞書から引くコンポーネントで、辞書の説明へ導く */
  messagesNote?: boolean;
}> = ({ items, inherits, messagesNote = false }) => (
  <div className={styles.root}>
    <dl className={styles.list}>
      {items.map((prop) => (
        <div className={styles.item} key={prop.name}>
          <dt className={styles.name}>
            <Code>{prop.name}</Code>
          </dt>
          <dd className={styles.detail}>
            <span className={styles.subtle}>Type: </span>
            <TypeCodes types={prop.types} />
          </dd>
          <dd className={styles.detail}>
            <span className={styles.subtle}>Default: </span>
            <DefaultValue value={prop.defaultValue} />
          </dd>
        </div>
      ))}
    </dl>
    <table className={styles.table}>
      <thead>
        <tr className={styles.row}>
          <th className={styles.headerCell}>Prop</th>
          <th className={styles.headerCell}>Type</th>
          <th className={styles.lastHeaderCell}>Default</th>
        </tr>
      </thead>
      <tbody className={styles.body}>
        {items.map((prop) => (
          <tr className={styles.row} key={prop.name}>
            <td className={styles.nameCell}>
              <Code>{prop.name}</Code>
            </td>
            <td className={styles.typeCell}>
              <TypeCodes types={prop.types} />
            </td>
            <td className={styles.defaultCell}>
              <DefaultValue value={prop.defaultValue} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {inherits !== undefined && inherits !== '' ? (
      <p className={styles.note}>
        <Rich>
          {text({
            ja: '継承する属性（内部で固定するものを除く）：',
            en: 'Inherited attributes (except the ones set internally):',
          })}
        </Rich>{' '}
        <Code>{inherits}</Code>
      </p>
    ) : null}
    {messagesNote ? (
      <p className={styles.note}>
        <Rich>
          {text({
            ja: 'ラベルやプレースホルダーなど、このコンポーネントが描く文言は、propsで指定しないと文言辞書から読まれます。差し替え方は次を見てください：',
            en: 'The wording this component draws (labels, placeholders, and so on) comes from the message dictionary unless a prop sets it. To replace it, see:',
          })}
        </Rich>{' '}
        <PageLink path="/:locale/ui/i18n" />
      </p>
    ) : null}
  </div>
);
