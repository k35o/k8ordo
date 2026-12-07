import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { NegotiationDemo } from '../../../../demos/i18n/negotiate/negotiation-demo';

const NEGOTIATE = `locales.all; // ['ja', 'en', 'en-GB']

locales.negotiate(navigator.languages);

locales.negotiate(['en-GB']); // 'en-GB'
locales.negotiate(['en-US', 'ja']); // 'en'
locales.negotiate(['ja-JP', 'en']); // 'ja'
locales.negotiate(['***', 'en']); // 'en'
locales.negotiate(['fr', 'de']); // 'ja'`;

const HEADER = `const request = new Request('https://example.com/', {
  headers: { 'accept-language': 'en-US;q=0.8, ja, en;q=0.9' },
});

// 読む順は ja、en、en-US
locales.negotiateRequest(request); // 'ja'`;

const REQUEST = `locales.negotiateRequest(request, {
  chosen: cookies().get('locale'),
});`;

const REDIRECT = `import { locales } from '../i18n';

export function redirectToLocale(
  request: Request,
  chosen: string | undefined,
): Response {
  const locale = locales.negotiateRequest(request, { chosen });
  return new Response(null, {
    status: 307,
    headers: { location: locales.localize('/', locale) },
  });
}`;

const ROOT_REDIRECT = `'use client';

import { useEffect } from 'react';

import { locales } from '../i18n';

export function RootRedirect() {
  useEffect(() => {
    const locale = locales.negotiate(navigator.languages);
    location.replace(locales.localize('/', locale));
  }, []);

  return null;
}`;

const ROOT_REDIRECT_COOKIE = `useEffect(() => {
  void cookieStore.get('locale').then((saved) => {
    const locale = locales.negotiate([
      saved?.value,
      ...navigator.languages,
    ]);
    location.replace(locales.localize('/', locale));
  });
}, []);`;

