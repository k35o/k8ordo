import { field } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import {
  defineCookieState,
  defineLocalState,
  defineMemoryState,
  definePageState,
  defineSessionState,
} from '@k8ordo/state';

export const PAGES = 10;

export const listState = definePageState('list', {
  url: { page: field.integer({ min: 1, max: PAGES, default: 1 }) },
});
export const noticeState = defineLocalState('notice', {
  fields: { dismissed: field.boolean() },
});
export const draftState = defineSessionState('draft', {
  fields: { body: field.string() },
});
export const sidebarState = defineCookieState('sidebar', {
  fields: { collapsed: field.boolean() },
});
export const paletteState = defineMemoryState<{ open: boolean }>('palette', {
  initial: { open: false },
});

/** Where a page state and a memory state keep their values, shared by the landing and the places page. */
export const pageWhere = () =>
  text({
    ja: 'URLのクエリと#の後ろ、タブの履歴',
    en: 'The URL’s query and the part after #, the tab’s history',
  });
export const memoryWhere = () =>
  text({ ja: 'JavaScriptのメモリ', en: 'JavaScript memory' });

export const PLACES = [
  {
    id: 'url',
    name: () => text({ ja: 'URL', en: 'URL' }),
    definer: 'definePageState',
    state: 'listState',
    key: 'list',
    field: 'page',
  },
  {
    id: 'local',
    name: () => 'localStorage',
    definer: 'defineLocalState',
    state: 'noticeState',
    key: 'notice',
    field: 'dismissed',
  },
  {
    id: 'session',
    name: () => 'sessionStorage',
    definer: 'defineSessionState',
    state: 'draftState',
    key: 'draft',
    field: 'body',
  },
  {
    id: 'cookie',
    name: () => 'Cookie',
    definer: 'defineCookieState',
    state: 'sidebarState',
    key: 'sidebar',
    field: 'collapsed',
  },
  {
    id: 'memory',
    name: () => text({ ja: 'メモリ', en: 'Memory' }),
    definer: 'defineMemoryState',
    state: 'paletteState',
    key: 'palette',
    field: 'open',
  },
] as const;

export type Place = (typeof PLACES)[number];
export type PlaceId = Place['id'];

export const placeOf = (id: PlaceId): Place =>
  PLACES.find((place) => place.id === id) ?? PLACES[0];
