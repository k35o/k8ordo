import type { AlignType, Nodes, Root } from 'mdast';
import type { ReactNode } from 'react';

import { headingIdsOf } from '../data/references';
import { CodeCard } from './code-card';

import styles from './markdown.module.css';

type Props = {
  tree: Root;
  file: string;
  resolveLink: (url: string) => string;
};

const ALIGN = {
  left: styles.start,
  right: styles.end,
  center: styles.center,
} as const;

const alignOf = (align: AlignType | undefined): string | undefined =>
  align === null || align === undefined ? undefined : ALIGN[align];

const titleOfMeta = (meta: string | null | undefined): string | undefined =>
  /title="([^"]+)"/u.exec(meta ?? '')?.[1];

const classes = (...names: Array<string | undefined>): string =>
  names.filter((name) => name !== undefined).join(' ');

const keyOf = (node: Nodes): number | undefined => node.position?.start.offset;

export function Markdown({ tree, file, resolveLink }: Props) {
  const ids = headingIdsOf(tree);

  const render = (node: Nodes, tight = false): ReactNode => {
    const key = keyOf(node);
    const children = (parent: { children: Nodes[] }, isTight = false) =>
      parent.children.map((child) => render(child, isTight));

    switch (node.type) {
      case 'heading': {
        if (node.depth > 3) {
          throw new Error(
            `Markdown: docs/${file} has an h${String(node.depth)}, which the site does not draw; use ## or ###`,
          );
        }
        if (node.depth === 2) {
          return (
            <h2 className={styles.h2} id={ids.get(node)} key={key}>
              {children(node)}
            </h2>
          );
        }
        return (
          <h3 className={styles.h3} id={ids.get(node)} key={key}>
            {children(node)}
          </h3>
        );
      }
      case 'paragraph':
        return tight ? (
          children(node)
        ) : (
          <p className={styles.p} key={key}>
            {children(node)}
          </p>
        );
      case 'text':
        return node.value;
      case 'inlineCode':
        return (
          <code className={styles.code} key={key}>
            {node.value}
          </code>
        );
      case 'code':
        return (
          <CodeCard
            code={node.value}
            key={key}
            lang={node.lang ?? 'text'}
            title={titleOfMeta(node.meta)}
          />
        );
      case 'emphasis':
        return <em key={key}>{children(node)}</em>;
      case 'strong':
        return <strong key={key}>{children(node)}</strong>;
      case 'break':
        return <br key={key} />;
      case 'link':
        return (
          <a className={styles.link} href={resolveLink(node.url)} key={key}>
            {children(node)}
          </a>
        );
      case 'list': {
        const items = node.children.map((item) => (
          <li key={keyOf(item)}>{children(item, node.spread !== true)}</li>
        ));
        return node.ordered === true ? (
          <ol className={styles.list} key={key}>
            {items}
          </ol>
        ) : (
          <ul className={styles.list} key={key}>
            {items}
          </ul>
        );
      }
      case 'blockquote':
        return (
          <blockquote className={styles.quote} key={key}>
            {children(node)}
          </blockquote>
        );
      case 'thematicBreak':
        return <hr className={styles.rule} key={key} />;
      case 'table': {
        const head = node.children.at(0);
        const rows = node.children.slice(1);
        const alignAt = (cell: Nodes, row: { children: Nodes[] }) =>
          alignOf(node.align?.[row.children.indexOf(cell)]);
        return (
          <div className={styles.tableCard} key={key}>
            <table className={styles.table}>
              {head !== undefined && (
                <thead>
                  <tr>
                    {head.children.map((cell) => (
                      <th
                        className={classes(styles.th, alignAt(cell, head))}
                        key={keyOf(cell)}
                        scope="col"
                      >
                        {children(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {rows.map((row) => (
                  <tr className={styles.row} key={keyOf(row)}>
                    {row.children.map((cell) => (
                      <td
                        className={classes(styles.td, alignAt(cell, row))}
                        key={keyOf(cell)}
                      >
                        {children(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case 'html':
        // 生成器が書く <!-- generated:… --> の印は、同梱の markdown を書き直す目印で、読み手に見せるものではない
        if (/^<!--[\s\S]*-->$/u.test(node.value.trim())) return null;
        throw new Error(
          `Markdown: docs/${file} holds raw HTML, which the site does not draw; put an element's name in backticks`,
        );
      default:
        throw new Error(
          `Markdown: docs/${file} uses ${node.type}, which the site does not draw; write it with headings, paragraphs, lists, tables, code and links`,
        );
    }
  };

  return (
    <div className={styles.root}>
      {tree.children.slice(1).map((node) => render(node))}
    </div>
  );
}