export default function I18nNegotiatePage() {
  return (
    <DocPage
      introduction={text({
        ja: '`/`はロケールを持たない唯一のURLです。訪問者の希望の言語からロケールを1つ選び、そのロケールのURLへ送れるようになります。',
        en: '`/` is the one URL without a locale. Here you pick one locale from the languages the visitor asks for and send them to that locale’s URL.',
      })}
      path="/:locale/i18n/negotiate"
    >
      <DocSection
        id="negotiate"
        title={text({
          ja: '希望する言語からの選択',
          en: 'Choosing from preferred languages',
        })}
      >
        <CodeBlock code={NEGOTIATE} lang="ts" marks={{ 3: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`locales.negotiate`は、訪問者が希望する言語のリストから、定義したロケールを1つ選びます。ブラウザなら、`navigator.languages`をそのまま渡せます。',
              en: '`locales.negotiate` picks one of your defined locales from the visitor’s list of preferred languages. In the browser, `navigator.languages` can be passed as it is.',
            })}
          </Rich>
        </p>
        <ol>
          {[
            text({
              ja: '希望のタグを先頭から1つずつ見ます。',
              en: 'Take the requested tags one at a time, from the first.',
            }),
            text({
              ja: 'そのタグと同じロケールを定義していれば、それを返します。大文字と小文字は区別しません。`en-gb`を渡すと、定義したとおりの`en-GB`が返ります。',
              en: 'If that exact tag is defined, return it. Case does not matter: passing `en-gb` returns `en-GB`, spelled as it was defined.',
            }),
            text({
              ja: '無ければ、同じ言語のロケールのうち先に定義したものを返します。',
              en: 'Otherwise, return the locale of the same language that was defined first.',
            }),
            text({
              ja: 'どちらも無ければ、次のタグへ進みます。BCP 47ではないタグはエラーにせず飛ばします。`null`と`undefined`も飛ばします。',
              en: 'If neither exists, move on to the next tag. A tag that is not BCP 47 is skipped without an error, and so are `null` and `undefined`.',
            }),
            text({
              ja: '最後まで一致しなければ、既定のロケールを返します。',
              en: 'If nothing matched by the end, return the default locale.',
            }),
          ].map((step) => (
            <li key={step}>
              <Rich>{step}</Rich>
            </li>
          ))}
        </ol>
        <p>
          <Rich>
            {text({
              ja: "リスト全体から同じタグを先に探すことはしません。`['en-US', 'ja']`を送る訪問者がいちばん読みたいのは英語です。`en`を定義していれば、2番目の`ja`が定義と同じタグでも`en`を返します。",
              en: "The whole list is never searched for an exact tag first. A visitor who sends `['en-US', 'ja']` wants English most, so if `en` is defined, the answer is `en`, even though `ja` further down is defined exactly.",
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: '言語は`Intl.Locale`の`language`だけで比べ、文字体系（script）や地域は比べません。`zh-Hans`と`zh-Hant`を定義していて`zh-Hant-TW`を渡すと、先に定義した`zh-Hans`が選ばれます。',
                en: 'Languages are compared by `Intl.Locale`’s `language` alone, not by script or region. With `zh-Hans` and `zh-Hant` defined, passing `zh-Hant-TW` returns `zh-Hans`, the one defined first.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <Playground
        description={text({
          ja: 'このサイトの`locales`（`ja`と`en`、既定は`ja`）で、`Accept-Language`ヘッダーからロケールを選ぶデモです。',
          en: 'A demo that picks a locale from an `Accept-Language` header with this site’s own `locales` (`ja` and `en`, default `ja`).',
        })}
        id="demo"
        steps={[
          text({
            ja: '最初に入っているヘッダーでは、`fr-CH`と`fr`はどのロケールにも一致しません。`en-US`が言語で`en`に一致し、答えは`en`になります。',
            en: 'With the header already there, `fr-CH` and `fr` match no locale. `en-US` matches `en` by language, so the answer is `en`.',
          }),
          text({
            ja: '`en-US, ja`を押します。答えは`en`のままで、`ja`は見ません。',
            en: 'Press `en-US, ja`. The answer stays `en`, and `ja` is never looked at.',
          }),
          text({
            ja: '`en_US, ja;q=0.5`を押します。`en_US`はBCP 47ではないので飛ばされ、答えは`ja`になります。',
            en: 'Press `en_US, ja;q=0.5`. `en_US` is not BCP 47 and is skipped, so the answer is `ja`.',
          }),
          text({
            ja: '`*;q=0.5, en;q=0, de`を押します。`*`と重みが0の`en`はリストから除かれます。残った`de`も一致しないので、答えは既定の`ja`です。',
            en: 'Press `*;q=0.5, en;q=0, de`. `*` and `en`, weighted 0, are removed from the list. `de` matches nothing either, so the answer is the default, `ja`.',
          }),
          text({
            ja: '「このブラウザのnavigator.languages」を押すと、このブラウザの言語の設定で選び直します。',
            en: 'Press “This browser’s navigator.languages” to choose again from this browser’s language settings.',
          }),
        ]}
        title={text({ ja: '言語の選択のデモ', en: 'Language selection demo' })}
      >
        <NegotiationDemo />
      </Playground>

      <DocSection
        id="accept-language"
        title={text({
          ja: '`Accept-Language`の読み取り',
          en: 'Reading `Accept-Language`',
        })}
      >
        <CodeBlock code={HEADER} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは、リクエストの`Accept-Language`ヘッダーが訪問者の希望です。`negotiateRequest`は、ヘッダーのタグを次の規則で並べてから`negotiate`と同じ順に試します。',
              en: 'On a server, the request’s `Accept-Language` header is what the visitor asks for. `negotiateRequest` orders the header’s tags by these rules, then tries them as `negotiate` does.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`q`の重みが大きい順に並べます。`q`の無いタグの重みは1です。',
              en: 'Tags are ordered by their `q` weight, highest first. A tag without one weighs 1.',
            }),
            text({
              ja: '重みが同じタグは、ヘッダーに書かれた順を保ちます。',
              en: 'Tags of equal weight keep the header’s order.',
            }),
            text({
              ja: '重みが0以下のタグと`*`は除きます。どのタグも一致しなければ既定のロケールになるので、`*`は要りません。',
              en: 'Tags weighted 0 or less, and `*`, are removed. When nothing matches, the default locale is used anyway, so `*` adds nothing.',
            }),
            text({
              ja: '数値にならない`q`は無視し、重みを1のままにします。',
              en: 'A `q` that is not a number is ignored, and the tag keeps a weight of 1.',
            }),
            text({
              ja: 'ヘッダーが無いときと空白だけのときは、タグが1つも無いものとして扱います。',
              en: 'A missing header or a blank one counts as no tags at all.',
            }),
          ].map((rule) => (
            <li key={rule}>
              <Rich>{rule}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: 'タグそのものは確かめません。BCP 47ではないタグは、`negotiate`が飛ばします。',
              en: 'The tags themselves are not checked. `negotiate` skips the ones that are not BCP 47.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="request"
        title={text({
          ja: 'リクエストからの選択',
          en: 'Choosing from a request',
        })}
      >
        <CodeBlock code={REQUEST} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`negotiateRequest`は、リクエストのヘッダーからロケールを選びます。`chosen`に訪問者が前に選んだ言語を渡すと、それを先に使い、次に`Accept-Language`を読みます。',
              en: '`negotiateRequest` picks a locale from a request’s headers. Hand it the language the visitor chose before as `chosen`, and that comes first, then `Accept-Language`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '前の選択もヘッダーのリストも、同じ`negotiate`の規則で選びます。定義から消したロケールが選択に残っていても、続くヘッダーで選び直します。`chosen`が`null`か`undefined`なら、ヘッダーだけを読みます。',
              en: 'The earlier choice and the header’s list go through the same `negotiate` rules. A choice still holding a locale that is no longer defined falls through to the header. With `chosen` `null` or `undefined`, only the header is read.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "前の選択をどこに保存するかは、アプリが決めます。`@k8ordo/framework`なら、`cookies().get('locale')`でCookieを読みます。ログインした訪問者なら、プロフィールの言語を渡してもかまいません。このパッケージはCookieを読みません。",
              en: "Where the earlier choice is kept is up to the app. Under `@k8ordo/framework`, read the cookie with `cookies().get('locale')`. For a signed-in visitor, the profile’s language works as well. The package itself reads no cookie.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieを書く側は、',
              en: 'Writing the cookie is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/switch" />
          <Rich>
            {text({
              ja: 'の「選んだ言語のCookie」を見てください。',
              en: ', under “Locale cookie”.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="server"
        title={text({ ja: 'サーバーでの`/`', en: '`/` on a server' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: '前の選択、次にAccept-Languageの順で選ぶ',
              en: 'The earlier choice first, then Accept-Language',
            }),
            9: text({
              ja: '訪問者ごとに答えが変わるので307',
              en: '307, since the answer depends on who asks',
            }),
          }}
          code={REDIRECT}
          lang="ts"
          marks={{ 7: 'highlight', 9: 'highlight', 10: 'highlight' }}
          title="src/lib/redirect-to-locale.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'サーバーが`/`へのリクエストに応答できるなら、ページを描画せずにリダイレクトします。`negotiateRequest`でロケールを選び、そのロケールのURLへの`307`を返します。前の選択は、呼び出す側がCookieなどから読んで渡します。',
              en: 'When a server answers requests for `/`, it can redirect without rendering a page. Pick a locale with `negotiateRequest` and return a `307` to that locale’s URL. The caller reads the earlier choice, from a cookie or elsewhere, and passes it in.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`localize`の結果にはViteの`base`が付きません。`base`の下に置くアプリでは、移動先にする前に付けます。',
              en: '`localize` leaves out Vite’s `base`. In an app served under one, add it before using the pathname as the destination.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`のserverモードでは、`/`だけに答える`guard.ts`で`Response`の代わりに`redirect()`を使います。staticモードでは、次の節の処理を`/`のページに書きます。詳しくは`@k8ordo/framework`の',
              en: 'Under `@k8ordo/framework`’s server mode, a `guard.ts` that answers `/` alone does this with `redirect()` instead of a `Response`. Under static mode, the next section’s code goes in the `/` page. See `@k8ordo/framework`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="static"
        title={text({ ja: 'ブラウザでの`/`', en: '`/` in the browser' })}
      >
        <CodeBlock
          code={ROOT_REDIRECT}
          lang="tsx"
          marks={{ 9: 'highlight', 10: 'highlight' }}
          title="src/components/root-redirect.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'サーバーの無いサイトでは、`/`のページがブラウザでロケールを選びます。ページは何も描画せず、`negotiate`で選んだロケールのURLへ移動します。',
              en: 'A site without a server picks the locale in the browser, on the `/` page. The page renders nothing and moves to the URL of the locale `negotiate` picks.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '移動は`useEffect`の中で行います。サーバーやビルドでの描画には、`location`も訪問者の`navigator.languages`もありません。',
              en: 'The move happens in a `useEffect`. A render on a server or at build time has neither `location` nor the visitor’s `navigator.languages`.',
            }),
            text({
              ja: '`location.replace`は履歴エントリを置き換えるので、戻るボタンで`/`に戻ってまた移動することがありません。',
              en: '`location.replace` replaces the history entry, so the back button never returns to `/` only to be sent on again.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'JavaScriptが動かない訪問者は、`/`から先へ進めません。',
                en: 'A visitor without JavaScript stays on `/`.',
              })}
            </Rich>
          </p>
        </Note>
        <DocSubsection
          id="static-cookie"
          title={text({ ja: 'Cookieの読み取り', en: 'Reading the cookie' })}
        >
          <CodeBlock
            code={ROOT_REDIRECT_COOKIE}
            lang="tsx"
            marks={{ 2: 'highlight', 4: 'highlight' }}
            title="src/components/root-redirect.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: '選んだ言語をCookieに覚えているなら、その値を`navigator.languages`の前に並べて`negotiate`に渡します。サーバーの`negotiateRequest`が読むのと同じ順番です。Cookieが無いときの`undefined`は、`negotiate`が飛ばします。',
                en: 'If the chosen language is kept in a cookie, put its value in front of `navigator.languages` and hand both to `negotiate`. That is the order `negotiateRequest` reads them in on a server. Without the cookie the value is `undefined`, which `negotiate` skips.',
              })}
            </Rich>
          </p>
        </DocSubsection>
      </DocSection>
    </DocPage>
  );
}
