'use client';

import { usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';
import { useState } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import { DemoCode, DemoRoot, DemoWindow } from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';
import { locales } from '../../i18n';

import styles from './i18n-demo.module.css';

type Locale = (typeof locales.all)[number];

export type Order = {
  title: string;
  ordered: string;
  items: string;
  total: string;
};

const NAMES: Record<Locale, string> = {
  ja: '日本語',
  en: 'English',
};

type Props = {
  code: readonly CodeLine[];
  orders: Record<Locale, Order>;
};

export function I18nDemo({ code, orders }: Props) {
  const pathname = usePathname();
  const [locale, setLocale] = useState<Locale>(locales.getLocale());
  const order = orders[locale];

  return (
    <DemoRoot>
      <DemoWindow
        address={locales.localize(pathname, locale)}
        panel={<DemoCode lines={code} value={jsLiteral({ locale })} />}
      >
        <div className={styles.page} lang={locale}>
          <p className={styles.title}>{order.title}</p>
          <p className={styles.line}>{order.ordered}</p>
          <p className={styles.line}>{order.items}</p>
          <p className={styles.line}>{order.total}</p>
          <div
            aria-label={text({ ja: '言語', en: 'Language' })}
            className={styles.switch}
            role="group"
          >
            {locales.all.map((tag) => (
              <Button
                aria-pressed={tag === locale}
                color={tag === locale ? 'primary' : 'base'}
                key={tag}
                lang={tag}
                onClick={() => {
                  setLocale(tag);
                }}
                size="sm"
                variant={tag === locale ? 'solid' : 'outline'}
              >
                {NAMES[tag]}
              </Button>
            ))}
          </div>
        </div>
      </DemoWindow>
    </DemoRoot>
  );
}
