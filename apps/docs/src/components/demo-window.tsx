import { text } from '@k8ordo/i18n';
import type { CSSProperties, ReactNode } from 'react';

import type { CodeLine } from './code-tokens';

import styles from './demo-window.module.css';

/** The column a landing demo stands in: its tabs, then its window. */
export function DemoRoot({ children }: { children: ReactNode }) {
  return <div className={styles.root}>{children}</div>;
}

type TabsProps<Id extends string> = {
  label: string;
  options: ReadonlyArray<{ id: Id; label: string }>;
  selected: Id;
  onSelect: (id: Id) => void;
};

/** The pill buttons above a landing demo that pick what the window shows. */
export function DemoTabs<Id extends string>({
  label,
  options,
  selected,
  onSelect,
}: TabsProps<Id>) {
  return (
    <div aria-label={label} className={styles.tabs} role="group">
      {options.map((option) => (
        <button
          aria-pressed={option.id === selected}
          className={styles.tab}
          key={option.id}
          onClick={() => {
            onSelect(option.id);
          }}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

type WindowProps = {
  /** The host the address bar shows. Defaults to this site's. */
  host?: string;
  /** The path and query after the host, as the address bar shows them. */
  address: ReactNode;
  panel?: ReactNode;
  children: ReactNode;
};

/** A small browser window: the address bar, the page, and a panel below it for the code. */
export function DemoWindow({
  host = 'ordo.k8o.me',
  address,
  panel,
  children,
}: WindowProps) {
  return (
    <div className={styles.window}>
      <div className={styles.chrome}>
        <span aria-hidden="true" className={styles.dots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </span>
        <p className={styles.address}>
          <span className={styles.host}>{host}</span>
          {address}
        </p>
      </div>
      <div className={styles.viewport}>{children}</div>
      {panel !== undefined && <div className={styles.panel}>{panel}</div>}
    </div>
  );
}

/** A part of the address that changed, drawn in the accent colour. */
export function AddressChange({ children }: { children: string }) {
  return (
    <span className={styles.change} key={children}>
      {children}
    </span>
  );
}

type LayersProps<Id extends string> = {
  selected: Id;
  layers: ReadonlyArray<{ id: Id; node: ReactNode }>;
};

/**
 * Draws every layer in one grid cell and shows the selected one, so the
 * cell is as tall as the tallest layer and switching moves nothing below.
 */
export function DemoLayers<Id extends string>({
  selected,
  layers,
}: LayersProps<Id>) {
  return (
    <div className={styles.layers}>
      {layers.map((layer) => (
        <div
          className={styles.layer}
          inert={layer.id !== selected}
          key={layer.id}
        >
          {layer.node}
        </div>
      ))}
    </div>
  );
}

type CodeProps = {
  lines: readonly CodeLine[];
  /** The value the code reads now, as source would spell it. */
  value?: string;
};

/** Highlighted code for the panel, with the value it reads now under it. */
export function DemoCode({ lines, value }: CodeProps) {
  return (
    <div className={styles.code}>
      <pre className={styles.pre}>
        <code className={styles.lines}>
          {lines.map((line, lineIndex) => {
            const number = lineIndex + 1;
            return (
              <span className={styles.line} key={String(number)}>
                {line.map((token, tokenIndex) => (
                  <span
                    key={`${String(number)}-${String(tokenIndex)}`}
                    style={token.style as CSSProperties}
                  >
                    {token.content}
                  </span>
                ))}
                {'\n'}
              </span>
            );
          })}
        </code>
      </pre>
      {value !== undefined && (
        <p aria-live="polite" className={styles.value}>
          <span className={styles.valueLabel}>
            {text({ ja: '現在の値', en: 'Current value' })}
          </span>
          <code className={styles.valueText} key={value}>
            {value}
          </code>
        </p>
      )}
    </div>
  );
}
