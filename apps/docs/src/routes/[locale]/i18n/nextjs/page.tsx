import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const LAYOUT = `import { LocaleProvider } from '@k8ordo/i18n/next';
import type { ReactNode } from 'react';

import { Providers } from '../../components/providers';
import { locales } from '../../i18n';

export const generateStaticParams = () =>
  locales.all.map((locale) => ({ locale }));

export default function RootLayout({ children }: { children: ReactNode }) {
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

const ACCEPT = `import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';
import type { Metadata } from 'next';

import { NewsList } from '../../../components/news-list';
import { loadNews } from '../../../lib/news';

export const generateMetadata = async (): Promise<Metadata> => {
  await accept();
  return { title: text({ ja: 'お知らせ', en: 'News' }) };
};

export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return (
    <>
      <h1>{text({ ja: 'お知らせ', en: 'News' })}</h1>
      <NewsList news={news} />
    </>
  );
}`;

const SWITCH = `'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { locales } from '../i18n';

export function LocaleSwitch() {
  const pathname = usePathname();
  return locales.all.map((locale) => (
    <Link
      href={locales.localize(pathname, locale) as Route}
      hrefLang={locale}
      key={locale}
      lang={locale}
    >
      {locale}
    </Link>
  ));
}`;

const PAGE = `<ContactForm
  action={sendContact.bind(null, locales.getLocale())}
  prepared={prepareForm(contactForm)}
/>`;

const ACTION = `'use server';

import { parseForm } from '@k8ordo/form/server';

import { locales } from '../i18n';
import { contactForm } from './contact-definition';

export async function sendContact(
  locale: string,
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  return locales.run(locales.is(locale) ? locale : locales.default, () => {
    const parsed = parseForm(contactForm, formData);
    return parsed.success ? { accepted: true } : parsed.state;
  });
}`;

const PROXY = `import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { locales } from './i18n';

