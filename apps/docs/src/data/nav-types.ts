import type { SitePath } from '../links';

export type NavItem = {
  name: string;
  path: SitePath;
  description: () => string;
};
export type NavCategory = { title: () => string; items: readonly NavItem[] };
