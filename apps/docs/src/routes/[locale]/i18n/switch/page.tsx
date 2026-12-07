import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { LocalizeDemo } from '../../../../demos/i18n/switch/localize-demo';

const DESTINATION = `locales.delocalize('/ja/products/42');
// { locale: 'ja', pathname: '/products/42' }

locales.localize('/ja/products/42', 'en');
// '/en/products/42'`;

const SWITCHER = `import { locales } from '../i18n';
import type { Locale } from '../i18n';

const NAMES: Record<Locale, string> = {
  ja: '日本語',
  en: 'English',
};

type Props = { pathname: string };

export function LanguageSwitcher({ pathname }: Props) {
  const current = locales.getLocale();

  return (
    <ul>
      {locales.all.map((locale) => (
        <li key={locale}>
          <a
            aria-current={locale === current ? 'true' : undefined}
            href={locales.localize(pathname, locale)}
            hrefLang={locale}
            lang={locale}
          >
            {NAMES[locale]}
          </a>
        </li>
      ))}
    </ul>
  );
}`;

const REMEMBER = `import type { Locale } from '../i18n';

const MAX_AGE = 400 * 24 * 60 * 60 * 1000;

export const rememberLocale = (locale: Locale) =>
  cookieStore.set({
    name: 'locale',
    value: locale,
    sameSite: 'lax',
    expires: Date.now() + MAX_AGE,
  });`;

const REMEMBER_CALL = `<a
  aria-current={locale === current ? 'true' : undefined}
  href={locales.localize(pathname, locale)}
  hrefLang={locale}
  lang={locale}
  onClick={() => {
    void rememberLocale(locale);
  }}
>`;

