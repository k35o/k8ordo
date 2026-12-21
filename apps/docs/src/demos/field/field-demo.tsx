'use client';

import { field, readText } from '@k8ordo/field';
import type { FieldData } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import { Badge, TextField } from '@k8ordo/ui';
import { useState } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import {
  AddressChange,
  DemoCode,
  DemoLayers,
  DemoRoot,
  DemoTabs,
  DemoWindow,
} from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';

import styles from './field-demo.module.css';

/** The input's name, shared with the get-started demo. */
export const inputLabel = () =>
  text({ ja: 'URLに入る文字', en: 'Text in the URL' });

export type DeclarationId = 'page' | 'email' | 'from' | 'tags';

const DECLARATIONS: ReadonlyArray<{
  id: DeclarationId;
  field: FieldData;
  list?: true;
}> = [
  { id: 'page', field: field.integer({ min: 1, default: 1 }) },
  { id: 'email', field: field.email({ required: true }) },
  { id: 'from', field: field.date({ min: '2026-01-01' }) },
  {
    id: 'tags',
    field: field.list(field.enum(['sale', 'new']), { max: 2 }),
    list: true,
  },
];

const INITIAL: Record<DeclarationId, string> = {
  page: '0',
  email: 'k8o@',
  from: '2025-12-31',
  tags: 'sale,old',
};

const partsOf = (raw: string) =>
  raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '');

type Props = {
  codes: Record<DeclarationId, readonly CodeLine[]>;
};

export function FieldDemo({ codes }: Props) {
  const [selected, setSelected] = useState<DeclarationId>('page');
  const [inputs, setInputs] = useState(INITIAL);
  const readings = Object.fromEntries(
    DECLARATIONS.map((declaration) => {
      const raw = inputs[declaration.id];
      const input = declaration.list === true ? partsOf(raw) : raw;
      return [declaration.id, readText(declaration.field, input)];
    }),
  );
  const current = readings[selected];
  const raw = inputs[selected];
  const query =
    selected === 'tags'
      ? partsOf(raw)
          .map((part) => `tags=${encodeURIComponent(part)}`)
          .join('&')
      : `${selected}=${encodeURIComponent(raw)}`;

  return (
    <DemoRoot>
      <DemoTabs
        label={text({ ja: '宣言', en: 'Declaration' })}
        onSelect={setSelected}
        options={DECLARATIONS.map((declaration) => ({
          id: declaration.id,
          label: declaration.id,
        }))}
        selected={selected}
      />
      <DemoWindow
        address={
          <>
            /search
            {query !== '' && <AddressChange>{`?${query}`}</AddressChange>}
          </>
        }
        panel={
          <DemoLayers
            layers={DECLARATIONS.map((declaration) => {
              const reading = readings[declaration.id];
              return {
                id: declaration.id,
                node: (
                  <DemoCode
                    lines={codes[declaration.id]}
                    value={jsLiteral({
                      value: reading.value,
                      issues: reading.issues.map((issue) => ({
                        flag: issue.flag,
                      })),
                    })}
                  />
                ),
              };
            })}
            selected={selected}
          />
        }
      >
        <div className={styles.reader}>
          <TextField
            aria-label={inputLabel()}
            onChange={(event) => {
              setInputs((previous) => ({
                ...previous,
                [selected]: event.target.value,
              }));
            }}
            value={raw}
          />
          <dl className={styles.results}>
            <div className={styles.result}>
              <dt className={styles.term}>
                {text({
                  ja: 'stateが読む値',
                  en: 'What a state reads',
                })}
              </dt>
              <dd className={styles.detail}>
                <code>{jsLiteral(current.value)}</code>
              </dd>
            </div>
            <div className={styles.result}>
              <dt className={styles.term}>
                {text({
                  ja: 'フォームの判定',
                  en: 'What a form says',
                })}
              </dt>
              <dd className={styles.detail}>
                {current.issues.length === 0 ? (
                  <Badge
                    label={text({ ja: '受け付ける', en: 'Accepted' })}
                    size="sm"
                    tone="success"
                  />
                ) : (
                  current.issues.map((issue) => (
                    <Badge
                      key={`${issue.path.join('.')}-${issue.flag}`}
                      label={issue.flag}
                      size="sm"
                      tone="error"
                    />
                  ))
                )}
              </dd>
            </div>
          </dl>
        </div>
      </DemoWindow>
    </DemoRoot>
  );
}
