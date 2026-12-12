import { execFileSync } from 'node:child_process';

// 部品の CSS がアプリへ届くかは、組み上がったアプリでしか確かめられないので、
// テストがビルドを走らせる
export default function setup(): void {
  execFileSync('pnpm', ['exec', 'vp', 'build'], {
    cwd: import.meta.dirname,
    stdio: 'pipe',
  });
}