export default function I18nSwitchPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '今のページを別の言語で開き直すリンクを作ります。選んだ言語をCookieに書いて、次に`/`を開いたときに使えるようにします。',
        en: 'Build the links that reopen the current page in another language, and write the choice to a cookie so the next visit to `/` can use it.',
      })}
      path="/:locale/i18n/switch"
    >
      <DocSection
        id="url"
        title={text({ ja: '切り替え先のURL', en: 'Destination URL' })}
      >
        <CodeBlock code={DESTINATION} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`delocalize`は、pathnameの先頭にあるロケールの区間を外します。`localize`は、先頭のロケールの区間を指定したロケールに置き換えます。先頭がロケールでなければ、区間を付けます。',
              en: '`delocalize` takes the locale segment off the front of a pathname. `localize` replaces that segment with the locale it is given, or puts one on when there is none.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '先頭の区間がロケールでないとき、`delocalize`は`locale: null`を返します。`/english`の`english`もロケールとはみなしません。既定のロケールには置き換えません。どのロケールにするかは呼ぶ側で決めます。',
              en: 'When the first segment is not a locale, `delocalize` returns `locale: null`; `english` in `/english` is not one either. It never falls back to the default locale. The caller decides which locale to use.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`/en`と`/en/`から区間を外した残りは`/`です。反対に、`localize('/', 'en')`は`/en`を返します。",
              en: "What is left of `/en` and of `/en/` is `/`. The other way round, `localize('/', 'en')` returns `/en`.",
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`localize`は、集合に無い先頭の区間をそのまま残します。`localize(\'/fr/ui\', \'en\')`は`/en/fr/ui`です。`/`で始まらない値は`TypeError`になります（`localize: "products" is not a pathname — it does not start with "/"`）。',
                en: '`localize` keeps a first segment that is not one of the set’s locales: `localize(\'/fr/ui\', \'en\')` is `/en/fr/ui`. A value that does not start with `/` is a `TypeError` (`localize: "products" is not a pathname — it does not start with "/"`).',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <Playground
        description={text({
          ja: 'pathnameを入れると、`delocalize`の結果と、各ロケールへ`localize`した結果を表示します。',
          en: 'Type a pathname to see what `delocalize` returns and what `localize` makes of it for each locale.',
        })}
        id="demo"
        steps={[
          text({
            ja: '最初に入っている`/ja/products/42`では、`locale`が`ja`、`pathname`が`/products/42`になります。`en`への切り替え先は`/en/products/42`です。',
            en: 'For the `/ja/products/42` already there, `locale` is `ja` and `pathname` is `/products/42`. The destination for `en` is `/en/products/42`.',
          }),
          text({
            ja: '`/english`に書き換えると、先頭の区間がロケールではないので、`locale`が`null`になります。',
            en: 'Change it to `/english`. The first segment is not a locale, so `locale` becomes `null`.',
          }),
          text({
            ja: '`/en/`に書き換えると、`pathname`は`/`になります。',
            en: 'Change it to `/en/`. The `pathname` becomes `/`.',
          }),
          text({
            ja: '`products`のように`/`で始まらない値に書き換えると、`localize`が出す`TypeError`のエラー文を表示します。',
            en: 'Change it to `products`, which does not start with `/`. The demo shows the `TypeError` message from `localize`.',
          }),
        ]}
        title={text({ ja: '切り替え先のURLのデモ', en: 'Destination demo' })}
      >
        <LocalizeDemo />
      </Playground>

      <DocSection
        id="switcher"
        title={text({ ja: '切り替えのリンク', en: 'Switcher links' })}
      >
        <CodeBlock
          callouts={{
            20: text({
              ja: '今のpathnameの区間を各ロケールに置き換えた切り替え先',
              en: 'The current pathname with its segment swapped for each locale',
            }),
          }}
          code={SWITCHER}
          lang="tsx"
          marks={{ 4: 'highlight', 20: 'highlight' }}
          title="src/components/language-switcher.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '切り替え先は、今のページのpathnameから作ります。pathnameは`base`を除いた形で、アプリのルーターから受け取ります。`@k8ordo/router`の`usePathname()`が返す値は、そのまま渡せます。詳しくは`@k8ordo/router`の',
              en: 'The destinations are built from the current page’s pathname, taken from the app’s router without the `base`. What `usePathname()` from `@k8ordo/router` returns can be passed as it is. See `@k8ordo/router`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/router/location" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '素の`<a>`で書けます。移動後の描画では、文言は新しいURLのロケールで読まれます。',
              en: 'A plain `<a>` is enough. In the render after the move, `text` reads the new URL’s locale.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '言語名は、どのページでもその言語自身で書きます。今のロケールで変わる文ではないので、`text`ではなくロケールをキーにしたオブジェクトにします。`Record<Locale, string>`型にすると、ロケールを足して言語名を書き忘れたときに型エラーになります。',
              en: 'Each language name is written in that language on every page. It does not follow the current locale, so it is an object keyed by locale rather than a `text` call. Typed as `Record<Locale, string>`, it fails the type check when a locale is added and its name is left out.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`localize`と`delocalize`はpathnameだけを扱うので、クエリ（`?`より後ろ）は切り替え先に付きません。残したいときは自分で付け足します。',
                en: '`localize` and `delocalize` deal in pathnames only, so the query (everything after `?`) is not carried over. Append it yourself to keep it.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'Viteの`base`の下に置くアプリでは、`localize`の結果に`base`を付けます。詳しくは',
                en: 'In an app served under Vite’s `base`, put the `base` on the result of `localize`. See ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/routing" />
            <Rich>{see}</Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="remember"
        title={text({ ja: '選んだ言語のCookie', en: 'Locale cookie' })}
      >
        <CodeBlock
          code={REMEMBER}
          lang="ts"
          title="src/lib/remember-locale.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'サーバーでこのCookieの値を`negotiateRequest`の`chosen`に渡すと、`Accept-Language`より先に使われます。',
              en: 'On the server, pass this cookie’s value to `negotiateRequest` as `chosen`, and it comes before `Accept-Language`.',
            })}
          </Rich>
        </p>
        <CodeBlock
          callouts={{
            6: text({
              ja: 'クリックで書くので、切り替えはClient Componentにする',
              en: 'Written on click, so the switcher becomes a Client Component',
            }),
          }}
          code={REMEMBER_CALL}
          lang="tsx"
          marks={{ 6: 'add', 7: 'add', 8: 'add' }}
          title="src/components/language-switcher.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "Cookie Store APIの既定のままだと、Cookieはブラウザを閉じると消え、`SameSite=Strict`で書かれます。`Strict`のCookieは、ほかのサイトのリンクから来た最初のリクエストには付きません。そのため`sameSite: 'lax'`と、400日後の`expires`を付けます。ブラウザがCookieを保つのは、長くても400日です。",
              en: "With the Cookie Store API’s defaults, the cookie is gone when the browser closes, and it is written `SameSite=Strict`, which keeps it off the first request from a link on another site. So the call sets `sameSite: 'lax'` and an `expires` 400 days ahead, the longest a browser keeps a cookie.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "Cookieの名前と値の形はアプリが決めます。`@k8ordo/i18n`はCookieを読みません。読む側は同じ名前で値を読み、`{ chosen: cookies().get('locale') }`のように渡します。読む側の書き方は",
              en: "The app chooses the cookie’s name and the shape of its value; `@k8ordo/i18n` reads no cookie. The reading side reads the value by the same name and passes it on, as `{ chosen: cookies().get('locale') }`. The reading side is covered in ",
            })}
          </Rich>
          <PageLink path="/:locale/i18n/negotiate" />
          <Rich>{see}</Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'サーバーの無いサイトでは、`/`のページがブラウザでCookieを読みます。その書き方も、',
                en: 'A site without a server reads the cookie in the browser, on the `/` page. That is also shown in ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/negotiate" />
            <Rich>{see}</Rich>
          </p>
        </Note>
      </DocSection>
    </DocPage>
  );
}
