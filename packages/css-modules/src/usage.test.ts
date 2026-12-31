import path from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { Diagnostic } from './diagnostic.ts';
import { sortDiagnostics } from './diagnostic.ts';
import { tsCases } from './fixtures/ts-cases.ts';
import { loadCssModules } from './modules.ts';
import { createProject, removeCreated, tsconfig } from './testing.ts';
import { findProjects, loadTypeScript, readSources } from './typescript.ts';
import { analyzeUsage } from './usage.ts';

afterEach(removeCreated);

async function usageIn(
  files: Record<string, string>,
): Promise<{ root: string; diagnostics: Diagnostic[] }> {
  const root = await createProject(files);
  const { modules } = await loadCssModules(
    Object.keys(files)
      .filter(
        (file) =>
          file.endsWith('.module.css') && !file.startsWith('node_modules/'),
      )
      .map((file) => path.join(root, file)),
  );
  const ts = await loadTypeScript();
  const api = new ts.API({ cwd: root, runExternalCode: true });
  try {
    const projects = await findProjects(api, [root]);
    const sources = projects.flatMap((project) => readSources(api, project));
    const problems = analyzeUsage(ts, sources, modules);
    return {
      root,
      diagnostics: sortDiagnostics(
        problems.map(({ diagnostic }) => diagnostic),
      ),
    };
  } finally {
    api.close();
  }
}

async function analyze(files: Record<string, string>) {
  const { root, diagnostics } = await usageIn(files);
  const rel = (file: string) => path.relative(root, file);
  return {
    unused: diagnostics
      .filter((d) => d.rule === 'usage/unused-class')
      .map(
        (d) =>
          `${rel(d.file)}:${/^\.(.+) is never used$/.exec(d.message)?.[1] ?? d.message}`,
      ),
    orphans: diagnostics
      .filter((d) => d.rule === 'usage/unused-module')
      .map((d) => rel(d.file)),
    unanalyzable: diagnostics
      .filter((d) => d.rule === 'usage/unanalyzable')
      .map((d) => `${rel(d.file)}:${d.line}:${d.column}`),
    // Messages name files relative to the cwd, outside the project.
    reasons: diagnostics
      .filter((d) => d.rule === 'usage/unanalyzable')
      .map((d) =>
        d.message.replaceAll(`${path.relative(process.cwd(), root)}/`, ''),
      ),
    other: diagnostics.filter(
      (d) =>
        ![
          'usage/unused-class',
          'usage/unused-module',
          'usage/unanalyzable',
        ].includes(d.rule),
    ),
  };
}

