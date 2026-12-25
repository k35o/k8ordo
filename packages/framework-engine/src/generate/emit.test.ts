import { describe, expect, it } from 'vite-plus/test';

import { parseRouteTree } from '../grammar/tree';
import {
  emitRegisterModule,
  emitRoutesModule,
  unreachableRoutes,
} from './emit';

const emit = (files: readonly string[]): string => {
  const { tree, problems } = parseRouteTree(files);
  expect(problems).toStrictEqual([]);
  return emitRoutesModule(tree, { importPrefix: './routes' });
};

describe('the emitted table', () => {
  const source = emit([
    'layout.tsx',
    'page.tsx',
    'not-found.tsx',
    'products/page.tsx',
    'products/[id]/page.tsx',
    '(docs)/layout.tsx',
    '(docs)/guide/page.tsx',
  ]);

  it('imports the layouts with the table, extensionless', () => {
    expect(source).toContain("import layout from './routes/layout';");
    expect(source).toContain(
      "import docs_layout from './routes/(docs)/layout';",
    );
  });

  it('reads each page when a request reaches it, extensionless', () => {
    expect(source).toContain("const page = () => import('./routes/page');");
    expect(source).toContain(
      "const products_id_page = () => import('./routes/products/[id]/page');",
    );
  });

  it('reads the router through the framework, never naming the router', () => {
    expect(source).toContain(
      "import { defineRoutes } from '@k8ordo/framework/generated';",
    );
    expect(source).not.toContain('@k8ordo/router');
  });

  it('imports the types it checks route files against from the framework, and writes none of its own', () => {
    expect(source).toContain(
      "import type { Layout, Page, RoutesModule } from '@k8ordo/framework/generated';",
    );
    expect(source).not.toMatch(/^type (?:Page|Layout)\b/mu);
    expect(source).not.toContain('ComponentType');
  });

  it('ends with what the handler reads, as one default export checked against the type the handler reads it as', () => {
    expect(source.slice(source.indexOf('export default {'))).toBe(
      [
        'export default {',
        '  routes,',
        '  redirects,',
        '  paramDeclarations,',
        '  catchAllDeclarations,',
        '  searchDefinitions,',
        '  pageModules,',
        '  routeModules,',
        '  guards,',
        '  fallbacks,',
        '  paths,',
        '} satisfies RoutesModule<never, never>;',
        '',
      ].join('\n'),
    );
    expect(source.match(/^export const /gmu)).toStrictEqual(['export const ']);
  });

  it('wraps everything in the root layout through the transparent key', () => {
    expect(source).toContain('export const routes = defineRoutes({');
    expect(source).toMatch(
      /'\/': \{\n\s+layout: layout satisfies Layout<'\/'>,/u,
    );
  });

  it('gives a directory with only a page that page, as lazy() over what reads it', () => {
    expect(source).toContain(
      "'/:id': lazy(products_id_page) satisfies Page<'/products/:id'>,",
    );
    expect(source).toContain("import { lazy } from 'react';");
  });

  it('gives a directory with children a branch', () => {
    expect(source).toMatch(/'\/products': \{\n\s+children: \{/u);
  });

  it('keeps the group key so the layout applies without a URL segment', () => {
    expect(source).toMatch(
      /'\/\(docs\)': \{\n\s+layout: docs_layout satisfies Layout<'\/'>,/u,
    );
  });

  it('places not-found last, where declaration order makes it the fallback', () => {
    const entries = [...source.matchAll(/^\s+'(\/[^']*)':/gmu)].map(
      (match) => match[1],
    );
    expect(entries.at(-1)).toBe('/*');
  });
});

describe('naming', () => {
  it('keeps colliding paths apart', () => {
    const source = emit(['(a)/x/page.tsx', 'a/x/page.tsx']);
    expect(source).toContain(
      "const a_x_page = () => import('./routes/(a)/x/page');",
    );
    expect(source).toContain(
      "const a_x_page_2 = () => import('./routes/a/x/page');",
    );
  });

  it('emits a flat record when the root has no layout', () => {
    const source = emit(['page.tsx', 'about/page.tsx']);
    expect(source).toContain("  '/': lazy(page) satisfies Page<'/'>,");
    expect(source).toContain(
      "  '/about': lazy(about_page) satisfies Page<'/about'>,",
    );
    expect(source).not.toContain('layout:');
    expect(source).toContain(
      "import type { Page, RoutesModule } from '@k8ordo/framework/generated';",
    );
  });
});

describe('what a route file is promised', () => {
  it('states each page against its own pattern', () => {
    const source = emit([
      'page.tsx',
      'products/page.tsx',
      'products/[id]/page.tsx',
      'not-found.tsx',
    ]);
    expect(source).toContain("lazy(page) satisfies Page<'/'>");
    expect(source).toContain("lazy(products_page) satisfies Page<'/products'>");
    expect(source).toContain(
      "lazy(products_id_page) satisfies Page<'/products/:id'>",
    );
    expect(source).toContain("lazy(not_found) satisfies Page<'/*'>");
  });

  it('states the files of a [...name] directory against its rest pattern', () => {
    const source = emit([
      'page.tsx',
      'files/[...path]/layout.tsx',
      'files/[...path]/page.tsx',
      'api/[...rest]/route.ts',
    ]);
    expect(source).toContain("'/:path+': {");
    expect(source).toContain(
      "lazy(files_path_page) satisfies Page<'/files/:path+'>",
    );
    expect(source).toContain(
      "files_path_layout satisfies Layout<'/files/:path+'>",
    );
    expect(source).toContain("'/api/:rest+': api_rest_route,");
  });

  it('states a layout against the prefix every route below it shares', () => {
    const source = emit([
      'layout.tsx',
      'page.tsx',
      '[locale]/layout.tsx',
      '[locale]/page.tsx',
    ]);
    expect(source).toContain("layout satisfies Layout<'/'>");
    expect(source).toContain("locale_layout satisfies Layout<'/:locale'>");
  });

  it('gives a group layout the prefix the group does not add', () => {
    const source = emit([
      'page.tsx',
      '(docs)/layout.tsx',
      '(docs)/guide/page.tsx',
    ]);
    expect(source).toContain("docs_layout satisfies Layout<'/'>");
    expect(source).toContain("lazy(docs_guide_page) satisfies Page<'/guide'>");
  });
});

describe('the emitted register', () => {
  it('wires the table into the router through the framework, never naming the router', () => {
    const source = emitRegisterModule({ routesModule: './routes.gen' });
    expect(source).toContain("declare module '@k8ordo/framework/generated' {");
    expect(source).toContain(
      [
        '  interface RouterRegister {',
        '    routes: typeof routes;',
        '    // A link takes a param as the page receives it — typed by its declaration.',
        '    params: ParsedParamsMap<ParamDeclarations>;',
        '  }',
      ].join('\n'),
    );
    expect(source).not.toContain('@k8ordo/router');
  });

  it('tells the framework’s own Register what route files receive beyond their params', () => {
    const source = emitRegisterModule({ routesModule: './routes.gen' });
    expect(source).toContain(
      [
        '  interface Register {',
        '    // A paths.ts receives the params above it as the layouts above read them.',
        '    pathsParams: ParsedParamsMap<PathsDeclarations>;',
        '    // A page that exports `search` receives what it reads.',
        '    search: SearchReads;',
        '  }',
      ].join('\n'),
    );
  });

  it('types what each paths.ts receives, the same under both modes', () => {
    const source = emitRegisterModule({ routesModule: './routes.gen' });
    expect(source).toContain(
      "import type { ParamDeclarations, PathsDeclarations, routes, SearchReads } from './routes.gen';",
    );
    expect(source).toContain(
      'pathsParams: ParsedParamsMap<PathsDeclarations>;',
    );
  });

  it('has href fill [locale] with a locale of the set the application declares, and nothing without one', () => {
    expect(
      emitRegisterModule({
        routesModule: './routes.gen',
        localesModule: '../src/i18n',
      }),
    ).toContain('    boundParams: { locale: LocaleOf<typeof locales> };');
    expect(emitRegisterModule({ routesModule: './routes.gen' })).not.toContain(
      'boundParams',
    );
  });

  it('holds every message to the locale set the application declares', () => {
    const source = emitRegisterModule({
      routesModule: './routes.gen',
      localesModule: '../src/i18n',
    });
    expect(source.split('\n')[0]).toBe(
      '// Generated by @k8ordo/framework from routes/ and src/i18n.ts. Do not edit.',
    );
    expect(source).toContain("import type { LocaleOf } from '@k8ordo/i18n';");
    expect(source).toContain("import type { locales } from '../src/i18n';");
    expect(source).toContain(
      [
        "declare module '@k8ordo/i18n' {",
        '  interface Register {',
        '    locale: LocaleOf<typeof locales>;',
        '  }',
        '}',
      ].join('\n'),
    );
  });

  it('says nothing to @k8ordo/i18n without a locale set', () => {
    const source = emitRegisterModule({ routesModule: './routes.gen' });
    expect(source).not.toContain('i18n');
    expect(source).not.toContain('locales');
  });

  it('types env and import.meta.env by the declarations src/env.ts exports', () => {
    const source = emitRegisterModule({
      routesModule: './routes.gen',
      envModule: { specifier: '../src/env', server: true, client: true },
    });
    expect(source.split('\n')[0]).toBe(
      '// Generated by @k8ordo/framework from routes/ and src/env.ts. Do not edit.',
    );
    expect(source).toContain(
      [
        "type Variable = { readonly '~kind': 'string' | 'email' | 'url' | 'tel' | 'number' | 'integer' | 'boolean' | 'enum' | 'date' | 'time' | 'datetime'; readonly messages?: never };",
        "type Produced<Declaration extends { readonly '~kind': 'object'; readonly fields: { readonly [name: string]: Variable }; readonly '~types'?: { readonly value: unknown } | undefined }> =",
        "  NonNullable<Declaration['~types']>['value'];",
        '',
        "declare module '@k8ordo/framework/env' {",
        '  interface Register {',
        '    env: Produced<typeof server>;',
        '  }',
        '}',
        '',
        'declare global {',
        '  // The public variables, as the build writes them in.',
        '  interface ImportMetaEnv extends Readonly<Produced<typeof client>> {}',
        '  // A public variable src/env.ts does not declare is a type error.',
        '  interface ViteTypeOptions {',
        '    strictImportMetaEnv: unknown;',
        '  }',
        '}',
      ].join('\n'),
    );
  });

  it('names both modules it was generated from', () => {
    const source = emitRegisterModule({
      routesModule: './routes.gen',
      localesModule: '../src/i18n',
      envModule: { specifier: '../src/env', server: true, client: false },
    });
    expect(source.split('\n')[0]).toBe(
      '// Generated by @k8ordo/framework from routes/ and src/i18n.ts and src/env.ts. Do not edit.',
    );
  });

  it('types links by the params declarations the route files declared', () => {
    const source = emitRegisterModule({ routesModule: './routes.gen' });
    expect(source).toContain('params: ParsedParamsMap<ParamDeclarations>;');
    expect(source).toContain(
      "import type { ParamDeclarations, PathsDeclarations, routes, SearchReads } from './routes.gen';",
    );
  });
});

describe('params declarations', () => {
  const files = [
    'layout.tsx',
    'page.tsx',
    'not-found.tsx',
    '[locale]/layout.tsx',
    '[locale]/page.tsx',
    '[locale]/not-found.tsx',
    '[locale]/products/[id]/page.tsx',
    '[locale]/about/page.tsx',
  ];
  const withParams = new Set([
    '[locale]/layout.tsx',
    '[locale]/products/[id]/page.tsx',
  ]);
  const source = emitRoutesModule(parseRouteTree(files).tree, {
    importPrefix: './routes',
    withParams,
  });

  const map = (name: string): string => {
    const start = source.indexOf(`const ${name} = {`);
    return source.slice(start, source.indexOf('} as const;', start));
  };

  it('is emitted from a table the grammar accepted', () => {
    expect(parseRouteTree(files).problems).toStrictEqual([]);
  });

  it('imports a layout’s declaration beside the layout, and reads a page’s off the page', () => {
    expect(source).toContain(
      "import locale_layout, { params as locale_layout_params } from './routes/[locale]/layout';",
    );
    expect(source).toContain(
      "const locale_products_id_page = () => import('./routes/[locale]/products/[id]/page');",
    );
    expect(source).not.toContain('locale_products_id_page_params');
  });

  it('checks each declaration against the pattern its file sits under', () => {
    expect(source).toContain(
      "Checked<typeof locale_layout_params, ParamsDeclarationFor<'/:locale'>>,",
    );
    expect(source).toContain(
      "Checked<Loaded<typeof locale_products_id_page>['params'], ParamsDeclarationFor<'/:locale/products/:id'>>,",
    );
  });

  it('lists, per page, the declarations along its stack — layouts first, then its own off the page', () => {
    expect(source).toContain(
      "'/:locale/products/:id': (page: Loaded<typeof locale_products_id_page>) => [locale_layout_params, page.params] as const,",
    );
    // 自分はスキーマを持たないが、上のレイアウトのものは受ける
    expect(source).toContain(
      "'/:locale': () => [locale_layout_params] as const,",
    );
    expect(source).toContain(
      "'/:locale/about': () => [locale_layout_params] as const,",
    );
    // ルートのページは何の下にもない
    expect(map('paramDeclarations')).not.toContain("'/':");
  });

  it('types a page by the declarations that run before it, and leaves the rest alone', () => {
    expect(source).toContain(
      "lazy(locale_products_id_page) satisfies Page<'/:locale/products/:id', ParamDeclarations['/:locale/products/:id']>",
    );
    expect(source).toContain("lazy(page) satisfies Page<'/'>");
    // catch-all の params はスキーマが拒んでも答えるので、型も文字列のまま
    expect(source).toContain("lazy(not_found) satisfies Page<'/*'>");
    expect(source).toContain(
      "lazy(locale_not_found) satisfies Page<'/:locale/*'>",
    );
    // レイアウトは文字列のまま受ける
    expect(source).toContain("locale_layout satisfies Layout<'/:locale'>");
  });

  it('lists, per catch-all, the declarations of the layouts above its not-found — apart from the pages, which they type', () => {
    // ルートの not-found の上にはスキーマが無いので、載るのは 1 つだけ
    expect(map('catchAllDeclarations')).toBe(
      "const catchAllDeclarations = {\n  '/:locale/*': [locale_layout_params],\n",
    );
    expect(map('paramDeclarations')).not.toContain('/*');
  });

  it('emits empty maps, and no declaration import, when nothing declares one', () => {
    const { tree } = parseRouteTree(['page.tsx', 'not-found.tsx']);
    const plain = emitRoutesModule(tree, { importPrefix: './routes' });
    expect(plain).toContain('const paramDeclarations = {\n} as const;');
    expect(plain).toContain('const catchAllDeclarations = {\n} as const;');
    expect(plain).not.toContain('ParamsDeclarationFor');
  });
});

describe('a [locale] directory under a locale set', () => {
  const files = [
    'layout.tsx',
    'page.tsx',
    '[locale]/layout.tsx',
    '[locale]/page.tsx',
    '[locale]/paths.ts',
    '[locale]/not-found.tsx',
    '[locale]/posts/[id]/page.tsx',
    '[locale]/posts/[id]/paths.ts',
    '[locale]/posts/[id]/fallback.tsx',
  ];
  const { tree } = parseRouteTree(files);
  const source = emitRoutesModule(tree, {
    importPrefix: './routes',
    mode: 'static',
    withParams: new Set(['[locale]/posts/[id]/page.tsx']),
    localesModule: '../src/i18n',
  });
  const map = (name: string): string => {
    const start = source.indexOf(`const ${name} = {`);
    return source.slice(start, source.indexOf('} as const;', start));
  };

  it('is read with the params the locale set declares, imported from where it is declared', () => {
    expect(source).toContain(
      "import { locales as i18n_locales } from '../src/i18n';",
    );
    expect(source).toContain('const i18n_locale_params = i18n_locales.params;');
  });

  it('declares [locale] for every page below it, before the declarations its route files export', () => {
    expect(source).toContain(
      "'/:locale': () => [i18n_locale_params] as const,",
    );
    expect(source).toContain(
      "'/:locale/posts/:id': (page: Loaded<typeof locale_posts_id_page>) => [i18n_locale_params, page.params] as const,",
    );
    expect(map('paramDeclarations')).not.toContain("'/':");
  });

  it('declares it for the not-found below it, so a 404 renders in the locale its URL names', () => {
    expect(map('catchAllDeclarations')).toContain(
      "'/:locale/*': [i18n_locale_params],",
    );
  });

  it('hands a paths.ts below it the locale read, and the [locale] directory’s own paths.ts nothing', () => {
    expect(source).toContain("'/:locale': [];");
    expect(source).toContain(
      "'/:locale/posts/:id': [typeof i18n_locale_params];",
    );
  });

  it('declares it for a shell below it, which runs the layouts’ declarations', () => {
    expect(map('fallbacks')).toContain('declarations: [i18n_locale_params],');
  });

  it('leaves [locale] an ordinary parameter without a locale set', () => {
    const plain = emitRoutesModule(tree, {
      importPrefix: './routes',
      mode: 'static',
      withParams: new Set(['[locale]/posts/[id]/page.tsx']),
    });
    expect(plain).not.toContain('i18n_locale');
    expect(plain).toContain(
      "'/:locale/posts/:id': (page: Loaded<typeof locale_posts_id_page>) => [page.params] as const,",
    );
    expect(plain).not.toContain("'/:locale': () =>");
  });
});

// ディレクトリは名前順で届く。その順序でしか出ない重なりを見たいので、
// ここでも同じに並べる。
const treeOf = (files: readonly string[]) => {
  const { tree, problems } = parseRouteTree(files.toSorted());
  expect(problems).toStrictEqual([]);
  return tree;
};

describe('unreachableRoutes', () => {
  it('says nothing when every route can be reached', () => {
    expect(
      unreachableRoutes(
        treeOf(['page.tsx', 'about/page.tsx', '[slug]/page.tsx']),
      ),
    ).toStrictEqual([]);
  });

  it('names the route a group makes unreachable, and what took it', () => {
    // グループは両方の種類の URL を 1 つのキーの下に持つので、順序では
    // 直せない。ページが黙って出荷されないより、落ちる方がよい。
    const problems = unreachableRoutes(
      treeOf([
        'page.tsx',
        'about/page.tsx',
        '(shop)/layout.tsx',
        '(shop)/sale/page.tsx',
        '(shop)/[id]/page.tsx',
      ]),
    );
    expect(problems).toStrictEqual([
      {
        path: 'about/page.tsx',
        message:
          '"/about" can never match — "/:id" ((shop)/[id]/page.tsx) is declared first and answers it',
      },
    ]);
  });

  it('says nothing of a literal page beside a [slug]/redirect.ts', () => {
    expect(
      unreachableRoutes(
        treeOf(['page.tsx', 'about/page.tsx', '[slug]/redirect.ts']),
      ),
    ).toStrictEqual([]);
  });

  it('names a redirect that a group puts before a page it shadows', () => {
    const problems = unreachableRoutes(
      treeOf([
        'page.tsx',
        'about/page.tsx',
        '(legacy)/sale/page.tsx',
        '(legacy)/[slug]/redirect.ts',
      ]),
    );
    expect(problems).toStrictEqual([
      {
        path: 'about/page.tsx',
        message:
          '"/about" can never match — "/:slug" ((legacy)/[slug]/redirect.ts) is declared first and answers it',
      },
    ]);
  });

  it('names a route the catch-all above it swallows', () => {
    const problems = unreachableRoutes(
      treeOf([
        'page.tsx',
        'about/page.tsx',
        '(shell)/layout.tsx',
        '(shell)/docs/page.tsx',
        '(shell)/not-found.tsx',
      ]),
    );
    expect(problems.map((problem) => problem.path)).toStrictEqual([
      'about/page.tsx',
    ]);
  });
});

describe('error.tsx in the emitted table', () => {
  const source = emit([
    'layout.tsx',
    'page.tsx',
    'error.tsx',
    'shop/error.tsx',
    'shop/page.tsx',
  ]);

  it('puts the error component on the branch beside the layout', () => {
    expect(source).toMatch(
      /'\/': \{\n\s+layout: layout satisfies Layout<'\/'>,\n\s+error: error satisfies ErrorComponent,/u,
    );
  });

  it('makes a directory with a page and an error a branch of its own', () => {
    expect(source).toMatch(
      /'\/shop': \{\n\s+error: shop_error satisfies ErrorComponent,\n\s+children: \{\n\s+'\/': lazy\(shop_page\) satisfies Page<'\/shop'>,/u,
    );
  });

  it('imports the router type it checks the component against', () => {
    expect(source).toContain('ErrorComponent');
    expect(source).toMatch(/import type \{ ErrorComponent, /u);
  });
});

describe('redirect.ts in the emitted table', () => {
  const source = emit([
    'page.tsx',
    'old/redirect.ts',
    '[locale]/legacy/redirect.ts',
    '[locale]/page.tsx',
  ]);

  it('lists each redirect under its pattern', () => {
    expect(source).toContain(
      "import old_redirect from './routes/old/redirect';",
    );
    expect(source).toContain(
      "'/old': old_redirect satisfies RedirectFrom<'/old', typeof old_redirect>,",
    );
    expect(source).toContain(
      "'/:locale/legacy': locale_legacy_redirect satisfies RedirectFrom<'/:locale/legacy', typeof locale_legacy_redirect>,",
    );
  });

  it('holds its place in the table with a component that renders nothing', () => {
    // 描くものではないので、表に置くのは宣言した順番の中での位置だけ
    expect(source).toContain('const answered = (): null => null;');
    expect(source).toContain("'/old': answered,");
    expect(source).not.toMatch(/old_redirect satisfies Page/u);
  });

  it('emits an empty map when nothing redirects', () => {
    expect(emit(['page.tsx'])).toContain('const redirects = {\n} as const;');
  });
});

describe('the request', () => {
  it.each(['static', 'server'] as const)(
    'is in no route file props under mode: %s, which read it through cookies() and requestHeaders()',
    (mode) => {
      const { tree } = parseRouteTree(['layout.tsx', 'page.tsx']);
      const source = emitRoutesModule(tree, { importPrefix: './routes', mode });
      expect(source).not.toMatch(/\brequest:/u);
      expect(source).not.toContain('RouteRequest');
      expect(
        emitRegisterModule({ routesModule: './routes.gen' }),
      ).not.toContain('request');
    },
  );
});

const guardMap = (text: string): string => {
  const start = text.indexOf('const guards = {');
  return text.slice(start, text.indexOf('} as const;', start));
};

describe('guard.ts in the emitted table', () => {
  const source = emit([
    'layout.tsx',
    'page.tsx',
    'guard.ts',
    'not-found.tsx',
    'old/redirect.ts',
    'admin/guard.ts',
    'admin/page.tsx',
    'admin/[id]/page.tsx',
    'admin/not-found.tsx',
  ]);

  it('checks each guard against the pattern its directory puts it under', () => {
    expect(source).toContain("import admin_guard from './routes/admin/guard';");
    expect(source).toContain("Checked<typeof guard, Guard<'/'>>,");
    expect(source).toContain("Checked<typeof admin_guard, Guard<'/admin'>>,");
  });

  it('lists, per pattern, the guards that run before it answers — outer first', () => {
    const map = guardMap(source);
    expect(map).toContain("'/': [guard],");
    expect(map).toContain("'/admin': [guard, admin_guard],");
    expect(map).toContain("'/admin/:id': [guard, admin_guard],");
    expect(map).toContain("'/admin/*': [guard, admin_guard],");
    expect(map).toContain("'/*': [guard],");
  });

  it('leaves a redirect out, since it answers before any guard runs', () => {
    expect(guardMap(source)).not.toContain('/old');
  });

  it('keeps guards out of the route table, where nothing renders them', () => {
    expect(tableOf(source)).not.toContain('guard');
  });

  it('gives /* the root guards even where no not-found.tsx declares it', () => {
    const map = guardMap(emit(['page.tsx', 'guard.ts']));
    expect(map).toContain("'/*': [guard],");
  });

  it('emits an empty map, and imports no Guard type, when nothing guards', () => {
    const plain = emit(['page.tsx']);
    expect(plain).toContain('const guards = {\n} as const;');
    expect(plain).not.toContain('Guard');
  });
});

describe('route.ts in the emitted table', () => {
  const source = emitRoutesModule(
    parseRouteTree([
      'layout.tsx',
      'page.tsx',
      'feed.xml/route.ts',
      'api/[id]/route.ts',
      'api/[id]/special/page.tsx',
    ]).tree,
    {
      importPrefix: './routes',
      withParams: new Set(['api/[id]/route.ts']),
    },
  );

  it('reads a route.ts whole when a request reaches it, since it answers by its exports', () => {
    expect(source).toContain(
      "const feed_xml_route = () => import('./routes/feed.xml/route');",
    );
  });

  it('holds its place in the table with a component that renders nothing', () => {
    expect(source).toContain('const answered = (): null => null;');
    expect(source).toContain("'/feed.xml': answered,");
    // 子を持つディレクトリでは分岐の '/' に座る
    expect(source).toMatch(/'\/:id': \{\n\s+children: \{\n\s+'\/': answered,/u);
  });

  it('lists each module under its pattern', () => {
    const start = source.indexOf('const routeModules = {');
    expect(source.slice(start, source.indexOf('} as const;', start))).toBe(
      "const routeModules = {\n  '/feed.xml': feed_xml_route,\n  '/api/:id': api_id_route,\n",
    );
  });

  it('checks each module against its pattern, typed by the declarations along it', () => {
    expect(source).toContain(
      "Checked<Loaded<typeof feed_xml_route>, RouteModule<'/feed.xml'>>,",
    );
    expect(source).toContain(
      "Checked<Loaded<typeof api_id_route>, RouteModule<'/api/:id', ParamDeclarations['/api/:id']>>,",
    );
    expect(source).toContain(
      "'/api/:id': (route: Loaded<typeof api_id_route>) => [route.params] as const,",
    );
  });

  it('emits an empty map, and no route types, when nothing answers from a route.ts', () => {
    const plain = emit(['page.tsx']);
    expect(plain).toContain('const routeModules = {\n} as const;');
    expect(plain).not.toContain('RouteModule');
    expect(plain).not.toContain('answered');
  });
});

describe('loading.tsx in the emitted table', () => {
  it('puts the loading component on the branch, checked as a component', () => {
    const source = emit([
      'layout.tsx',
      'page.tsx',
      'products/loading.tsx',
      'products/page.tsx',
    ]);
    expect(source).toMatch(
      /'\/products': \{\n\s+loading: products_loading satisfies ComponentType,\n\s+children: \{\n\s+'\/': lazy\(products_page\) satisfies Page<'\/products'>,/u,
    );
  });

  it('makes the root a branch of its own, so its loading wraps everything', () => {
    const source = emit(['loading.tsx', 'page.tsx']);
    expect(source).toMatch(
      /'\/': \{\n\s+loading: loading satisfies ComponentType,/u,
    );
  });
});

describe('a page that exports search', () => {
  const source = emitRoutesModule(
    parseRouteTree(['page.tsx', 'products/page.tsx', 'products/[id]/page.tsx'])
      .tree,
    {
      importPrefix: './routes',
      withParams: new Set(['products/[id]/page.tsx']),
      withSearch: new Set(['products/page.tsx', 'products/[id]/page.tsx']),
    },
  );

  it('lists, per page, the page state it exports, checked to be one', () => {
    const start = source.indexOf('const searchDefinitions = {');
    expect(source.slice(start, source.indexOf('} as const;', start))).toBe(
      "const searchDefinitions = {\n  '/products': (page: Loaded<typeof products_page>) => page.search satisfies SearchDefinition,\n  '/products/:id': (page: Loaded<typeof products_id_page>) => page.search satisfies SearchDefinition,\n",
    );
    expect(source).not.toContain("from '@k8ordo/state");
  });

  it('types the page by what it reads', () => {
    expect(source).toContain(
      "lazy(products_page) satisfies Page<'/products', [], { search: SearchReads['/products'] }>",
    );
    expect(source).toContain(
      "lazy(products_id_page) satisfies Page<'/products/:id', ParamDeclarations['/products/:id'], { search: SearchReads['/products/:id'] }>",
    );
  });

  it('leaves every other page alone', () => {
    const plain = emit(['page.tsx']);
    expect(plain).toContain("lazy(page) satisfies Page<'/'>");
    expect(plain).toContain('const searchDefinitions = {\n} as const;');
    expect(plain).not.toContain('SearchDefinition');
  });
});

const tableOf = (source: string): string => {
  const start = source.indexOf('export const routes');
  return source.slice(start, source.indexOf('\n});\n', start));
};

describe('fallback.tsx in the emitted table', () => {
  const files = [
    'layout.tsx',
    'page.tsx',
    '[locale]/layout.tsx',
    '[locale]/posts/[id]/page.tsx',
    '[locale]/posts/[id]/fallback.tsx',
  ];
  const withParams = new Set(['layout.tsx', '[locale]/layout.tsx']);
  const emitIn = (mode: 'static' | 'server'): string =>
    emitRoutesModule(parseRouteTree(files).tree, {
      importPrefix: './routes',
      mode,
      withParams,
    });

  it('is emitted from a table the grammar accepted', () => {
    expect(parseRouteTree(files).problems).toStrictEqual([]);
  });

  it('lists, under a build into files, the shell per pattern with its open params and the layouts’ declarations', () => {
    const source = emitIn('static');
    expect(source).toContain(
      "const locale_posts_id_fallback = () => import('./routes/[locale]/posts/[id]/fallback');",
    );
    expect(source).toContain(
      [
        'const fallbacks = {',
        "  '/:locale/posts/:id': {",
        '    load: locale_posts_id_fallback,',
        "    open: ['id'],",
        '    declarations: [layout_params, locale_layout_params],',
        '  },',
        '} as const;',
      ].join('\n'),
    );
    expect(source).toContain(
      "Checked<Loaded<typeof locale_posts_id_fallback>['default'], ComponentType>,",
    );
  });

  it('lists no shell and imports no fallback.tsx under a running server', () => {
    const source = emitIn('server');
    expect(source).toContain('const fallbacks = {} as const;');
    expect(source).not.toContain('fallback.tsx');
    expect(source).not.toContain('/fallback');
  });

  it('lists, under a build into files, what reads each paths.ts by its file with the declarations of the layouts above its directory, checked against the pattern of its directory', () => {
    const source = emitRoutesModule(
      parseRouteTree([...files, '[locale]/paths.ts']).tree,
      { importPrefix: './routes', mode: 'static', withParams },
    );
    expect(source).toContain(
      "const locale_paths = () => import('./routes/[locale]/paths');",
    );
    expect(source).toContain(
      [
        'const paths = {',
        "  '[locale]/paths.ts': {",
        '    load: locale_paths,',
        '    declarations: [layout_params],',
        '  },',
        '} as const;',
      ].join('\n'),
    );
    expect(source).toContain(
      [
        'export type PathsDeclarations = {',
        "  '/:locale': [typeof layout_params];",
        '};',
      ].join('\n'),
    );
    expect(source).toContain(
      "Checked<Loaded<typeof locale_paths>['default'], Paths<'/:locale'>>,",
    );
  });

  it('hands a paths.ts no declaration of a layout in its own directory or of the page beside it, which may read the parameter it is asked for', () => {
    const source = emitRoutesModule(
      parseRouteTree([
        'layout.tsx',
        'page.tsx',
        '[locale]/layout.tsx',
        '[locale]/paths.ts',
        '[locale]/posts/[id]/layout.tsx',
        '[locale]/posts/[id]/page.tsx',
        '[locale]/posts/[id]/paths.ts',
      ]).tree,
      {
        importPrefix: './routes',
        mode: 'static',
        withParams: new Set([
          'layout.tsx',
          '[locale]/layout.tsx',
          '[locale]/posts/[id]/layout.tsx',
          '[locale]/posts/[id]/page.tsx',
        ]),
      },
    );
    expect(source).toContain(
      [
        "  '[locale]/posts/[id]/paths.ts': {",
        '    load: locale_posts_id_paths,',
        '    declarations: [layout_params, locale_layout_params],',
        '  },',
      ].join('\n'),
    );
    expect(source).toContain(
      "  '/:locale/posts/:id': [typeof layout_params, typeof locale_layout_params];",
    );
  });

  it('types the paths.ts files that sibling groups put under one pattern by every distinct stack of layouts above them, so the type is what each receives', () => {
    const source = emitRoutesModule(
      parseRouteTree([
        'page.tsx',
        '[locale]/paths.ts',
        '[locale]/(docs)/layout.tsx',
        '[locale]/(docs)/[id]/page.tsx',
        '[locale]/(docs)/[id]/paths.ts',
        '[locale]/(blog)/[id]/edit/page.tsx',
        '[locale]/(blog)/[id]/paths.ts',
        '[locale]/(wiki)/[id]/history/page.tsx',
        '[locale]/(wiki)/[id]/paths.ts',
      ]).tree,
      {
        importPrefix: './routes',
        mode: 'static',
        withParams: new Set(['[locale]/(docs)/layout.tsx']),
      },
    );
    expect(source).toContain(
      [
        'export type PathsDeclarations = {',
        "  '/:locale': [];",
        "  '/:locale/:id': [typeof locale_docs_layout_params] | [];",
        '};',
      ].join('\n'),
    );
    expect(source).toContain(
      [
        "  '[locale]/(docs)/[id]/paths.ts': {",
        '    load: locale_docs_id_paths,',
        '    declarations: [locale_docs_layout_params],',
        '  },',
        "  '[locale]/(blog)/[id]/paths.ts': {",
        '    load: locale_blog_id_paths,',
        '    declarations: [],',
        '  },',
      ].join('\n'),
    );
  });

  it('lists no values and imports no paths.ts under a running server, and still types what each receives', () => {
    const source = emitRoutesModule(
      parseRouteTree([...files, '[locale]/paths.ts']).tree,
      { importPrefix: './routes', mode: 'server', withParams },
    );
    expect(source).toContain('const paths = {} as const;');
    expect(source).not.toContain('/paths');
    expect(source).not.toContain('PathsChecks');
    expect(source).toContain(
      "import layout, { params as layout_params } from './routes/layout';",
    );
    expect(source).toContain(
      [
        'export type PathsDeclarations = {',
        "  '/:locale': [typeof layout_params];",
        '};',
      ].join('\n'),
    );
  });

  it('leaves the route table as it is without the fallback.tsx', () => {
    const without = emitRoutesModule(
      parseRouteTree(files.filter((file) => !file.endsWith('fallback.tsx')))
        .tree,
      { importPrefix: './routes', mode: 'static', withParams },
    );
    expect(tableOf(emitIn('static'))).toBe(tableOf(without));
  });
});

describe('what the table reads only when a request reaches it', () => {
  const source = emitRoutesModule(
    parseRouteTree([
      'layout.tsx',
      'error.tsx',
      'guard.ts',
      'page.tsx',
      'not-found.tsx',
      'products/loading.tsx',
      'products/page.tsx',
      'feed.xml/route.ts',
      'old/redirect.ts',
      'posts/[id]/page.tsx',
      'posts/[id]/fallback.tsx',
    ]).tree,
    { importPrefix: './routes', mode: 'static' },
  );
  const filesOf = (pattern: RegExp): string[] =>
    [...source.matchAll(pattern)].map(([, file]) => file ?? '').toSorted();

  it('imports the frame of every page, and what answers before anything renders, with the table', () => {
    expect(filesOf(/^import \w+ from '\.\/routes\/(.+)';$/gmu)).toStrictEqual([
      'error',
      'guard',
      'layout',
      'old/redirect',
      'products/loading',
    ]);
  });

  it('reads a page, a not-found, a route.ts and a fallback.tsx only when a request reaches it', () => {
    expect(
      filesOf(/^const \w+ = \(\) => import\('\.\/routes\/(.+)'\);$/gmu),
    ).toStrictEqual([
      'feed.xml/route',
      'not-found',
      'page',
      'posts/[id]/fallback',
      'posts/[id]/page',
      'products/page',
    ]);
  });

  it('lists, per pattern, what reads the page or the not-found that answers it', () => {
    const start = source.indexOf('const pageModules = {');
    expect(source.slice(start, source.indexOf('} as const;', start))).toBe(
      "const pageModules = {\n  '/': page,\n  '/products': products_page,\n  '/posts/:id': posts_id_page,\n  '/*': not_found,\n",
    );
  });
});
