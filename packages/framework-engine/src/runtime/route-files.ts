import type {
  Field,
  ListData,
  ObjectData,
  ScalarData,
  ValueOf,
} from '@k8ordo/field';
import type {
  Match,
  ParamsOf,
  RegisteredNavigablePattern,
  RegisteredParams,
  RegisteredPattern,
  Register as RouterRegister,
  Routes,
} from '@k8ordo/router';
import type { ComponentType, ReactNode } from 'react';

/**
 * What the generated `.k8ordo/register.gen.ts` tells the framework about the
 * application, beside the router's `Register`, which holds the table and the
 * params a link takes: the `search` each page that exports one reads, the
 * params above each `paths.ts`, and the params `href` fills in by itself.
 * Nothing hand-written augments it.
 *
 * The one `interface` here, kept so because it exists to be merged (see the
 * repository's conventions).
 */
// oxlint-disable-next-line typescript/consistent-type-definitions, typescript/no-empty-object-type -- augmentation needs a merge-open interface
export interface Register {}

/**
 * What `import photo from './photo.png?img'` gives, for an `<img>` to take
 * as its attributes beside `alt` and `sizes`.
 */
export type ImportedImage = {
  readonly src: string;
  /** `undefined` for an image too small to have a narrower copy. */
  readonly srcSet: string | undefined;
  readonly width: number;
  readonly height: number;
};

type ClientErrorContext = {
  readonly componentStack: string | undefined;
  /** Whether React rendered again and the visitor saw no failure. */
  readonly recovered: boolean;
};

/**
 * What `src/on-error.client.ts` default-exports: called once for each error
 * a component throws as it renders in the browser, whether an `error.tsx`
 * caught it or nothing did.
 */
export type ClientErrorHandler = (
  error: unknown,
  context: ClientErrorContext,
) => void;

type ServerErrorContext = {
  /** The request being answered. A Server Action has already read its body. */
  readonly request: Request;
};

/**
 * What `src/on-error.server.ts` default-exports, under `mode: 'server'`:
 * called once for each error thrown as a request is answered, and for each
 * `waitUntil()` that rejects. The host is kept running until the promise it
 * returns settles.
 */
export type ServerErrorHandler = (
  error: unknown,
  context: ServerErrorContext,
) => unknown;

/** The request methods a `route.ts` answers by exporting a function named so. */
export const ROUTE_METHODS = [
  'GET',
  'HEAD',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
] as const;

export type RouteMethod = (typeof ROUTE_METHODS)[number];

// param は文字（rest param はその並び）なので、フォームの入力欄の種類（password、
// file）と、訪問者に見せる messages の印を型で拒む
type ParamScalar = Field<unknown, ScalarData & { readonly messages?: never }>;

type ParamField =
  | ParamScalar
  | Field<
      unknown,
      ListData & { readonly item: ParamScalar; readonly messages?: never }
    >;

/**
 * The declaration a route file may export as `params` for the params its
 * pattern names — `field.object({ id: field.integer({ min: 1 }) })`: its
 * value is an object whose keys are a subset of those params — a key the
 * pattern does not name has nothing to read — and each a param's string, or a
 * rest param's list of them.
 */
export type ParamsDeclarationFor<Pattern extends string> = Field<
  Partial<Record<keyof ParamsOf<Pattern> & string, unknown>>,
  ObjectData & { readonly fields: Readonly<Record<string, ParamField>> }
>;

type MergedOutput<Declarations extends readonly unknown[]> =
  Declarations extends readonly [...infer Init, infer Last]
    ? Omit<MergedOutput<Init>, keyof ValueOf<Last>> & ValueOf<Last>
    : object;

// 宣言は欠けた値を undefined と読むが、パターンの param は空でない文字で必ずある
type Matched<Output, Names> = {
  [Key in keyof Output]: Key extends Names
    ? Exclude<Output[Key], undefined>
    : Output[Key];
};

/**
 * A pattern's params after the declarations along its stack have read
 * them — outer layouts first, the page last — each replacing what it names
 * with what it read, so of two declarations that name one param, the later
 * one's value is what the page receives. A param of the pattern is never
 * absent, so a declaration's value for it is never `undefined`. Params no
 * declaration names stay strings. A union of stacks gives the union of what
 * each one reads.
 */
export type ParsedParams<
  Pattern extends string,
  Declarations extends readonly unknown[],