describe('analyzeUsage', () => {
  it.each(tsCases.filter(({ unanalyzable }) => unanalyzable !== true))(
    '$name',
    async ({ files, unused, orphans = [] }) => {
      expect(await analyze(files)).toStrictEqual({
        unused,
        orphans,
        unanalyzable: [],
        reasons: [],
        other: [],
      });
    },
  );

  it.each(tsCases.filter(({ unanalyzable }) => unanalyzable === true))(
    'gives up on the module instead of guessing: $name',
    async ({ files, orphans = [] }) => {
      const { unanalyzable, reasons, ...rest } = await analyze(files);
      expect(rest).toStrictEqual({ unused: [], orphans, other: [] });
      expect(unanalyzable).not.toHaveLength(0);
      for (const reason of reasons) {
        expect(reason).toMatch(
          /^.+, so usage of \S+\.module\.css cannot be determined$/,
        );
      }
    },
  );

  it('reports unused classes at their first occurrence in the CSS', async () => {
    const { root, diagnostics } = await usageIn({
      'a.module.css': '.used {}\n.gone:hover,\n  .used .gone { color: red; }',
      'a.tsx':
        "import styles from './a.module.css';\nexport const A = () => <div className={styles.used} />;",
    });
    expect(diagnostics[0]).toMatchObject({
      file: path.join(root, 'a.module.css'),
      line: 2,
      column: 1,
      endLine: 2,
      endColumn: 6,
      rule: 'usage/unused-class',
    });
  });

  it('points at the dynamic access in the source, counting columns in characters', async () => {
    const { root, diagnostics } = await usageIn({
      'a.module.css': '.a {}',
      'a.tsx':
        "import styles from './a.module.css';\nconst 見出し: string = 'a';\nexport const A = () => <div className={styles[見出し]} />;",
    });
    expect(diagnostics[0]).toMatchObject({
      file: path.join(root, 'a.tsx'),
      line: 3,
      column: 40,
      rule: 'usage/unanalyzable',
      message: `a class is accessed dynamically here, so usage of ${path.relative(process.cwd(), path.join(root, 'a.module.css'))} cannot be determined`,
    });
  });

  it('reads only the sources of the program', async () => {
    const summary = await analyze({
      'src/a.module.css': '.a {} .b {}',
      'src/a.ts':
        "import styles from './a.module.css';\nexport const a = styles.a;",
      'scripts/b.ts':
        "import styles from '../src/a.module.css';\nexport const b = styles.b;",
      'tsconfig.json': tsconfig({ include: ['src'] }),
    });
    expect(summary.unused).toStrictEqual(['src/a.module.css:b']);
  });

  it('narrows an index to the classes its type allows', async () => {
    const summary = await analyze({
      'a.module.css': '.primary {} .secondary {} .danger {}',
      'a.tsx':
        "import styles from './a.module.css';\ntype Variant = 'primary' | 'secondary';\nexport const A = ({ v }: { v: Variant }) => <div className={styles[v]} />;",
    });
    expect(summary).toMatchObject({
      unused: ['a.module.css:danger'],
      unanalyzable: [],
    });
  });

  it('reports an escaping shorthand property once', async () => {
    const summary = await analyze({
      'a.module.css': '.a {}',
      'a.tsx':
        "import styles from './a.module.css';\nexport const theme = { styles };",
    });
    expect(summary.unanalyzable).toStrictEqual(['a.tsx:2:24']);
  });

  it('treats a composed class as used when the composing class is used', async () => {
    const summary = await analyze({
      'a.module.css': '.base {} .ext { composes: base; } .lone {}',
      'a.tsx':
        "import styles from './a.module.css';\nexport const A = () => <div className={styles.ext} />;",
    });
    expect(summary.unused).toStrictEqual(['a.module.css:lone']);
  });

  it('follows composes across files and counts the source file as an importer', async () => {
    const summary = await analyze({
      'a.module.css': ".x { composes: a from './b.module.css'; }",
      'b.module.css': '.a {} .b {}',
      'a.tsx':
        "import styles from './a.module.css';\nexport const A = () => <div className={styles.x} />;",
    });
    expect(summary.orphans).toStrictEqual([]);
    expect(summary.unused).toStrictEqual(['b.module.css:b']);
  });

  it('does not credit a class composed by an unused class', async () => {
    const summary = await analyze({
      'a.module.css': '.base {} .ext { composes: base; }',
      'a.tsx':
        "import styles from './a.module.css';\nexport const A = () => <div className={String(styles.other)} />;",
    });
    expect(summary.unused).toStrictEqual([
      'a.module.css:base',
      'a.module.css:ext',
    ]);
  });

  it('ignores a shadowing local variable with the same name', async () => {
    const summary = await analyze({
      'a.module.css': '.a {} .b {}',
      'a.tsx':
        "import styles from './a.module.css';\nfunction f(styles: Record<string, string>) { return styles.b; }\nexport const A = () => <div className={f({}) + styles.a} />;",
    });
    expect(summary.unused).toStrictEqual(['a.module.css:b']);
  });

  it('reports a dynamic import as unanalyzable, at the right column after non-ASCII text', async () => {
    const summary = await analyze({
      'a.module.css': '.a {}',
      'a.ts':
        "const 見出し = 1;\nexport const load = () => import('./a.module.css');",
    });
    expect(summary.orphans).toStrictEqual([]);
    expect(summary.unanalyzable).toStrictEqual(['a.ts:2:27']);
    expect(summary.reasons).toStrictEqual([
      'the module is imported dynamically here, so usage of a.module.css cannot be determined',
    ]);
  });

  it('names `s.default` when the default member of a namespace import escapes', async () => {
    const summary = await analyze({
      'a.module.css': '.a {}',
      'a.ts':
        "import * as s from './a.module.css';\nexport const all = s.default;",
    });
    expect(summary.reasons).toStrictEqual([
      's.default escapes as a value here, so usage of a.module.css cannot be determined',
    ]);
  });
});
