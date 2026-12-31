import { existsSync, realpathSync } from 'node:fs';
import { glob } from 'node:fs/promises';
import path from 'node:path';

import type * as Ast from 'typescript/ast';
import type * as Sync from 'typescript/sync';

import type { SourcePosition } from './css.ts';
import { displayPath } from './paths.ts';
import { SetupError } from './setup-error.ts';

const PACKAGE = '@k8ordo/css-modules';
const FIRST_SEMANTIC_ERROR = 2000;
const UNRESOLVED_MAPPER = 18_075;

export type TypeScript = Awaited<ReturnType<typeof loadTypeScript>>;

type Api = InstanceType<TypeScript['API']>;

export type Project = { root: string; tsconfigs: string[] };

export type Source = { program: Sync.Project; file: Ast.SourceFile };

export async function loadTypeScript() {
  try {
    const [{ API, TypeFlags }, { SyntaxKind }] = await Promise.all([
      import('typescript/sync'),
      import('typescript/ast'),
    ]);
    return { API, TypeFlags, SyntaxKind };
  } catch (error) {
    throw new SetupError(
      `check reads the sources with TypeScript 7.1.2 or later; install it next to ${PACKAGE}`,
      { cause: error },
    );
  }
}

export async function findProjects(
  api: Api,
  directories: string[],
): Promise<Project[]> {
  const projectIn = projectReader(api);
  const found = new Map<string, Project>();
  const add = (directory: string): boolean => {
    const project = projectIn(directory);
    if (project !== null) found.set(directory, project);
    return project !== null;
  };
  for (const start of directories) {
    let directory = start;
    while (!add(directory) && directory !== path.dirname(directory)) {
      directory = path.dirname(directory);
    }
    const below = glob('**/tsconfig.json', {
      cwd: start,
      exclude: ['**/node_modules'],
    });
    for await (const file of below) add(path.dirname(path.join(start, file)));
  }
  return [...found.values()].toSorted((a, b) => (a.root < b.root ? -1 : 1));
}

function projectReader(api: Api): (directory: string) => Project | null {
  const parsed = new Map<string, Sync.ParsedCommandLine>();
  const parse = (file: string): Sync.ParsedCommandLine => {
    const known = parsed.get(file);
    if (known !== undefined) return known;
    if (!existsSync(file)) {
      throw new SetupError(
        `${displayPath(file)} is referenced and does not exist`,
      );
    }
    const config = api.parseConfigFile(file);
    // 見つからない extends は、TypeScript も飛ばして残りを読むので止めない。
    // 構文の誤りは、設定が丸ごと失われるので止める。
    const error = config.errors.find(
      ({ code, text }) =>
        code < FIRST_SEMANTIC_ERROR ||
        (code === UNRESOLVED_MAPPER && text.includes(PACKAGE)),
    );
    if (error !== undefined) {
      throw new SetupError(`${displayPath(file)}: ${error.text}`);
    }
    parsed.set(file, config);
    return config;
  };
  return (directory) => {
    const entry = path.join(directory, 'tsconfig.json');
    if (!existsSync(entry)) return null;
    // Set は、回している間に足した要素も回る
    const reached = new Set([entry]);
    for (const file of reached) {
      for (const { path: target } of parse(file).projectReferences ?? []) {
        reached.add(
          target.endsWith('.json')
            ? target
            : path.join(target, 'tsconfig.json'),
        );
      }
    }
    const tsconfigs = [...reached].filter((file) => listsPackage(parse(file)));
    return tsconfigs.some((file) => path.dirname(file) === directory)
      ? { root: directory, tsconfigs }
      : null;
  };
}

function listsPackage({ raw }: Sync.ParsedCommandLine): boolean {
  if (typeof raw !== 'object' || raw === null || !('contentMappers' in raw)) {
    return false;
  }
  const { contentMappers } = raw;
  return (
    Array.isArray(contentMappers) &&
    contentMappers.some(
      (mapper: unknown) =>
        typeof mapper === 'object' &&
        mapper !== null &&
        'package' in mapper &&
        mapper.package === PACKAGE,
    )
  );
}

export function readSources(api: Api, { tsconfigs }: Project): Source[] {
  const snapshot = api.createSnapshot({ openProjects: tsconfigs });
  const sources = new Map<string, Source>();
  for (const tsconfig of tsconfigs) {
    const project = snapshot.getConfiguredProject(tsconfig);
    if (project === undefined) {
      throw new SetupError(`${displayPath(tsconfig)} cannot be opened`);
    }
    for (const fileName of project.program.getSourceFileNames()) {
      if (sources.has(fileName) || fileName.includes('/node_modules/')) {
        continue;
      }
      if (fileName.endsWith('.module.css')) continue;
      const file = project.program.getSourceFile(fileName);
      if (file !== undefined && !file.isDeclarationFile) {
        sources.set(fileName, { program: project, file });
      }
    }
  }
  return [...sources.values()];
}

export function locate(
  file: Ast.SourceFile,
  node: Ast.Node,
): SourcePosition & { file: string } {
  const start = node.getStart(file);
  // ほかの content mapper を通ったファイルでは、TypeScript が読む本文は
  // 書かれた本文ではない
  const [text, offset] = file.spanMap
    ? [
        file.originalText,
        file.spanMap.virtualToOriginalPosition(start).position,
      ]
    : [file.text, start];
  const before = text.slice(0, offset).split('\n');
  return {
    file: realPath(file.fileName),
    line: before.length,
    column: (before.at(-1)?.length ?? 0) + 1,
  };
}

export const realPath = (file: string): string =>
  existsSync(file) ? realpathSync(file) : file;
