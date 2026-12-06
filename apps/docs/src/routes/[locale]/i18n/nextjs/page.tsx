import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { Rich } from '../../../../components/rich';
import * as m from '../../../../messages';

const t = m.i18nNextjs;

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

const ACCEPT = `import { accept } from '@k8ordo/i18n/next';
import type { Metadata } from 'next';

import { loadNews } from '../../../lib/news';
import { count, documentTitle, title } from '../../../messages/news';

export const generateMetadata = async (): Promise<Metadata> => {
  await accept();
  return { title: documentTitle() };
};

export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return (
    <>
      <h1>{title()}</h1>
      <p>{count(news.length)}</p>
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
    <DocPage introduction={t.introduction} path="/:locale/i18n/nextjs">
      <DocSection id="layout" title={t.layoutTitle}>
        <CodeBlock
          callouts={{ 15: t.layoutCallout() }}
          code={LAYOUT}
          lang="tsx"
          marks={{ 15: 'highlight' }}
          title="src/app/[locale]/layout.tsx"
        />
        <p>
          <Rich>{t.layoutVersion()}</Rich>
        </p>
        <p>
          <Rich>{t.layoutProvider()}</Rich>
        </p>
        <CodeBlock
          code={PROVIDERS}
          lang="tsx"
          marks={{ 5: 'highlight' }}
          title="src/components/providers.tsx"
        />
        <p>
          <Rich>{t.layoutBrowser()}</Rich>
        </p>
        <Note>
          <p>
            <Rich>{t.layoutProviderWhy()}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection id="accept" title={t.acceptTitle}>
        <CodeBlock
          callouts={{ 13: t.acceptCallout() }}
          code={ACCEPT}
          lang="tsx"
          marks={{ 8: 'highlight', 13: 'highlight' }}
          title="src/app/[locale]/news/page.tsx"
        />
        <p>
          <Rich>{t.acceptSync()}</Rich>
        </p>
        <p>
          <Rich>{t.acceptFirst()}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>{t.acceptForgotten()}</Rich>
          </p>
          <p>
            <Rich>{t.acceptEach()}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection id="client" title={t.clientTitle}>
        <p>
          <Rich>{t.clientRead()}</Rich>
        </p>
        <p>
          <Rich>{t.clientUrl()}</Rich>
        </p>
        <CodeBlock
          code={SWITCH}
          lang="tsx"
          marks={{ 13: 'highlight' }}
          title="src/components/locale-switch.tsx"
        />
        <p>
          <Rich>{t.clientSwitch()}</Rich>
        </p>
      </DocSection>

      <DocSection id="actions" title={t.actionTitle}>
        <CodeBlock
          code={PAGE}
          lang="tsx"
          marks={{ 2: 'highlight' }}
          title="src/app/[locale]/contact/page.tsx"
        />
        <CodeBlock
          callouts={{ 13: t.actionCallout() }}
          code={ACTION}
          lang="ts"
          marks={{ 13: 'highlight' }}
          title="src/lib/contact-actions.ts"
        />
        <p>
          <Rich>{t.actionNoParams()}</Rich>
        </p>
        <p>
          <Rich>{t.actionOutside()}</Rich>
        </p>
      </DocSection>

      <DocSection id="root" title={t.rootTitle}>
        <CodeBlock code={PROXY} lang="ts" title="src/proxy.ts" />
        <p>
          <Rich>{t.rootProxy()}</Rich>
          <LocaleAnchor path="/:locale/i18n/negotiate">
            {m.i18n.navNegotiate()}
          </LocaleAnchor>
          <Rich>{t.see()}</Rich>
        </p>
        <p>
          <Rich>{t.rootNotFound()}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
