import { text } from '@k8ordo/i18n';
import type { RegisteredLocale } from '@k8ordo/i18n';
import { expectTypeOf, it } from 'vite-plus/test';

// src/i18n.ts は Register を書かない。フレームワークが .k8ordo/register.gen.ts に
// 生成したものが効いていることを、型チェック（pnpm typecheck）で確かめる
it('holds every text() call to the locales src/i18n.ts declares, with no Register written by hand', () => {
  expectTypeOf<RegisteredLocale>().toEqualTypeOf<'en' | 'ja'>();
  const missingJa = () =>
    // @ts-expect-error -- a text missing ja does not compile
    text({ en: 'home' });
  expectTypeOf(missingJa).toBeFunction();
});
