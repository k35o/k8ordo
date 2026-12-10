'use client';

import { usePathname } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { useAppState } from '@k8ordo/state';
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
import { PlaceControls } from './place-controls';
import {
  draftState,
  listState,
  noticeState,
  paletteState,
  PLACES,
  sidebarState,
} from './place-states';
import type { PlaceId } from './place-states';

type Props = {
  codes: Record<PlaceId, readonly CodeLine[]>;
};

export function PlaceDemo({ codes }: Props) {
  const pathname = usePathname();
  const [selected, setSelected] = useState<PlaceId>('url');
  const [list] = useAppState(listState);
  const [notice] = useAppState(noticeState);
  const [draft] = useAppState(draftState);
  const [sidebar] = useAppState(sidebarState);
  const [palette] = useAppState(paletteState);
  const values: Record<PlaceId, string> = {
    url: jsLiteral(list),
    local: jsLiteral(notice),
    session: jsLiteral(draft),
    cookie: jsLiteral(sidebar),
    memory: jsLiteral(palette),
  };

  return (
    <DemoRoot>
      <DemoTabs
        label={text({
          ja: 'stateの種類',
          en: 'Kind of state',
        })}
        onSelect={setSelected}
        options={PLACES.map((place) => ({ id: place.id, label: place.name() }))}
        selected={selected}
      />
      <DemoWindow
        address={
          <>
            {pathname}
            {list.page !== 1 && (
              <AddressChange>{`?page=${String(list.page)}`}</AddressChange>
            )}
          </>
        }
        panel={
          <DemoLayers
            layers={PLACES.map((place) => ({
              id: place.id,
              node: (
                <DemoCode lines={codes[place.id]} value={values[place.id]} />
              ),
            }))}
            selected={selected}
          />
        }
      >
        <PlaceControls selected={selected} />
      </DemoWindow>
    </DemoRoot>
  );
}
