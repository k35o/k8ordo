import path from 'node:path';

import type { RuleId } from './rules.ts';

export type Diagnostic = {
  /** Absolute path of the file the diagnostic points at. */
  file: string;
  /** 1-based line. */
  line: number;
  /** 1-based column. */
  column: number;
  /** 1-based line of the end of the range. */
  endLine?: number;
  /** 1-based column just after the last character of the range, as in SARIF. */
  endColumn?: number;
  rule: RuleId;
  message: string;
};

/** `path:line:col error rule: message`, with the path relative to `cwd`. */
export function formatDiagnostic(diagnostic: Diagnostic, cwd: string): string {
  const { file, line, column, rule, message } = diagnostic;
  return `${path.relative(cwd, file)}:${line}:${column} error ${rule}: ${message}`;
}

/**
 * GitHub Actions workflow command that annotates the file in a pull request.
 *
 * The path is absolute: the runner makes one relative to the repository, and
 * takes a relative one as it is, wherever in the repository the command ran.
 */
export function formatGitHubAnnotation(diagnostic: Diagnostic): string {
  const { file, line, column, endLine, endColumn, rule, message } = diagnostic;
  const properties = [
    `file=${escapeProperty(file)}`,
    `line=${line}`,
    `col=${column}`,
  ];
  if (endLine !== undefined) properties.push(`endLine=${endLine}`);
  if (endColumn !== undefined) properties.push(`endColumn=${endColumn}`);
  properties.push(`title=${escapeProperty(rule)}`);
  return `::error ${properties.join(',')}::${escapeData(message)}`;
}

export function sortDiagnostics(diagnostics: Diagnostic[]): Diagnostic[] {
  return diagnostics.toSorted(
    (a, b) =>
      (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) ||
      a.line - b.line ||
      a.column - b.column,
  );
}

function escapeData(value: string): string {
  return value
    .replaceAll('%', '%25')
    .replaceAll('\r', '%0D')
    .replaceAll('\n', '%0A');
}

function escapeProperty(value: string): string {
  return escapeData(value).replaceAll(':', '%3A').replaceAll(',', '%2C');
}