> = Declarations extends unknown
  ? Omit<ParamsOf<Pattern>, keyof MergedOutput<Declarations>> &
      Matched<MergedOutput<Declarations>, keyof ParamsOf<Pattern>>
  : never;

/** `{ '/products/:id': [declaration, …] }` → `{ '/products/:id': { id: number } }` */
export type ParsedParamsMap<
  Declarations extends Record<string, readonly unknown[]>,
> = {
  [Pattern in keyof Declarations & string]: ParsedParams<
    Pattern,
    Declarations[Pattern]
  >;
};

/**
 * What a page under this pattern receives as `params`: the declarations' output
 * (the router's registered `params` map, which the generated file writes from
 * them), and the strings the URL carried where none reads them.
 */
export type RegisteredPageParams<P extends string> = RouterRegister extends {
  params: infer M;
}
  ? P extends keyof M
    ? M[P]
    : ParamsOf<P>
  : ParamsOf<P>;

type RegisteredSearch = Register extends { search: infer M } ? M : object;

type SearchProps<P extends string> = P extends keyof RegisteredSearch
  ? { readonly search: RegisteredSearch[P] }
  : object;

/**
 * The props a `page.tsx` receives, by the pattern its directory puts it
 * under: `params` typed by the declarations along its stack, the `pathname`
 * this render is for, and for a page that exports `search`, the `search` it
 * reads. It is how a page writes its props: the pattern is named once and
 * the declarations say the rest. The generated table checks the same thing at
 * the import.
 */
export type PageProps<P extends RegisteredPattern> = {
  readonly params: RegisteredPageParams<P>;
  readonly pathname: string;
} & SearchProps<P>;

/**
 * The props a `layout.tsx` receives, by the prefix every route below it
 * shares — any pattern, a layout whose directory has no page of its own
 * included: the generated table checks the props against the layout's own
 * pattern at the import, so a wrong one fails there. Its params are strings
 * whatever it declared: a `not-found.tsx` renders under it whether or not
 * its declarations accepted, and a typed value there would be a lie.
 */
export type LayoutProps<P extends string> = {
  readonly params: ParamsOf<P>;
  readonly pathname: string;
  readonly children: ReactNode;
};

/**
 * What a `route.ts` method export receives, by the pattern its directory
 * puts it under: the request, and `params` typed by the declarations along
 * its stack — the same as a page receives. Mode-free: a build into files
 * calls `GET` with a request of its own.
 */
export type RouteContext<P extends RegisteredPattern> = {
  readonly request: Request;
  readonly params: RegisteredPageParams<P>;
};

// 生成した表は、PageProps でなく宣言の並びから型を作って照らし合わせる。
// PageProps は登録した表（typeof routes）を読むので、その表の中で使うと
// routes の型が自分自身を参照して決まらない

/**
 * A page or a not-found as the generated table checks it, by its pattern and
 * the declarations along its stack — what the renderer passes.
 */
export type Page<
  P extends string,
  S extends readonly unknown[] = [],
  Q extends object = object,
> = ComponentType<
  {
    readonly params: ParsedParams<P, S>;
    readonly pathname: string;
  } & Q
>;

/** A layout as the generated table checks it, by the prefix of its directory. */
export type Layout<P extends string> = ComponentType<LayoutProps<P>>;

type RouteHandler<P extends string, S extends readonly unknown[]> = (context: {
  readonly request: Request;
  readonly params: ParsedParams<P, S>;
}) => Response | Promise<Response>;

/**
 * A `route.ts` as the generated table checks it: a function per request
 * method it answers, handed the request and the params, answering with a
 * `Response`.
 */
export type RouteModule<
  P extends string,
  S extends readonly unknown[] = [],
> = Readonly<Partial<Record<RouteMethod, RouteHandler<P, S>>>>;

/**
 * What a page exports as `search`, as the generated table checks it: a page
 * state of `@k8ordo/state` that declares url fields. Written out
 * structurally, so the table imports nothing of state.
 */
export type SearchDefinition = {
  readonly kind: 'page';
  readonly url: object;
  readonly parseUrl: (input: URLSearchParams) => object;
};

/**
 * What a `guard.ts` receives: the request for the page — a client
 * navigation's payload request too, under the page's URL — and the params of
 * the pattern its directory puts it under, as the pathname carried them — a
 * string each, a rest param its segments — since a guard runs above the page
 * and every layout, where no declaration has typed them.
 */
