import { ResolverFactory } from 'oxc-resolver';
import type { NapiResolveOptions } from 'oxc-resolver';

// pnpm の bin は、ワークスペース中の依存を NODE_PATH で渡す。読むと、
// アプリが入れていない @k8ordo/ui のトークンまで見つかる
export const createResolver = (options: NapiResolveOptions): ResolverFactory =>
  new ResolverFactory({ ...options, nodePath: false });
