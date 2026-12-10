'use client';

import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
import {
  Alert,
  Button,
  CommandPalette,
  IconButton,
  Pagination,
  Textarea,
} from '@k8ordo/ui';
import {
  FileTextIcon,
  HomeIcon,
  PanelLeftIcon,
  SearchIcon,
  SettingsIcon,
} from '@k8ordo/ui/icons';
import type { ReactNode } from 'react';

import {
  draftState,
  listState,
  noticeState,
  PAGES,
  paletteState,
  PLACES,
  sidebarState,
} from './place-states';
import type { PlaceId } from './place-states';

import styles from './place-controls.module.css';

const PAGE_LINKS = [
  {
    id: 'home',
    label: () => text({ ja: 'ホーム', en: 'Home' }),
    Icon: HomeIcon,
  },
  {
    id: 'notes',
    label: () => text({ ja: 'ノート', en: 'Notes' }),
    Icon: FileTextIcon,
  },
  {
    id: 'settings',
    label: () => text({ ja: '設定', en: 'Settings' }),
    Icon: SettingsIcon,
  },
] as const;

export function PlaceControls({ selected }: { selected: PlaceId }) {
  const [list, updateList] = useAppState(listState);
  const [notice, updateNotice] = useAppState(noticeState);
  const [draft, updateDraft] = useAppState(draftState);
  const [sidebar, updateSidebar] = useAppState(sidebarState);
  const [palette, updatePalette] = useAppState(paletteState);

  const controls: Record<PlaceId, ReactNode> = {
    url: (
      <Pagination
        changeAction={(page) => {
          updateList({ page });
        }}
        totalPages={PAGES}
        value={list.page}
      />
    ),
    local: (
      <div className={styles.stack}>
        <div className={styles.layer} inert={notice.dismissed}>
          <Alert
            message={text({
              ja: '新しい版を公開しました。',
              en: 'A new version is out.',
            })}
            onClose={() => {
              updateNotice({ dismissed: true });
            }}
            tone="info"
          />
        </div>
        <div className={styles.layer} inert={!notice.dismissed}>
          <Button
            color="base"
            onClick={() => {
              updateNotice({ dismissed: false });
            }}
            size="sm"
            variant="outline"
          >
            {text({
              ja: 'お知らせを戻す',
              en: 'Show the notice again',
            })}
          </Button>
        </div>
      </div>
    ),
    session: (
      <div className={styles.fill}>
        <Textarea
          aria-label={text({ ja: '下書き', en: 'Draft' })}
          onChange={(event) => {
            updateDraft({ body: event.target.value });
          }}
          placeholder={text({
            ja: '書きかけの文章',
            en: 'A half-written note',
          })}
          rows={3}
          value={draft.body}
        />
      </div>
    ),
    cookie: (
      <div className={styles.shell}>
        <div className={sidebar.collapsed ? styles.sideCollapsed : styles.side}>
          <IconButton
            label={
              sidebar.collapsed
                ? text({
                    ja: 'サイドバーを開く',
                    en: 'Expand the sidebar',
                  })
                : text({
                    ja: 'サイドバーを畳む',
                    en: 'Collapse the sidebar',
                  })
            }
            onClick={() => {
              updateSidebar({ collapsed: !sidebar.collapsed });
            }}
            size="sm"
          >
            <PanelLeftIcon size="sm" />
          </IconButton>
          <ul className={styles.links}>
            {PAGE_LINKS.map(({ id, label, Icon }) => (
              <li className={styles.link} key={id}>
                <span className={styles.icon}>
                  <Icon size="sm" />
                </span>
                <span className={styles.linkLabel}>{label()}</span>
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden="true" className={styles.content}>
          <span className={styles.text} />
          <span className={styles.textShort} />
          <span className={styles.text} />
        </div>
      </div>
    ),
    memory: (
      <>
        <Button
          color="base"
          onClick={() => {
            updatePalette({ open: true });
          }}
          size="sm"
          startIcon={<SearchIcon size="sm" />}
          variant="outline"
        >
          {text({ ja: '検索', en: 'Search' })}
        </Button>
        <CommandPalette
          isOpen={palette.open}
          items={PAGE_LINKS.map(({ id, label }) => ({
            id,
            label: label(),
            onAction: () => {},
          }))}
          onChange={(open) => {
            updatePalette({ open });
          }}
          placeholder={text({
            ja: 'ページを探す',
            en: 'Find a page',
          })}
        />
      </>
    ),
  };

  return (
    <div className={styles.control}>
      {PLACES.map((place) => (
        <div
          className={styles.layer}
          inert={place.id !== selected}
          key={place.id}
        >
          {controls[place.id]}
        </div>
      ))}
    </div>
  );
}