export type GuardContext<P extends string = string> = {
  readonly request: Request;
  readonly params: ParamsOf<P>;
};

/**
 * What a `guard.ts` default-exports. `redirect(url)` ends the request there
 * with a `303`, `notFound()` with the nearest not-found.tsx under 404, and a
 * `Response` returned — a `401`, a `403` — is the answer itself; returning
 * nothing lets it through to what answers below. There is no `next()` to run
 * the page and rewrite its answer: a page streams, and its headers leave
 * before its body is written.
 */
export type Guard<P extends string = string> = (
  context: GuardContext<P>,
  // 何も返さない guard の戻り値は void と推論され、undefined では受けられない
  // oxlint-disable-next-line typescript/no-invalid-void-type
) => Response | void | Promise<Response | void>;

type LastParam<Pattern extends string> =
  Pattern extends `${string}/:${infer Rest}`
    ? Rest extends `${string}/:${string}`
      ? LastParam<`/${Rest}`>
      : Rest
    : never;

type Values<Pattern extends string> = ReadonlyArray<
  RegisteredParams<Pattern>[LastParam<Pattern> &
    keyof RegisteredParams<Pattern>]
>;

type RegisteredAbove = Register extends { pathsParams: infer M } ? M : object;

type Above<Pattern extends string> = Omit<
  Pattern extends keyof RegisteredAbove
    ? RegisteredAbove[Pattern]
    : ParamsOf<Pattern>,
  LastParam<Pattern>
>;

/**
 * What a `paths.ts` exports by default, under `mode: 'static'`: the values
 * its directory's parameter takes, given the params of the directories above
 * it — one call per combination of theirs. `Pattern` is the directory's own,
 * ending in that parameter. The values are typed as a link takes them: what
 * the page's `params` produces (a number for a numeric id), or any
 * value with one spelling where no declaration says. The params above arrive as
 * the layouts above the directory read them: spelled as the build writes
 * them, then run through the `params` exports of the layouts in the
 * directories above, outer first, and typed as exactly what those produce —
 * the string for a parameter none of them reads. When two `paths.ts` share a
 * pattern under different layouts, the type is what both of them receive: a
 * `year` one reads as a number and the other leaves alone is
 * `number | string`. The page beside the file
 * and a layout in its own directory take no part, since they may read the
 * value the file is asked for. A `[year]` a layout above reads as a number
 * arrives as one, whatever the `paths.ts` above returned, and values one of
 * those declarations refuses are never handed over: the build names them instead.
 * The build spells each value as `href` does (`café`, not `caf%C3%A9`, is
 * the value).
 *
 * ```ts
 * // src/routes/[locale]/posts/[id]/paths.ts
 * const paths: Paths<'/:locale/posts/:id'> = async ({ locale }) =>
 *   (await postsIn(locale)).map((post) => post.id);
 * export default paths;
 * ```
 */
export type Paths<Pattern extends string> = (
  params: Above<Pattern>,
) => Values<Pattern> | Promise<Values<Pattern>>;

type SegPath<Segment extends string> = Segment extends `:${string}`
  ? string
  : Segment;

type SegListPath<Rest extends string> =
  Rest extends `${infer Segment}/${infer Tail}`
    ? `${SegPath<Segment>}/${SegListPath<Tail>}`
    : SegPath<Rest>;

type PathFor<Pattern extends string> = Pattern extends `/${infer Rest}`
  ? `/${SegListPath<Rest>}`
  : never;

// 型引数で受けるのは、登録の無い engine 自身の型検査で PathFor が never に
// なり、和の中の never として lint に拒まれるのを避けるため
type RedirectTo<Pattern extends string> =
  | PathFor<Pattern>
  | `https://${string}`
  | `http://${string}`;

type TargetTo<To extends string> =
  | To
  | { readonly to: To; readonly permanent?: boolean };

/**
 * What a `redirect.ts` route file default-exports: where it sends the
 * visitor, or `{ to, permanent }` — a path of the registered route table or
 * a URL on another origin. Write it `satisfies RedirectTarget`, so the
 * target is checked against the table where it is written and an object's
 * `to` keeps its literal type for the generated table's check. Without a
 * registered table it is the string that names the cause.
 */
// 登録が無いときは理由の文そのものにする。別名の和のままだと、エラー文に
// 出るのが RedirectTarget という名前だけになり、理由が読めない
export type RedirectTarget = RegisteredNavigablePattern extends `/${string}`
  ? TargetTo<RedirectTo<RegisteredNavigablePattern>>
  : RegisteredNavigablePattern;

