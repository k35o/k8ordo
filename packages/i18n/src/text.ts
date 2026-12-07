import { currentLocale, inBrowser } from '@k8ordo/contracts';
import type { ReactElement } from 'react';

import type { RegisteredLocale } from './register';

/**
 * The variant for the locale of the render in progress — the request's on a
 * server, the URL's in the browser — read where it is called. Write one call
 * per piece of text, in the component that shows it, with a variant for every
 * registered locale: a string, or one React element when the text holds
 * markup.
 *
 * ```tsx
 * export function OrderSummary({ count }: { count: number }) {
 *   return (
 *     <section aria-label={text({ ja: '注文', en: 'Order' })}>
 *       <p>{text({ ja: `${count}点`, en: count === 1 ? '1 item' : `${count} items` })}</p>
 *     </section>
 *   );
 * }
 * ```
 *
 * Call it inside a function that runs as the text is shown — a component, a
 * function it calls, a `() => text(…)` handed to an API that calls it then.
 * Called at module scope it runs once, as the module loads, and the text
 * stays in whichever locale was current at that moment.
 *
 * When nothing names a locale, the variant is the default locale's — the one
 * `defineLocales` registered. Called where no set is defined, it throws: the
 * module that calls `defineLocales` has to run first, on every side
 * (`@k8ordo/framework` runs `src/i18n.ts` before anything else; under
 * Next.js the root layout imports it on the server and the client providers
 * in the browser; a test or a Storybook preview imports it).
 */
export function text<V extends string | ReactElement>(
  variants: Readonly<Record<RegisteredLocale, V>>,
): V {
  const locale = currentLocale() as RegisteredLocale | null;
  if (locale === null) {
    throw new TypeError(
      inBrowser
        ? "text: no locale set is defined in this browser — import the module that calls defineLocales from a client module that loads before any text() call: a Client Component the root layout renders (with Next.js, the client providers), a test's setupFiles, or .storybook/preview.tsx. Under @k8ordo/framework, export the set as locales from src/i18n.ts"
        : "text: no locale set is defined on this server — import the module that calls defineLocales from the root layout, or from a test's setupFiles. Under @k8ordo/framework, export the set as locales from src/i18n.ts",
    );
  }
  // 型は欠けを拒むが、型を通らない JS からの呼び出しや、登録と違う集合を
  // 定義したアプリでは欠けうる
  const variant: V | undefined = (
    variants as Readonly<Partial<Record<string, V>>>
  )[locale];
  if (variant === undefined) {
    throw new TypeError(
      `text: no text for ${JSON.stringify(locale)} in ${JSON.stringify(Object.keys(variants))}`,
    );
  }
  return variant;
}
