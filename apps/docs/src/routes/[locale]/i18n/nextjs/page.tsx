import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const DEFINE = `import { defineLocales } from '@k8ordo/i18n';
import type { LocaleOf } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});

declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}`;

const LAYOUT = `import { LocaleProvider } from '@k8ordo/i18n/next';
import type { ReactNode } from 'react';

import { Providers } from '../../components/providers';
import { locales } from '../../i18n';

export const generateStaticParams = () =>
  locales.all.map((locale) => ({ locale }));

export default function Layout({ children }: { children: ReactNode }) {
  const locale = locales.getLocale();
  return (
    <html dir={locales.definitions[locale].dir} lang={locale}>
      <body>
        <LocaleProvider>
          <Providers>{children}</Providers>
        </LocaleProvider>
      </body>
    </html>
  );
}`;

const PROVIDERS = `'use client';

import type { ReactNode } from 'react';

import '../i18n';

export function Providers({ children }: { children: ReactNode }) {
  return children;
}`;

const ASYNC = `import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';

import { getOrders } from '../../../lib/orders';

export default async function OrdersPage() {
  await accept();
  const orders = await getOrders();
  return (
    <h1>
      {text({
        ja: \`注文\${String(orders.length)}件\`,
        en: \`\${String(orders.length)} orders\`,
      })}
    </h1>
  );
}`;

const ACTION = `'use server';

import { text } from '@k8ordo/i18n';

import { locales } from '../i18n';
import { mail } from './mail';

export async function sendContact(locale: string, data: FormData) {
  return locales.run(
    locales.is(locale) ? locale : locales.default,
    async () => {
      const subject = text({ ja: 'お問い合わせ', en: 'Your inquiry' });
      await mail(subject, data);
    },
  );
}`;

const PROXY = `import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { locales } from './i18n';

export function proxy(request: NextRequest) {
  return NextResponse.redirect(
    new URL(\`/\${locales.negotiateRequest(request)}\`, request.nextUrl),
  );
}

export const config = { matcher: '/' };`;

export default function I18nNextjsPage() {
  const defineTheLocales = text({
    ja: 'ロケールの定義',
    en: 'Defining the locales',
  });
  const rootLayout = text({
    ja: '一番外側のレイアウト',
    en: 'The root layout',
  });
  const asyncServerComponents = text({
    ja: '非同期のServer Component',
    en: 'Async Server Components',
  });
  const serverActions = text({ ja: 'Server Action', en: 'Server Actions' });
  const choosingOnRoot = text({
    ja: '`/`でロケールを選ぶ',
    en: 'Choosing a locale on `/`',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'Next.jsのApp Routerで、パスの`[locale]`を現在のロケールにします。',
        en: 'Make the root `[locale]` the current locale under the Next.js App Router.',
      })}
      path="/:locale/i18n/nextjs"
    >
      <LearnSection id="define" title={defineTheLocales}>
        <CodeCard
          code={DEFINE}
          lang="ts"
          marks={[11, 13]}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Next.jsでは`Register`の型が生成されないので、ロケールを定義した`src/i18n.ts`に書きます。`Register`の`locale`には、`LocaleOf<typeof locales>`を入れます。',
              en: 'Under Next.js nothing generates `Register`, so write it in `src/i18n.ts`, where the locales are defined. Its `locale` is `LocaleOf<typeof locales>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Register`を書くまでは、`text`の呼び出しがすべて型エラーになります。',
              en: 'Until `Register` is written, every `text` call is a type error.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="layout" title={rootLayout}>
        <CodeCard
          code={LAYOUT}
          lang="tsx"
          marks={[11, 15, 16]}
          title="src/app/[locale]/layout.tsx"
        />
        <CodeCard
          code={PROVIDERS}
          lang="tsx"
          marks={[5]}
          title="src/components/providers.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '一番外側のレイアウトは`src/app/[locale]/layout.tsx`で、`src/app/layout.tsx`は置きません。`/fr`のように定義に無い`[locale]`は、404になります。',
              en: 'The root layout is `src/app/[locale]/layout.tsx`, with no `src/app/layout.tsx`. A `[locale]` the set does not have, such as `/fr`, is a 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`LocaleProvider`は、ページのClient Componentにロケールを渡すServer Componentです。`<body>`の中に1回だけ置きます。Next.jsはレイアウトとページを別々にレンダーするので、レイアウトが読んだロケールをページへ渡す方法がほかにありません。',
              en: '`LocaleProvider` is a Server Component that hands the locale to the page’s Client Components. Place it once, inside `<body>`. Next.js renders a layout and its page side by side, so nothing else can hand the locale down.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`Providers`は`'use client'`のモジュールに書き、そのモジュールで`src/i18n.ts`をimportします。これで、ブラウザでもロケールが定義されます。",
              en: "`Providers` is a `'use client'` module that imports `src/i18n.ts`, so the locales are defined in the browser too.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="async" title={asyncServerComponents}>
        <CodeCard
          code={ASYNC}
          lang="tsx"
          marks={[7]}
          title="src/app/[locale]/orders/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'async関数のServer Componentと`generateMetadata`では、何よりも先に`await accept()`を呼びます。Reactでは`await`の後にパスの`[locale]`を読めないので、`accept`がリクエストごとに1回だけ読みます。',
              en: 'An async Server Component and `generateMetadata` `await accept()` first, before anything else. React does not allow reading the `[locale]` param after an `await`, so `accept` reads it once for the request.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同期のServer ComponentとClient Componentでは、`accept()`は要りません。',
              en: 'A synchronous Server Component and a Client Component need no `accept()`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="action" title={serverActions}>
        <CodeCard
          code={ACTION}
          lang="ts"
          marks={[9, 10]}
          title="src/lib/contact-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server ActionとRoute Handlerはレンダーの外で動くので、Next.jsはパスの`[locale]`を渡しません。`locales.run`に渡した関数の中で、`text`を呼びます。',
              en: 'A Server Action or a Route Handler runs outside a render, and Next.js gives it no `[locale]`. Call `text` inside the function passed to `locales.run`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページから受け取った`locale`は、`locales.is`で確かめてから使います。定義に無い値なら、デフォルトのロケールにします。',
              en: 'Check the `locale` the page sent with `locales.is` before using it, and fall back to the default for a value the set does not have.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="root" title={choosingOnRoot}>
        <CodeCard code={PROXY} lang="ts" marks={[8, 12]} title="src/proxy.ts" />
        <p>
          <Rich>
            {text({
              ja: '`proxy`は、`/`へのリクエストを`negotiateRequest`が選んだロケールへリダイレクトします。`Accept-Language`が`ja`なら、`/ja`へ移ります。',
              en: '`proxy` redirects a request for `/` to the locale `negotiateRequest` picks. With `Accept-Language` at `ja`, it goes to `/ja`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`matcher`を`/`にして、ほかのパスでは`proxy`を動かしません。ロケールの選び方は、',
              en: 'The `matcher` of `/` keeps `proxy` off every other path. For how the locale is chosen, see ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/negotiation" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: '.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
