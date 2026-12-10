import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const SERVER = `const locale = locales.negotiateRequest(request);`;

const BROWSER = `'use client';

import { href } from '@k8ordo/framework';
import { useEffect } from 'react';

import { locales } from '../i18n';

export default function Page() {
  useEffect(() => {
    const locale = locales.negotiate(navigator.languages);
    navigation.navigate(href('/:locale', { locale }), {
      history: 'replace',
    });
  }, []);
  return null;
}`;

const CHOSEN = `const locale = locales.negotiateRequest(request, { chosen: saved });`;

const CHOSEN_BROWSER = `const locale = locales.negotiate([saved, ...navigator.languages]);`;

export default function I18nNegotiationPage() {
  const onTheServer = text({ ja: 'サーバーでの判定', en: 'On the server' });
  const inTheBrowser = text({ ja: 'ブラウザでの判定', en: 'In the browser' });
  const rememberingTheChoice = text({
    ja: '選んだ言語の保存',
    en: 'Remembering the choice',
  });
  return (
    <LearnPage
      introduction={text({
        ja: 'ロケールの無いURLへのアクセスを、合う言語のページへリダイレクトします。',
        en: 'Send a visitor who arrives at a URL without a locale to a page in a language that fits.',
      })}
      path="/:locale/i18n/negotiation"
    >
      <LearnSection id="server" title={onTheServer}>
        <CodeCard code={SERVER} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`negotiateRequest`は、リクエストの`Accept-Language`から、定義にあるロケールを選びます。合うものが無いときは、デフォルトのロケールです。',
              en: '`negotiateRequest` picks one of the set’s locales from the request’s `Accept-Language`, and the default when nothing fits.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Accept-Language`は`q`の大きい順に、1つずつ確かめます。`en-US, ja`なら、`en-US`と同じ言語の`en`が、後ろの`ja`より先に合います。',
              en: '`Accept-Language` is tried tag by tag, highest `q` first. For `en-US, ja`, `en` matches `en-US`’s language before the later `ja` is tried.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '読むのは`request.headers`だけです。`Request`のほか、Next.jsの`NextRequest`も渡せます。Next.jsのアプリでの書き方は、',
              en: 'It reads only `request.headers`, so a `Request` and a Next.js `NextRequest` both work. For Next.js, see ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/nextjs" />
          <Rich>
            {text({
              ja: 'のページにあります。',
              en: '.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="browser" title={inTheBrowser}>
        <CodeCard
          code={BROWSER}
          lang="tsx"
          marks={[10, 11]}
          title="src/routes/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'staticモードにはサーバーが無いので、ロケールはブラウザで選びます。`/`のページで`negotiate`に`navigator.languages`を渡し、選んだロケールのページへ移ります。',
              en: 'In static mode, with no server, the `/` page chooses in the browser. It passes `navigator.languages` to `negotiate` and moves to the chosen locale’s page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`navigator.languages`が`['en-US', 'ja']`なら、`/en`へ移ります。",
              en: "With `navigator.languages` at `['en-US', 'ja']`, it moves to `/en`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="remember" title={rememberingTheChoice}>
        <CodeCard code={CHOSEN} lang="ts" />
        <CodeCard code={CHOSEN_BROWSER} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`は、ユーザーが選んだ言語を保存しません。Cookieなどに保存した値を`chosen`に渡すと、`Accept-Language`より先に確かめます。',
              en: 'Where the visitor’s choice is stored is up to the application. Pass the value it read, from a cookie for example, as `chosen`, and it is tried before `Accept-Language`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '定義から外したロケールが保存されていたときは、`Accept-Language`から選びます。',
              en: 'A saved locale the set no longer has falls through to `Accept-Language`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでは、保存した値を`navigator.languages`の前に置きます。`saved`が`null`や`undefined`のときは、飛ばして次を確かめます。',
              en: 'In the browser, put the saved value in front of `navigator.languages`. A `saved` that is `null` or `undefined` is skipped.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
