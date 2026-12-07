import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const RUN = `import { text } from '@k8ordo/i18n';

import { locales } from '../i18n';
import type { Locale } from '../i18n';

export const subjectIn = (locale: Locale) =>
  locales.run(locale, () => text({ ja: 'ようこそ', en: 'Welcome' }));`;

const REGION = `import { locales } from '../i18n';

export function RegionName({ code }: { code: string }) {
  const names = new Intl.DisplayNames(locales.getLocale(), {
    type: 'region',
  });
  return <>{names.of(code)}</>;
}`;

const DOCUMENT = `import type { ReactNode } from 'react';

import { locales } from '../i18n';

export function Document({ children }: { children: ReactNode }) {
  const locale = locales.getLocale();

  return (
    <html dir={locales.definitions[locale].dir} lang={locale}>
      <body>{children}</body>
    </html>
  );
}`;

const DOCUMENT_LOCALE = `'use client';

import { useEffect } from 'react';

import { locales } from '../i18n';

export function DocumentLocale() {
  const locale = locales.getLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locales.definitions[locale].dir;
  }, [locale]);
  return null;
}`;

const BASE = `import { locales } from '../i18n';

// base: '/docs/', URL: '/docs/en/ui'
locales.delocalize('/en/ui');
// { locale: 'en', pathname: '/ui' }
locales.localize('/ui', 'ja');
// '/ja/ui'`;

