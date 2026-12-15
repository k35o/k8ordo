import { currentLocale } from '@k8ordo/contracts';
import { bindParams } from '@k8ordo/router';
import type { BoundHref } from '@k8ordo/router';

import type { Register } from './runtime/route-files';

/**
 * The params `href` fills in by itself, as the generated `Register` names
 * them: `locale`, under an application whose `src/i18n.ts` exports
 * `locales`. None before `.k8ordo/` is generated, or without the set.
 */
type Bound = Register extends {
  boundParams: infer B extends Readonly<Record<string, string>>;
}
  ? B
  : // oxlint-disable-next-line typescript/no-generated-empty-object-type -- 集合の無いアプリでは何も補わない。キーのある型にすると、bindParams がその param を補う扱いになる
    Record<never, never>;

// 型は生成した Register が決め、値は contracts が読む。生成器は src/i18n.ts が
// locales を export するときだけ boundParams を書き、そのとき currentLocale は
// その集合の値を返すので、型と値は食い違わない
const bound = (): Bound => {
  const locale = currentLocale();
  return locale === null ? {} : { locale };
};

/**
 * The router's `href`, with `[locale]` filled in by the current locale: the
 * one the URL names in the browser, and the one the request's params
 * declarations accepted on the server. A link to another locale still
 * passes one (`href('/:locale', { locale: 'en' })`).
 */
export const href: BoundHref<Bound> = bindParams(bound);
