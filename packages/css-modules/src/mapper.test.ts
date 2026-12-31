import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { createProject, removeCreated } from './testing.ts';

const TSC = path.join(
  path.dirname(
    createRequire(import.meta.url).resolve('typescript/package.json'),
  ),
  'bin/tsc',
);
afterEach(removeCreated);

function typeErrors(dir: string): string[] {
  const { stdout } = spawnSync(
    process.execPath,
    [TSC, '-p', '.', '--noEmit', '--pretty', 'false', '--runExternalCode'],
    { cwd: dir, encoding: 'utf-8' },
  );
  return stdout.match(/^\S+\(\d+,\d+\): error [^\s:]+/gm) ?? [];
}

type Position = {
  line: number;
  character: number;
};

type Range = {
  start: Position;
  end: Position;
};

/**
 * Asks TypeScript's language server about the last `needle` of a file, and
 * applies the rename it answers with to the files of the project.
 */
async function editor(dir: string, name: string, needle: string) {
  // The server names files by their real path, and macOS links its temporary directory.
  const root = await fs.realpath(dir);
  const server = spawn(process.execPath, [TSC, '--lsp', '--stdio'], {
    cwd: root,
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  const answers = new Map<
    number,
    (message: { result?: unknown; error?: unknown }) => void
  >();
  const send = (message: object) => {
    const body = JSON.stringify({ jsonrpc: '2.0', ...message });
    server.stdin.write(
      `Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`,
    );
  };
  const request = async <T>(method: string, params: object): Promise<T> => {
    const id = answers.size + 1;
    const { result, error } = await new Promise<{
      result?: unknown;
      error?: unknown;
    }>((resolve) => {
      answers.set(id, resolve);
      send({ id, method, params });
    });
    if (error !== undefined)
      throw new Error(`${method}: ${JSON.stringify(error)}`);
    return result as T;
  };
  let buffer = Buffer.alloc(0);
  server.stdout.on('data', (chunk: Buffer) => {
    buffer = Buffer.concat([buffer, chunk]);
    for (;;) {
      const headerEnd = buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;
      const length = Number(
        /content-length: *(\d+)/i.exec(
          buffer.toString('utf-8', 0, headerEnd),
        )![1],
      );
      const bodyStart = headerEnd + 4;
      if (buffer.length < bodyStart + length) return;
      const message = JSON.parse(
        buffer.toString('utf-8', bodyStart, bodyStart + length),
      );
      buffer = buffer.subarray(bodyStart + length);
      if (message.method === undefined) answers.get(message.id)?.(message);
      else if (message.id !== undefined) {
        // The server asks for its settings and to watch files; the defaults do.
        const items: unknown[] | undefined = message.params?.items;
        send({ id: message.id, result: items ? items.map(() => null) : null });
      }
    }
  });

  const uri = (file: string) => pathToFileURL(path.join(root, file)).href;
  const file = (of: string) =>
    path.relative(pathToFileURL(root).pathname, new URL(of).pathname);
  const text = await fs.readFile(path.join(root, name), 'utf-8');
  const before = text.slice(0, text.lastIndexOf(needle)).split('\n');
  const at = {
    textDocument: { uri: uri(name) },
    position: { line: before.length - 1, character: before.at(-1)!.length },
  };
  await request('initialize', {
    processId: process.pid,
    rootUri: pathToFileURL(root).href,
    workspaceFolders: [{ uri: pathToFileURL(root).href, name: 'project' }],
    capabilities: {},
    initializationOptions: { runExternalCode: true },
  });
  send({ method: 'initialized', params: {} });
  send({
    method: 'textDocument/didOpen',
    params: {
      textDocument: {
        uri: uri(name),
        languageId: 'typescript',
        version: 1,
        text,
      },
    },
  });

  return {
    async definition(): Promise<string[]> {
      type Location = { uri: string; range: Range };
      const found = await request<Location | Location[] | null>(
        'textDocument/definition',
        at,
      );
      return [found ?? []]
        .flat()
        .map(
          ({ uri: of, range }) =>
            `${file(of)}:${range.start.line + 1}:${range.start.character + 1}`,
        );
    },
    async rename(newName: string): Promise<Record<string, string>> {
      const { changes } = await request<{
        changes: Record<string, Array<{ range: Range; newText: string }>>;
      }>('textDocument/rename', { ...at, newName });
      const renamed: Record<string, string> = {};
      for (const [of, edits] of Object.entries(changes)) {
        const lines = (
          await fs.readFile(path.join(root, file(of)), 'utf-8')
        ).split('\n');
        // From the last one back, so that no edit moves the next.
        for (const { range, newText } of edits.toSorted(
          (a, b) =>
            b.range.start.line - a.range.start.line ||
            b.range.start.character - a.range.start.character,
        )) {
          const line = lines[range.start.line]!;
          lines[range.start.line] =
            line.slice(0, range.start.character) +
            newText +
            line.slice(range.end.character);
        }
        renamed[file(of)] = lines.join('\n');
      }
      return renamed;
    },
    close: () => server.kill(),
  };
}

describe('the content mapper', () => {
  it('types a stylesheet as an object of its classes', async () => {
    const dir = await createProject({
      'src/a.module.css': '.container {} .primary-btn {}',
      'src/a.ts': [
        'import styles from "./a.module.css";',
        'export const used: string[] = [styles.container, styles["primary-btn"]];',
        'export const missing = styles.nope;',
        '',
      ].join('\n'),
    });
    expect(typeErrors(dir)).toStrictEqual(['src/a.ts(3,31): error TS2339']);
  });

  it('leaves a stylesheet that does not parse without classes, hiding no other error', async () => {
    const dir = await createProject({
      'src/a.module.css': '.a { color: red',
      'src/a.ts':
        'import styles from "./a.module.css";\nexport const a = styles.a;\n',
      'src/b.ts': 'export const n: number = "n";\n',
    });
    expect(typeErrors(dir)).toStrictEqual([
      'src/a.ts(2,25): error TS2339',
      'src/b.ts(1,14): error TS2322',
    ]);
  });
});

describe('the content mapper in an editor', () => {
  const stylesheet = [
    '.card { animation: pop 1s; }',
    '.card:hover, .primary-btn {}',
    '@keyframes pop {}',
    '@media (width > 1px) { .primary-btn .card {} }',
    '.wide { composes: card; }',
    '',
  ].join('\n');
  const source = (expression: string) =>
    `import styles from "./a.module.css";\nexport const used = ${expression};\n`;

  it.each([
    ['card', 'styles.card', 'panel', 'styles.panel'],
    ['primary-btn', 'styles["primary-btn"]', 'main-btn', 'styles["main-btn"]'],
    ['pop', 'styles.pop', 'grow', 'styles.grow'],
  ])(
    'renames %s everywhere the stylesheet writes it',
    async (name, before, newName, after) => {
      const dir = await createProject({
        'src/a.module.css': stylesheet,
        'src/a.ts': source(before),
      });
      const server = await editor(dir, 'src/a.ts', name);
      try {
        expect(await server.rename(newName)).toStrictEqual({
          'src/a.module.css': stylesheet.replaceAll(name, newName),
          'src/a.ts': source(after),
        });
      } finally {
        server.close();
      }
    },
  );

  it.each([
    ['card', 'styles.card', 'src/a.module.css:1:2'],
    ['primary-btn', 'styles["primary-btn"]', 'src/a.module.css:2:15'],
    ['pop', 'styles.pop', 'src/a.module.css:3:12'],
  ])(
    'goes from %s to its first declaration only',
    async (name, expression, declaration) => {
      const dir = await createProject({
        'src/a.module.css': stylesheet,
        'src/a.ts': source(expression),
      });
      const server = await editor(dir, 'src/a.ts', name);
      try {
        expect(await server.definition()).toStrictEqual([declaration]);
      } finally {
        server.close();
      }
    },
  );
});
