#!/usr/bin/env node
import { parseArgs } from 'node:util';

import { check } from './check.ts';
import type { CheckedProject } from './check.ts';
import { formatDiagnostic, formatGitHubAnnotation } from './diagnostic.ts';
import { displayPath } from './paths.ts';
import { SetupError } from './setup-error.ts';

const USAGE = `usage: css-modules check [--format text|github] [path...]

Reports unused classes, impure modules, values that bypass the design tokens
and CSS outside Baseline, in every project around and below the paths. The
default path is this directory.
`;

const summaryOf = (project: CheckedProject): string => {
  const { root, diagnostics, modules, stylesheets, tokens } = project;
  const result =
    diagnostics.length > 0
      ? `${diagnostics.length} problem(s)`
      : 'no problems found';
  const categories = tokens.length > 0 ? tokens.join(', ') : 'none';
  return `css-modules: ${result} in ${displayPath(root)} (modules: ${modules}, stylesheets: ${stylesheets}, tokens: ${categories})`;
};

const args = process.argv.slice(2);
const toGitHub = args.some(
  (arg, index) =>
    arg === '--format=github' ||
    (arg === '--format' && args[index + 1] === 'github'),
);

const run = async (): Promise<void> => {
  const { positionals, values } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      format: { type: 'string', default: 'text' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help === true) {
    process.stdout.write(USAGE);
    return;
  }
  const [command, ...paths] = positionals;
  if (command !== 'check') {
    process.stderr.write(USAGE);
    process.exitCode = 2;
    return;
  }
  if (values.format !== 'text' && values.format !== 'github') {
    throw new SetupError(
      `unknown format "${values.format}"; use text or github`,
    );
  }
  for (const project of await check(paths.length > 0 ? paths : ['.'])) {
    const lines = project.diagnostics.map((diagnostic) =>
      toGitHub
        ? formatGitHubAnnotation(diagnostic)
        : formatDiagnostic(diagnostic, process.cwd()),
    );
    process.stdout.write(`${[...lines, summaryOf(project)].join('\n')}\n`);
    if (project.diagnostics.length > 0) process.exitCode = 1;
  }
};

const isUsageError = (error: unknown): error is Error =>
  error instanceof SetupError ||
  (error instanceof TypeError &&
    'code' in error &&
    String(error.code).startsWith('ERR_PARSE_ARGS_'));

try {
  await run();
} catch (error) {
  process.exitCode = 2;
  if (isUsageError(error)) {
    process.stderr.write(
      toGitHub
        ? `::error title=css-modules::${error.message}\n`
        : `css-modules: ${error.message}\n`,
    );
  } else {
    console.error(error);
  }
}
