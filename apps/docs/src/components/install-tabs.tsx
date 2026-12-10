'use client';

import { text } from '@k8ordo/i18n';
import { Tabs } from '@k8ordo/ui';
import type { FC, ReactNode } from 'react';

export const InstallTabs: FC<{
  npm: ReactNode;
  yarn: ReactNode;
  pnpm: ReactNode;
}> = ({ npm, yarn, pnpm }) => (
  <Tabs.Root defaultSelectedId="npm">
    <Tabs.List
      label={text({
        ja: 'パッケージマネージャー',
        en: 'Package manager',
      })}
    >
      <Tabs.Tab id="npm">npm</Tabs.Tab>
      <Tabs.Tab id="yarn">yarn</Tabs.Tab>
      <Tabs.Tab id="pnpm">pnpm</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel id="npm">{npm}</Tabs.Panel>
    <Tabs.Panel id="yarn">{yarn}</Tabs.Panel>
    <Tabs.Panel id="pnpm">{pnpm}</Tabs.Panel>
  </Tabs.Root>
);