type ParamSegments<Path extends string> =
  Path extends `${infer Head}/${infer Tail}`
    ? ParamSegments<Head> | ParamSegments<Tail>
    : Path extends `:${string}`
      ? Path
      : never;

type TargetPath<Target> = Target extends { readonly to: infer To }
  ? To & string
  : Target & string;

type Unfilled<From extends string, Target> = Exclude<
  ParamSegments<TargetPath<Target>>,
  ParamSegments<From>
>;

/**
 * A `redirect.ts` target, checked against the pattern `From` it answers:
 * each param it names (`:locale`, `:path+` for a rest param) is one of
 * `From`'s, spelled the same way, since that is where its value comes from.
 * The generated table checks every `redirect.ts` with it; a param `From`
 * lacks is a type error that names it.
 */
export type RedirectFrom<From extends string, Target extends RedirectTarget> = [
  Unfilled<From, Target>,
] extends [never]
  ? Target
  : `redirect.ts: ${Unfilled<From, Target>} has no value under ${From}`;

/** A route file read when a request reaches it, as its module: whatever it exports. */
export type Leaf = Readonly<Record<string, unknown>>;

type Load = () => Promise<Leaf>;

type DeclarationList = readonly unknown[];

/** Where a `redirect.ts` sends the visitor, as the handler reads it. */
export type DeclaredRedirect =
  | string
  | { readonly to: string; readonly permanent?: boolean };

/** What the handler hands each guard along a pattern. */
export type GuardCall = {
  readonly request: Request;
  readonly params: Match['params'];
};

/**
 * The generated `.k8ordo/routes.gen.ts`'s default export, which the handler
 * reads through `virtual:k8ordo/routes`. `Module` is what a function in it is
 * handed to read a route file's exports off, and `Call` what a guard is
 * handed.
 */
// 生成した表は RoutesModule<never, never> で照らし合わせる。表の関数はそれぞれ
// 自分のルートファイルのモジュールを、guard は自分のパターンの params を受け取る
// ので、どのモジュールもどの params も渡せる handler の側の型には代入できない
export type RoutesModule<Module = Leaf, Call = GuardCall> = {
  readonly routes: Routes;
  /** Per pattern, where a `redirect.ts` sends the visitor. */
  readonly redirects: Readonly<Record<string, DeclaredRedirect>>;
  /**
   * Per page pattern, the declarations along its stack — layouts first, then
   * the page's own, read off the module of the file that answers it.
   */
  readonly paramDeclarations: Readonly<
    Record<string, ((module: Module) => DeclarationList) | undefined>
  >;
  /**
   * Per catch-all pattern, the declarations of the layouts above its
   * not-found — read for the locale they accept, never to refuse it.
   */
  readonly catchAllDeclarations: Readonly<
    Record<string, DeclarationList | undefined>
  >;
  /**
   * Per page pattern, the page state the page exports as `search`, taken
   * from the page's module.
   */
  readonly searchDefinitions: Readonly<
    Record<string, ((module: Module) => unknown) | undefined>
  >;
  /** Per pattern, what reads the page or the not-found that answers it. */
  readonly pageModules: Readonly<Record<string, Load | undefined>>;
  /** Per pattern, what reads the `route.ts` module that answers it. */
  readonly routeModules: Readonly<Record<string, Load | undefined>>;
  /**
   * Per pattern, the `guard.ts` default exports that run before it answers,
   * outer first; `/*` carries the root's.
   */
  readonly guards: Readonly<
    Record<string, ReadonlyArray<(call: Call) => unknown>>
  >;
  /**
   * Per page pattern with a `fallback.tsx`, under a build into files: what
   * reads its shell, the params a shell may leave to the browser, and the
   * declarations of the layouts above it. Empty under a running server.
   */
  readonly fallbacks: Readonly<
    Record<
      string,
      | {
          readonly load: Load;
          readonly open: readonly string[];
          readonly declarations: DeclarationList;
        }
      | undefined
    >
  >;
  /**
   * Per `paths.ts`, by its file relative to `routes/`: what reads it, and the
   * declarations of the layouts in the directories above its own. Empty under
   * a running server.
   */
  readonly paths: Readonly<
    Record<
      string,
      | { readonly load: Load; readonly declarations: DeclarationList }
      | undefined
    >
  >;
};
