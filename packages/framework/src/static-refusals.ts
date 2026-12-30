import { ROUTE_METHODS } from '@k8ordo/framework-engine';

const WANTS_SERVER = "this application wants mode: 'server'";

export const refusing = (refusals: readonly string[]): Error =>
  new Error(refusals.map((refusal) => `framework: ${refusal}`).join('\n\n'));

/** The entry whose every export answers a request. */
export const SERVER_ENTRY = '@k8ordo/framework/server';

/**
 * The request API answers a request — its cookies, its headers, a redirect
 * from an action — and a file is written once for every visitor. Named every
 * importer at once, as the Server Action refusal names every action module.
 */
export const serverImportRefusal = (files: readonly string[]): string =>
  `static build cannot answer a request — a file is written once for every visitor, and these import ${SERVER_ENTRY}:\n${files
    .map((file) => `  ${file}`)
    .join('\n')}\n${WANTS_SERVER}`;

/** The Server Action refusal, naming every module that declares one. */
export const actionRefusal = (files: readonly string[]): string =>
  `static build cannot ship Server Actions — a file cannot receive one, and ${files.length === 1 ? 'this declares' : 'these declare'} 'use server':\n${files
    .map((file) => `  ${file}`)
    .join('\n')}\n${WANTS_SERVER}`;

/**
 * A `guard.ts` decides how a request is answered, and a file is never
 * requested of anything that could run one. Named every one at once, as the
 * Server Action refusal names every action module.
 */
export const guardRefusal = (files: readonly string[]): string =>
  `static build cannot run guard.ts — a file has no request to guard, and these are guards:\n${files
    .map((file) => `  ${file}`)
    .join('\n')}\n${WANTS_SERVER}`;

/**
 * A `[...name]` directory answers pathnames of any depth, and a build writes
 * a file per pathname it is told of — `paths.ts` gives one parameter's values,
 * one segment each. Named every one at once.
 */
export const restRefusal = (dirs: readonly string[]): string =>
  `static build cannot write a [...name] directory — it answers a pathname of any depth, which only a request names, and ${dirs.length === 1 ? 'this is one' : 'these are'}:\n${dirs
    .map((dir) => `  ${dir}`)
    .join('\n')}\n${WANTS_SERVER}`;

/**
 * A page that reads the search is rendered for each search it is given, and a
 * file is the same whatever the search holds. Named every one at once.
 */
export const searchRefusal = (pages: readonly string[]): string =>
  `static build cannot hand a page the search — a file is the same for every search, and these pages export search:\n${pages
    .map((page) => `  ${page}`)
    .join('\n')}\n${WANTS_SERVER}`;

/** What a route.ts exports that a file cannot answer: anything but `GET`. */
export const unwritable = (names: ReadonlySet<string>): string[] =>
  ROUTE_METHODS.filter((method) => method !== 'GET' && names.has(method));

/**
 * The build writes a route.ts as the file its `GET` answers, and a file
 * answers nothing else. Named every one at once, with what it exports.
 */
export const routeRefusal = (
  routes: ReadonlyArray<readonly [string, readonly string[]]>,
): string =>
  `static build writes a route.ts as the file its GET answers, and a file cannot answer another method — these export one:\n${routes
    .map(([file, methods]) => `  ${file} (${methods.join(', ')})`)
    .join('\n')}\n${WANTS_SERVER}`;

/**
 * A route.ts's methods and a page's `search` are read from the file by name,
 * and `export *` names nothing — what it brings could be a `POST` the build
 * never sees and `vite dev` answers. Named every one at once.
 */
export const reexportRefusal = (files: readonly string[]): string =>
  `static build reads a route.ts's methods and a page's search by name, and export * names none of them — ${files.length === 1 ? 'this re-exports' : 'these re-export'} another module whole:\n${files
    .map((file) => `  ${file}`)
    .join(
      '\n',
    )}\nname what ${files.length === 1 ? 'it exports' : 'they export'}, as export { GET } from '../../lib/feed' does`;

/** The route files whose exports static mode reads. */
export const READ_BY_NAME = new Set(['route', 'page']);
