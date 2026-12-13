import { execFileSync } from 'node:child_process';

// MCP App が 1 枚の HTML になるかは、ビルドの出力でしか確かめられないので、
// テストがビルドを走らせる。アプリ本体のビルドも同じ script で通す
export default function setup(): void {
  execFileSync('pnpm', ['run', 'build'], {
    cwd: import.meta.dirname,
    stdio: 'pipe',
  });
}
