/**
 * Merged once, so `text()` knows which locales every call must carry —
 * without each call naming the set. `@k8ordo/framework` generates it from
 * the `locales` export of `src/i18n.ts`; any other application writes it:
 *
 * ```ts
 * declare module '@k8ordo/i18n' {
 *   interface Register {
 *     locale: LocaleOf<typeof locales>;
 *   }
 * }
 * ```
 *
 * The one `interface` in this package, kept so because it exists to be
 * merged (see the repository's conventions).
 */
// oxlint-disable-next-line typescript/consistent-type-definitions, typescript/no-empty-object-type -- augmentation needs a merge-open interface
export interface Register {}

// 登録が無いときや広いロケールを never にしないのは、型エラーに理由を載せるため。
// never だと訳の型が {} になり、どのロケールを並べた text() も黙って通る
type Unregistered =
  '@k8ordo/i18n: no locale set is registered; declare Register.locale, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig';
type NotLiteral =
  '@k8ordo/i18n: Register.locale is not a literal union; register LocaleOf<typeof locales>';

type IsPatternType<L extends string> =
  // oxlint-disable-next-line typescript/no-empty-object-type -- 必須のプロパティが無い索引かを {} で問う
  {} extends Record<L, unknown> ? true : never;

/**
 * The application's locale union once `Register` is merged. Without a locale
 * in `Register`, or with one that is not a union of literals (`string`), it is
 * a string saying so, which no locale satisfies: a `text()` call is then a type
 * error that names the cause rather than one checked against nothing.
 */
export type RegisteredLocale = Register extends {
  locale: infer L extends string;
}
  ? true extends (L extends unknown ? IsPatternType<L> : never)
    ? NotLiteral
    : L
  : Unregistered;