export default function I18nRoutingPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'ブラウザではURLの先頭の区間が、サーバーでは`locales.run`か`[locale]`のルートが設定したロケールが、今のロケールになります。`getLocale()`でそのタグを読み、`<html lang>`に書けるようになります。',
        en: 'In the browser the first segment of the URL is the current locale; on the server it is the one `locales.run` or a `[locale]` route set. You will be able to read its tag with `getLocale()` and write it into `<html lang>`.',
      })}
      path="/:locale/i18n/routing"
    >
      <DocSection
        id="browser"
        title={text({ ja: 'ブラウザのロケール', en: 'Locale in the browser' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでは、`location.pathname`の先頭の区間がロケールです。`text`は呼ぶたびにURLを読みます。先頭の区間が集合のロケールでないときは、既定のロケールを使います。',
              en: 'In the browser, the first segment of `location.pathname` is the locale. `text` reads the URL each time it is called. When the first segment is not a locale of the set, the default locale is used.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ロケールを持つ状態が無いので、ブラウザでは`locales.run`を使えません。呼ぶと、`locales.run: in the browser the URL is the locale — navigate instead`というエラーになります。',
              en: 'With no state to hold a locale, `locales.run` has no use in the browser. Calling it there fails with `locales.run: in the browser the URL is the locale — navigate instead`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ロケールを変えるには、同じpathnameのまま別のロケールの区間へ移動します。移動すればページが再描画され、文言は新しいURLのロケールで読まれます。書き方は',
              en: 'To change the locale, navigate to the same pathname under another locale’s segment. The page renders again, and its text reads the new URL’s locale. How to write it is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/switch" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="server"
        title={text({ ja: 'サーバーのロケール', en: 'Locale on the server' })}
      >
        <CodeBlock
          code={RUN}
          lang="ts"
          marks={{ 7: 'highlight' }}
          title="src/lib/welcome.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは、`text`は今の非同期コンテキストに設定されたロケールを読みます。メールの件名やバッチ処理で`text`を呼ぶときは、`locales.run(locale, fn)`で囲みます。`fn`とそこから始まる処理がそのロケールで動き、`fn`がasyncでも`await`をまたいでロケールが保たれます。`run`は`fn`の戻り値をそのまま返します。',
              en: 'On the server, `text` reads the locale set for the current async context. To call `text` for an email subject or a batch job, wrap the call in `locales.run(locale, fn)`. `fn`, and everything it starts, runs in that locale, and the locale is kept across awaits when `fn` is async. `run` returns what `fn` returns.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`locales.params`は、`field.object({ locale: field.enum(…) })`の宣言です。集合に無いロケールを拒むだけで、それ自体はロケールを設定しません。`@k8ordo/framework`は`[locale]`のディレクトリをこの宣言で読み、受け付けたロケールがページの描画と、そのページから送ったServer Actionのロケールになります。詳しくは`@k8ordo/framework`の',
              en: '`locales.params` is a declaration, `field.object({ locale: field.enum(…) })`. It refuses a locale outside the set and sets nothing itself. `@k8ordo/framework` reads a `[locale]` directory with it, and the locale it accepted becomes the locale of the page’s render and of the Server Actions posted from that page. See `@k8ordo/framework`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どちらもロケールを設定していないときは、既定のロケールを使います。`text`がリクエストのURLやヘッダーを読むことはありません。ページをサーバーで描画するときは、リクエストのURLの先頭の区間と同じロケールを設定します。違うと、Client Componentがサーバーで書いた文と、ハイドレーションでブラウザが描画する文が食い違います。',
              en: 'When neither has set a locale, the default locale is used; `text` never reads the request’s URL or headers. When a page renders on the server, set the locale named by the first segment of the request’s URL. Otherwise the text a Client Component writes on the server disagrees with what the browser renders when it hydrates.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`AsyncLocalStorage`の無いランタイムでは、`run`がエラーになります。`@k8ordo/framework`がロケールを受け付けるときも同じです。エラー文は`locales.run: this runtime has no AsyncLocalStorage to scope a locale to`のように、呼んだ関数の名前で始まります。既定のロケールで描画を続けることはありません。',
                en: 'On a runtime without `AsyncLocalStorage`, `run` throws, and so does `@k8ordo/framework` as it accepts a locale, with a message that starts with the caller’s name, such as `locales.run: this runtime has no AsyncLocalStorage to scope a locale to`. Neither goes on in the default locale.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="get-locale"
        title={text({ ja: 'ロケールのタグ', en: 'The locale tag' })}
      >
        <CodeBlock
          code={REGION}
          lang="tsx"
          marks={{ 4: 'highlight' }}
          title="src/components/region-name.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ロケールのタグそのものが要るときは、`locales.getLocale()`を呼びます。ブラウザではURLの先頭の区間を、サーバーでは`run`か`[locale]`のルートが設定したロケールを返します。フックではないので、どこからでも呼べます。',
              en: 'When you need the locale tag itself, call `locales.getLocale()`. In the browser it returns the first segment of the URL; on the server, the locale `run` or a `[locale]` route set. It is not a hook, so it can be called anywhere.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`getLocale`は、`export const { getLocale } = locales`のように取り出してexportできます。',
              en: '`getLocale` can be destructured and exported: `export const { getLocale } = locales`.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`getLocale()`はURLの変化を購読しません。Client Componentでは、呼んだ時点のURLを読むだけです。URLの変化に合わせて再描画したいコンポーネントは、`@k8ordo/router`の`usePathname()`を使います。詳しくは`@k8ordo/router`の',
                en: '`getLocale()` does not subscribe to the URL. In a Client Component it reads the URL at the moment it is called. A component that must re-render when the URL changes uses `usePathname()` from `@k8ordo/router`. See `@k8ordo/router`’s ',
              })}
            </Rich>
            <PageLink path="/:locale/router/location" />
            <Rich>{see}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="html-lang"
        title={text({
          ja: '`<html lang>`と`dir`',
          en: '`<html lang>` and `dir`',
        })}
      >
        <CodeBlock
          code={DOCUMENT}
          lang="tsx"
          marks={{ 6: 'highlight', 9: 'highlight' }}
          title="src/components/document.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`lang`と`dir`は、サーバーが書いたHTMLの時点で正しくなければなりません。クローラーやスクリーンリーダーは、ハイドレーションを待たずに読むからです。',
              en: '`lang` and `dir` have to be right in the HTML the server writes, because crawlers and screen readers read it without waiting for hydration.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ロケールが設定されていない描画では、`getLocale()`は既定のロケールを返します。そのページの文言も既定のロケールで描かれるので、`<html>`と文言の言語はそろいます。',
              en: 'In a render where no locale is set, `getLocale()` returns the default locale. The page’s text renders in the default locale too, so `<html>` and the text agree.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '静的なホストの`404.html`は、既定のロケールで1回だけ描いたHTMLです。訪問者のロケールに合わせるには、`not-found.tsx`が描くClient Componentのeffectで、`lang`と`dir`を書き直します。',
              en: 'A static host’s `404.html` is drawn once, in the default locale. To match the visitor’s locale, rewrite `lang` and `dir` from an effect in a Client Component that `not-found.tsx` renders.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={DOCUMENT_LOCALE}
          lang="tsx"
          marks={{ 8: 'highlight', 10: 'highlight', 11: 'highlight' }}
          title="src/components/document-locale.tsx"
        />
      </DocSection>

      <DocSection
        id="base"
        title={text({ ja: 'Viteの`base`', en: 'Vite’s `base`' })}
      >
        <CodeBlock code={BASE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'アプリを`/docs/`のようなサブパスに置くときも、ロケールは`base`より下の最初の区間です。`/docs/en/ui`のロケールは`en`です。',
              en: 'When the app is served under a path such as `/docs/`, the locale is still the first segment below the `base`. `/docs/en/ui` is in `en`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`localize`と`delocalize`が扱うのは、`base`を除いたpathnameです。移動する前に、`base`を付け直します。',
              en: '`localize` and `delocalize` take and return pathnames without the `base`. Put the `base` back before navigating.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/router`の`usePathname()`は`base`を除いたpathnameを返し、`withBase`が`base`を付け直します。詳しくは`@k8ordo/router`の',
              en: '`usePathname()` from `@k8ordo/router` returns the pathname without the `base`, and its `withBase` adds the `base` back. See `@k8ordo/router`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/router/base" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
