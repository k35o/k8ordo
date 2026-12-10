'use client';

import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';
import { useState } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import {
  AddressChange,
  DemoCode,
  DemoWindow,
} from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';
import { matches, shop, ShopPage, homeLabel, productsLabel } from './shop';

import styles from './router-demo.module.css';

const HOST = 'shop.example';

const NAV = [
  {
    to: '/',
    label: homeLabel,
    current: (pathname: string) => matches('/', pathname) !== null,
  },
  {
    to: '/products',
    label: productsLabel,
    current: (pathname: string) => matches('/products/*', pathname) !== null,
  },
  {
    to: '/no/such/page',
    label: () =>
      text({
        ja: '無いページ',
        en: 'Missing page',
      }),
    current: (pathname: string) => shop.match(pathname)?.pattern === '/*',
  },
];

function LinksView({
  pathname,
  go,
}: {
  pathname: string;
  go: (pathname: string) => void;
}) {
  const match = shop.match(pathname);
  return (
    <div className={styles.view}>
      <nav aria-label={HOST} className={styles.nav}>
        {NAV.map((item) => {
          const current = item.current(pathname);
          return (
            <Button
              aria-current={current ? 'page' : undefined}
              color="base"
              key={item.to}
              onClick={() => {
                go(item.to);
              }}
              size="sm"
              variant={current ? 'solid' : 'skeleton'}
            >
              {item.label()}
            </Button>
          );
        })}
      </nav>
      {match !== null && <ShopPage go={go} match={match} />}
    </div>
  );
}

type Code = readonly CodeLine[];

export function LinksWindow({ code }: { code: Code }) {
  const [pathname, setPathname] = useState('/');
  return (
    <DemoWindow
      address={<AddressChange>{pathname}</AddressChange>}
      host={HOST}
      panel={
        <DemoCode
          lines={code}
          value={jsLiteral(matches('/products/:id', pathname))}
        />
      }
    >
      <LinksView go={setPathname} pathname={pathname} />
    </DemoWindow>
  );
}
