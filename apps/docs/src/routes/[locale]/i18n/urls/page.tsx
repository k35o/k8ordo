import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const ROUTES = `src/
  i18n.ts
  routes/
    layout.tsx
    [locale]/
      page.tsx
      paths.ts`;

const PATHS = `import type { Paths } from '@k8ordo/framework';

import { locales } from '../../i18n';

const paths: Paths<'/:locale'> = () => locales.all;

export default paths;`;

const HTML = `import type { LayoutProps } from '@k8ordo/framework';

import { locales } from '../i18n';

export default function Root({ children }: LayoutProps<'/'>) {
  const locale = locales.getLocale();
  return (
    <html dir={locales.definitions[locale].dir} lang={locale}>
      <head>
        <meta charSet="utf-8" />
      </head>
      <body>{children}</body>
    </html>
  );
}`;

const SWITCH = `'use client';

import { usePathname, withBase } from '@k8ordo/framework';

import { locales } from '../i18n';

export function LanguageSwitcher() {
  const pathname = usePathname();
  return locales.all.map((locale) => (
    <a href={withBase(locales.localize(pathname, locale))} key={locale}>
      {locale}
    </a>
  ));
}`;

export default function I18nUrlsPage() {
  const localeRoute = text({
    ja: '[locale]のディレクトリ',
    en: 'The [locale] directory',
  });
  const attributes = text({ ja: '<html>の属性', en: 'The <html> attributes' });
  const switchingLanguage = text({
    ja: '言語の切り替え',
    en: 'Switching language',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'URLの最初の区切りにロケールを置き、言語を切り替えるリンクを作ります。',
        en: 'Put the locale in the URL’s first segment, and build links that switch language.',
      })}
      path="/:locale/i18n/urls"
    >
      <LearnSection id="route" title={localeRoute}>
        <CodeCard code={ROUTES} lang="text" />
        <CodeCard
          code={PATHS}
          lang="ts"
          marks={[5]}
          title="src/routes/[locale]/paths.ts"
        />
        <p>
          <LocaleAnchor path="/:locale/framework">
            <InlineCode>@k8ordo/framework</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、`src/routes/[locale]/`の下のページで、パスの`[locale]`を`locales.params`で読みます。ページのファイルに、読み方を書く必要はありません。',
              en: ' reads the `[locale]` segment of every page under `src/routes/[locale]/` with `locales.params`. No page file writes how to read it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`/ja`では`ja`が現在のロケールになり、定義に無い`/fr`は404になります。',
              en: 'On `/ja`, `ja` becomes the current locale, and `/fr`, which the set does not have, is a 404.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'staticモードでは、`paths.ts`が`locales.all`を返します。ビルドは、`/ja`と`/en`のページを書き出します。',
              en: 'In static mode, `paths.ts` returns `locales.all`, and the build writes the pages of `/ja` and `/en`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="html" title={attributes}>
        <CodeCard
          code={HTML}
          lang="tsx"
          marks={[6, 8]}
          title="src/routes/layout.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`<html>`は、一番外側のレイアウトでレンダーします。`lang`には`locales.getLocale()`を、`dir`には`definitions`がタグから決めた`dir`を入れます。`/en`では、`lang="en"`と`dir="ltr"`になります。',
              en: 'The root layout renders `<html>`. `lang` takes `locales.getLocale()`, and `dir` the `dir` that `definitions` reads from the tag. On `/en`, they are `lang="en"` and `dir="ltr"`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`getLocale`はフックではないので、Server Componentのレイアウトでも呼べます。`/fr`のように定義に無いロケールや、ロケールの無いパスでは、デフォルトのロケールを返します。404のページも、デフォルトのロケールでレンダーされます。',
              en: '`getLocale` is not a hook, so a Server Component layout can call it. A locale the set does not have, as in `/fr`, or a path with no locale, gives the default, so a 404 page renders in the default locale.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="switch" title={switchingLanguage}>
        <CodeCard
          code={SWITCH}
          lang="tsx"
          marks={[8, 10]}
          title="src/components/language-switcher.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "`localize`は、パスの最初の区切りを渡したロケールに置き換えます。`localize('/ja/ui', 'en')`は`/en/ui`を返します。",
              en: "`localize` replaces the first segment of a path with the locale it is given: `'en'` on `/ja/ui` gives `/en/ui`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでの言語の切り替えは、別のURLへのただのリンクです。切り替えのために変えるクライアントの状態はありません。',
              en: 'In the browser, switching language is a plain link to another URL. There is no client state to change.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`usePathname`はViteの`base`を除いたパスを返し、`localize`もベースの無いパスを受け取ります。リンクにするときに、`withBase`でベースを足します。',
              en: '`usePathname` returns the path without Vite’s `base`, and `localize` takes a path without it too. Add the base back with `withBase` for the link.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
