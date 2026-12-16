import type { ComponentProps, ReactNode } from 'react';
import { describe, expectTypeOf, it } from 'vite-plus/test';

import type { DropdownMenu } from '.';

type TriggerProps = ComponentProps<typeof DropdownMenu.Trigger>;

describe('DropdownMenu.Trigger の props', () => {
  it('名前だけでも、アイコンを添えても書ける', () => {
    expectTypeOf<{ label: string }>().toExtend<TriggerProps>();
    expectTypeOf<{ label: string; icon: ReactNode }>().toExtend<TriggerProps>();
  });

  it('iconOnly は icon と組でしか書けない', () => {
    expectTypeOf<{
      label: string;
      icon: ReactNode;
      iconOnly: true;
    }>().toExtend<TriggerProps>();
    expectTypeOf<{
      label: string;
      iconOnly: true;
    }>().not.toExtend<TriggerProps>();
  });

  it('iconOnly のときは、アイコンのボタンに無い outline を選べない', () => {
    expectTypeOf<{
      label: string;
      variant: 'outline';
    }>().toExtend<TriggerProps>();
    expectTypeOf<{
      label: string;
      icon: ReactNode;
      iconOnly: true;
      variant: 'outline';
    }>().not.toExtend<TriggerProps>();
  });
});
