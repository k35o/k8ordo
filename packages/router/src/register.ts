import type {
  NavigablePatternOf,
  PatternOf,
  Routes,
  RoutesRecord,
} from './define-routes';
import type { ParamsOf, ParamValue } from './paths';

/**
 * The app-side hook for the route table's type. An application augments this
 * once:
 *
 * ```ts
 * declare module '@k8ordo/router' {
 *   interface Register { routes: typeof routes }
 * }
 * ```
 *
 * and `href` / `useParams` verify their pattern against the
 * table everywhere — without any component importing the table's value.
 * Only `<Router>` touches the value; everything else needs just the string
 * pattern, so the routes-module → pages → routes-module import cycle never
 * forms. Besides `routes` it holds one more key, `params`: per pattern, the
 * params a link takes where they are not strings, which `@k8ordo/framework`
 * writes from the declarations its route files export (`RegisteredParams`).
 * Declared as an interface — the one exception to the repository's
 * type-only rule — because declaration merging is the entire mechanism.
 */
// oxlint-disable-next-line typescript/consistent-type-definitions, typescript/no-empty-object-type -- augmentation needs a merge-open interface
export interface Register {}

// 登録が無い表や広い表を never にしないのは、型エラーに理由を載せるため。
// 文字列リテラル型ならエラー文にそのまま出るが、never では「never に代入できない」
// としか出ない
type Unregistered =
  '@k8ordo/router: no route table is registered; declare Register.routes, or under @k8ordo/framework generate .k8ordo/ and include it in tsconfig';
type NotLiteral =
  '@k8ordo/router: Register.routes is not a literal table; register typeof the table defineRoutes returned';

type IsPatternType<P extends string> =
  // oxlint-disable-next-line typescript/no-empty-object-type -- 必須のプロパティが無い索引かを {} で問う
  {} extends Record<P, unknown> ? true : never;

type Literal<P extends string> = true extends (
  P extends unknown ? IsPatternType<P> : never
)
  ? NotLiteral
  : P;

// Applied to the `infer` variable directly rather than through an alias of
// it: under TypeScript 7 `PatternOf<Alias>` stays deferred and never reduces
// to the union, which leaves every pattern rejected where the union is
// compared against (`useMatch`), while `href` only survives through generic
// inference taking another path.
//
// The union is rebuilt through a mapped type rather than named as
// `PatternOf<R>`: a type an alias produced is printed by that alias, so a
// pattern the table lacks would be reported as not assignable to
// `PatternsIn<{ …the whole table… }>` instead of to the patterns themselves.

/**
 * Every leaf pattern in the registered table — each page and each `/*`, not a
 * prefix with no page of its own. Without a table in `Register`, or with one
 * whose patterns are not literal, it is a string saying so, which no pattern
 * satisfies: an unchecked pattern is a type error that names the cause.
 */
export type RegisteredPattern = Register extends {
  routes: Routes<infer R extends RoutesRecord>;
}
  ? Literal<{ [K in PatternOf<R>]: K }[PatternOf<R>]>
  : Unregistered;

/**
 * Linkable patterns of the registered table (wildcards excluded); the same
 * string as `RegisteredPattern` where there is no literal table.
 */
export type RegisteredNavigablePattern = Register extends {
  routes: Routes<infer R extends RoutesRecord>;
}
  ? Literal<{ [K in NavigablePatternOf<R>]: K }[NavigablePatternOf<R>]>
  : Unregistered;

type RegisteredParamsMap = Register extends { params: infer M } ? M : null;

/**
 * The pattern's params as anything with one spelling, before any declaration — a
 * rest param as an array of them, one per segment.
 */
type LooseParamsOf<P extends string> = {
  [K in keyof ParamsOf<P>]: ParamsOf<P>[K] extends readonly string[]
    ? readonly ParamValue[]
    : ParamValue;
};

/**
 * A pattern's params as a link takes them: where the registered `params`
 * map — written by the framework from the declarations the route files export
 * — says a page receives something, a link takes that same value (a number
 * in, a number's one spelling out), and a param those declarations leave alone is
 * the string the page receives. A pattern no declaration covers at all takes
 * anything with one spelling in every param. Before `Register` is augmented
 * — a client application that has not, or the framework's generated file
 * not yet written — the same loose shape applies, so a link written for a
 * declaration still compiles.
 */
export type RegisteredParams<P extends string> =
  RegisteredParamsMap extends null
    ? LooseParamsOf<P>
    : P extends keyof RegisteredParamsMap
      ? Omit<LooseParamsOf<P>, keyof RegisteredParamsMap[P]> &
          RegisteredParamsMap[P]
      : LooseParamsOf<P>;
