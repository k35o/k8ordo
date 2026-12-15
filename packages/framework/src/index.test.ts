import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseSync } from 'vite';
import { describe, expect, it } from 'vite-plus/test';

/**
 * What the router exports and `@k8ordo/framework` does not, each with the
 * reason an application has none to reach for it.
 */
const WITHHELD: Readonly<Record<string, string>> = {
  Router:
    'the framework renders the table on the server; an application mounts no <Router>',
  Outlet: "a layout receives its page as children; Outlet is <Router>'s",
  useParams:
    'reads the match a <Router> provides; a framework page receives its params as a prop',
  defineRoutes:
    'the generated table calls it, through @k8ordo/framework/generated',
  ErrorComponent:
    'what the generated table checks error.tsx against; the component itself takes ErrorProps',
  ParamsOf:
    'the params as strings, which layouts and guards receive; a route file reads LayoutProps or Guard, which take its pattern',
  ParamsDeclarationFor:
    'what the generated table checks a params export against',
  ParsedParams: 'what the generated table types pages by',
  ParsedParamsMap: 'what the generated Register types links by',
  Register:
    'the generated register.gen.ts merges into it, as RouterRegister through @k8ordo/framework/generated',
  Match: 'the match of a hand-written table',
  RouteComponent: 'a node of a hand-written table',
  RouteNode: 'a node of a hand-written table',
  Routes: 'a hand-written table, as defineRoutes returns it',
  RoutesRecord: 'a hand-written table, as defineRoutes takes it',
  PatternOf:
    "the patterns of a hand-written table; RegisteredPattern is the generated table's",
  NavigablePatternOf:
    "the linkable patterns of a hand-written table; RegisteredNavigablePattern is the generated table's",
  PathFor:
    'the path type a pattern spells; a link is written through href, against RegisteredNavigablePattern',
  ParamValue:
    'a building block of BoundParams and RegisteredParams, which are re-exported',
};

/**
 * What the router exports and `@k8ordo/framework` exports a version of its
 * own of, each with the reason.
 */
const REPLACED: Readonly<Record<string, string>> = {
  href: 'fills [locale] with the current locale, so a framework application binds no locale itself',
  PageProps:
    'a route file’s type, which reads the framework’s Register for its search',
  LayoutProps: 'a route file’s type, beside PageProps',
  RouteContext: 'a route file’s type, beside PageProps',
  RegisteredPageParams: 'what PageProps and RouteContext type params by',
};

/** The names a module exports, types included, by the module they come from. */
const exportsOf = async (
  file: string,
): Promise<ReadonlyArray<{ readonly name: string; readonly from: string }>> => {
  const { errors, module } = parseSync(file, await readFile(file, 'utf8'), {
    sourceType: 'module',
  });
  expect(errors).toStrictEqual([]);
  return module.staticExports.flatMap((statement) =>
    statement.entries.map((entry) => ({
      name: entry.exportName.name ?? 'default',
      from: entry.moduleRequest?.value ?? '',
    })),
  );
};

const routerIndex = path.join(
  path.dirname(
    fileURLToPath(import.meta.resolve('@k8ordo/router/package.json')),
  ),
  'src/index.ts',
);

describe('the root entry', () => {
  it('re-exports or withholds, with a reason, every name the router exports', async () => {
    const router = (await exportsOf(routerIndex)).map(({ name }) => name);
    const reexported = (
      await exportsOf(fileURLToPath(new URL('index.ts', import.meta.url)))
    )
      .filter(({ from }) => from === '@k8ordo/router')
      .map(({ name }) => name);
    const notReexported = { ...WITHHELD, ...REPLACED };
    const decided = new Set([...reexported, ...Object.keys(notReexported)]);
    expect(router.filter((name) => !decided.has(name))).toStrictEqual([]);
    // 出さないと決めたものを出していない。一覧が古い名前を抱えてもいない
    expect(reexported.filter((name) => name in notReexported)).toStrictEqual(
      [],
    );
    expect(
      Object.keys(notReexported).filter((name) => !router.includes(name)),
    ).toStrictEqual([]);
  });

  it('exports nothing of the router’s own making — only its own href and the types route files are written against', async () => {
    const own = (
      await exportsOf(fileURLToPath(new URL('index.ts', import.meta.url)))
    ).filter(({ from }) => from !== '@k8ordo/router');
    expect(own).toStrictEqual([
      { name: 'href', from: '@k8ordo/framework-engine/links' },
      { name: 'LayoutProps', from: '@k8ordo/framework-engine/route-files' },
      { name: 'PageProps', from: '@k8ordo/framework-engine/route-files' },
      { name: 'Paths', from: '@k8ordo/framework-engine/route-files' },
      { name: 'RedirectTarget', from: '@k8ordo/framework-engine/route-files' },
      {
        name: 'RegisteredPageParams',
        from: '@k8ordo/framework-engine/route-files',
      },
      { name: 'RouteContext', from: '@k8ordo/framework-engine/route-files' },
    ]);
  });
});