export function proxy(request: NextRequest): NextResponse {
  return NextResponse.redirect(
    new URL(\`/\${locales.negotiateRequest(request)}\`, request.nextUrl),
  );
}

export const config = { matcher: '/' };`;

export default function I18nNextjsPage() {
  return (
    <DocPage
      introduction={text({
        ja: 'Next.jsのApp Routerでも、ロケールはURLの先頭の区間です。最上位のレイアウトを`app/[locale]/layout.tsx`に置き、`@k8ordo/i18n/next`の`LocaleProvider`を1つ置くと、Server ComponentとClient Componentの文言がURLのロケールで描かれるようになります。',
        en: 'Under Next.js’s App Router the locale is the first segment of the URL too. Put the root layout at `app/[locale]/layout.tsx` with one `LocaleProvider` from `@k8ordo/i18n/next`, and the text of Server Components and Client Components renders in the URL’s locale.',
      })}
      path="/:locale/i18n/nextjs"
    >
      <DocSection
        id="layout"
        title={text({ ja: '最上位のレイアウト', en: 'The root layout' })}
      >
        <CodeBlock
          callouts={{
            15: text({
              ja: 'その下のClient Componentにロケールを渡す',
              en: 'Hands the locale to the Client Components below',
            }),
          }}
          code={LAYOUT}
          lang="tsx"
          marks={{ 15: 'highlight' }}
          title="src/app/[locale]/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n/next`は、Next.js 16.3以降の`next/root-params`からロケールを読みます。root paramsは最上位のレイアウトのパラメータなので、`app/layout.tsx`は作らず、`app/[locale]/layout.tsx`を最上位にします。',
              en: '`@k8ordo/i18n/next` reads the locale from `next/root-params`, which Next.js 16.3 and later provide. Root params are the root layout’s parameters, so make `app/[locale]/layout.tsx` the root layout and write no `app/layout.tsx`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<body>`の中を`LocaleProvider`で1回だけ包みます。`generateStaticParams`で`locales.all`を返すと、ロケールごとのページを静的に書き出せます。',
              en: 'Wrap `<body>`’s children in `LocaleProvider`, once. Return `locales.all` from `generateStaticParams` to write each locale’s pages statically.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={PROVIDERS}
          lang="tsx"
          marks={{ 5: 'highlight' }}
          title="src/components/providers.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでも集合を定義するため、レイアウトが描くClient Componentで`src/i18n.ts`をimportします。忘れると、ブラウザで`text`を呼んだ時点で`text: no locale set is defined in this browser`のエラーになります。',
              en: 'For the browser to define the set too, import `src/i18n.ts` from a Client Component the layout renders. Without it, `text` called in the browser throws `text: no locale set is defined in this browser`.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`LocaleProvider`は値を渡すだけのProviderです。Next.jsはレイアウトとページを並べて描くので、レイアウトが読んだロケールをページのClient Componentに渡す方法がほかにありません。`@k8ordo/framework`は描画の前にロケールを読むので、Providerを置きません。',
                en: '`LocaleProvider` only hands a value down. Next.js renders a layout and its page side by side, so there is no other way for the layout’s locale to reach the page’s Client Components. `@k8ordo/framework` reads the locale before it renders anything, so it has no provider.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="accept"
        title={text({
          ja: 'asyncのServer Component',
          en: 'Async Server Components',
        })}
      >
        <CodeBlock
          callouts={{
            14: text({
              ja: 'ほかの処理より前に書く',
              en: 'Before anything else',
            }),
          }}
          code={ACCEPT}
          lang="tsx"
          marks={{ 9: 'highlight', 14: 'highlight' }}
          title="src/app/[locale]/news/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'asyncでないServer ComponentとClient Componentは、何も書かずに`text`を呼べます。ページは静的なままです。',
              en: 'A Server Component that is not async, and a Client Component, call `text` with nothing written. The page stays static.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'asyncのServer Componentと`generateMetadata`は、最初に`await accept()`を書きます。`text`はReactの`use()`でロケールを読み、`use()`は`await`の後では使えないからです。`accept()`がリクエストに1回だけロケールを読み、後の`text`はその値を使います。',
              en: 'An async Server Component and `generateMetadata` write `await accept()` first. `text` reads the locale through React’s `use()`, which is not available after an `await`. `accept()` reads it once for the request, and every `text` call after it uses that value.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '書き忘れると、`await`の後の`text`が`@k8ordo/i18n/next: text was read after an await`で始まるエラーになります。最初の`await`より前に`text`を呼ぶと、エラーも出ないまま応答が止まることがあります。`accept()`は、関数の最初に書きます。',
                en: 'Forgotten, `text` after an `await` throws an error starting `@k8ordo/i18n/next: text was read after an await`. `text` called before the first `await` can stop the response with no error at all. Write `accept()` first in the function.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '同じリクエストで別のコンポーネントが`accept()`を呼んでいると、書き忘れてもエラーにならないことがあります。asyncのコンポーネントは、それぞれ自分で`accept()`を書きます。',
                en: 'Another component’s `accept()` in the same request can hide a missing one, so each async component writes its own.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="client"
        title={text({
          ja: 'Client Componentと言語の切り替え',
          en: 'Client Components and switching',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'Client Componentは`LocaleProvider`が渡すロケールを読みます。サーバーではcontextから、ブラウザでは`LocaleProvider`が最後に描いたロケールを読みます。',
              en: 'A Client Component reads the locale `LocaleProvider` hands it: through context on the server, and in the browser the locale `LocaleProvider` last rendered.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでURLを読まないのは、Next.jsが次のページを描く間もURLを前のページのままにするからです。`next/link`で別のロケールへ移ると、`@k8ordo/ui`と`@k8ordo/form`の組み込みの文言まで切り替わります。',
              en: 'The browser does not read the URL, because Next.js keeps it on the page being left while it renders the next one. Following a `next/link` to another locale switches every text, `@k8ordo/ui`’s and `@k8ordo/form`’s built-in words included.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={SWITCH}
          lang="tsx"
          marks={{ 13: 'highlight' }}
          title="src/components/locale-switch.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '言語の切り替えは、`usePathname()`のpathnameを`locales.localize`で別のロケールにした`next/link`です。',
              en: 'A language switcher is a `next/link` to the pathname `usePathname()` returns, taken to another locale with `locales.localize`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="actions"
        title={text({
          ja: 'Server ActionとRoute Handler',
          en: 'Server Actions and Route Handlers',
        })}
      >
        <CodeBlock
          code={PAGE}
          lang="tsx"
          marks={{ 2: 'highlight' }}
          title="src/app/[locale]/contact/page.tsx"
        />
        <CodeBlock
          callouts={{
            13: text({
              ja: 'ブラウザから戻った値なので確かめ直す',
              en: 'Checked again: it came back from the browser',
            }),
          }}
          code={ACTION}
          lang="ts"
          marks={{ 13: 'highlight' }}
          title="src/lib/contact-actions.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'Server ActionとRoute Handlerは描画の外で動き、Next.jsはroot paramsを渡しません。ページがロケールを`bind`でアクションに渡し、アクションは`locales.run`の中で`text`を呼びます。',
              en: 'Server Actions and Route Handlers run outside a render, and Next.js gives them no root params. The page binds its locale to the action, and the action calls `text` inside `locales.run`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`run`の外で呼んだ`text`は、既定のロケールの文を返します。ここで`accept()`を呼ぶと、`accept: not inside a Server Component render`で始まるエラーになります。',
              en: '`text` called outside `run` returns the default locale’s text. Calling `accept()` here throws an error starting `accept: not inside a Server Component render`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="root"
        title={text({
          ja: '`/`と集合に無いロケール',
          en: '`/` and locales outside the set',
        })}
      >
        <CodeBlock code={PROXY} lang="ts" title="src/proxy.ts" />
        <p>
          <Rich>
            {text({
              ja: '`/`は、proxyで`negotiateRequest`が選んだロケールへリダイレクトします。選び方は',
              en: '`/` is redirected by the proxy to the locale `negotiateRequest` picks. How it picks is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/negotiate" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '集合に無い`[locale]`は`notFound()`になり、`/fr/…`は404を返します。`locales.params`は`@k8ordo/framework`の宣言なので、Next.jsでは使いません。',
              en: 'A `[locale]` outside the set is `notFound()`, so `/fr/…` answers 404. `locales.params` is `@k8ordo/framework`’s declaration and has no part here.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
