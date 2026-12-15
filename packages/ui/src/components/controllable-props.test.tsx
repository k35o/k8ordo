import type { ComponentProps } from 'react';
import { describe, expectTypeOf, it } from 'vite-plus/test';

import type { Message } from './ai';
import type { Calendar, Tree } from './index';

describe('文字列の値で何も選んでいないことは、null ではなく空文字で表す', () => {
  it('Calendar の value', () => {
    expectTypeOf<ComponentProps<typeof Calendar>['value']>().toEqualTypeOf<
      string | undefined
    >();
  });

  it('Tree の selectedId', () => {
    expectTypeOf<ComponentProps<typeof Tree>['selectedId']>().toEqualTypeOf<
      string | undefined
    >();
    expectTypeOf<
      ComponentProps<typeof Tree>['defaultSelectedId']
    >().toEqualTypeOf<string | undefined>();
  });

  it('Message.Feedback の value と、評価を取り消したときに changeAction が受け取る値', () => {
    expectTypeOf<
      ComponentProps<typeof Message.Feedback>['value']
    >().toEqualTypeOf<'positive' | 'negative' | '' | undefined>();
    expectTypeOf<
      Parameters<
        NonNullable<ComponentProps<typeof Message.Feedback>['changeAction']>
      >[0]
    >().toEqualTypeOf<'positive' | 'negative' | ''>();
  });
});
