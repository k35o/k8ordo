import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const LOCALES = `import { defineLocales } from '@k8ordo/i18n';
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

const WELCOME = `import { text } from '@k8ordo/i18n';

import { Greeting } from './greeting';

export function Welcome() {
  return (
    <main>
      <h1>{text({ ja: 'ようこそ', en: 'Welcome' })}</h1>
      <Greeting />
    </main>
  );
}`;

const GREETING = `'use client';

import { text } from '@k8ordo/i18n';
import { useState } from 'react';

export function Greeting() {
  const [name, setName] = useState('k8o');

  return (
    <div>
      <label>
        {text({ ja: '名前', en: 'Name' })}
        <input
          onChange={(event) => {
            setName(event.currentTarget.value);
          }}
          value={name}
        />
      </label>
      <p>
        {text({
          ja: \`こんにちは、\${name}さん\`,
          en: \`Hello, \${name}\`,
        })}
      </p>
    </div>
  );
}`;

export default function I18nGetStartedPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '日本語と英語の文言を持つアプリを作ります。ロケールを定義し、文言をServer ComponentとClient Componentに表示します。',
        en: 'Build an app with Japanese and English text: define the locales, then show text from a Server Component and a Client Component.',
      })}
      path="/:locale/i18n/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/i18n" />
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは、`process.getBuiltinModule`で`AsyncLocalStorage`を取り出せるランタイムが必要です。Node 24はこの条件を満たします。',
              en: 'On the server, the runtime must provide `AsyncLocalStorage` through `process.getBuiltinModule`. Node 24 does.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="locales"
        title={text({ ja: 'ロケールの定義', en: 'Defining the locales' })}
      >
        <CodeBlock
          callouts={{
            6: text({
              ja: '先頭に書いたロケールが既定のロケール',
              en: 'The first locale is the default',
            }),
          }}
          code={LOCALES}
          lang="ts"
          marks={{ 6: 'highlight', 7: 'highlight', 13: 'highlight' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'アプリが扱うロケールを`defineLocales`で書きます。ロケールごとに、日付を表示するタイムゾーン（`timeZone`）と文字の向き（`dir`）を添えます。',
              en: 'List the locales the app supports with `defineLocales`. Each one declares the time zone its dates are shown in (`timeZone`) and the direction its text runs in (`dir`).',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`Register`は、ロケールの型をパッケージに伝える宣言です。これを書くと、`text`がすべてのロケールの文を求めるようになります。`@k8ordo/framework`のアプリでは、`src/i18n.ts`がexportする`locales`から`Register`が生成されるので、この宣言は書きません。詳しくは`@k8ordo/framework`の',
              en: 'The `Register` block tells the package the type of your locales. With it, `text` requires text for every locale. An `@k8ordo/framework` app does not write it: the framework generates `Register` from the `locales` that `src/i18n.ts` exports. See `@k8ordo/framework`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '既定のロケールの選び方やタイムゾーンの決め方は',
              en: 'How to choose the default locale and each time zone is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/locales" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="server"
        title={text({
          ja: 'Server Componentでの描画',
          en: 'Rendering in a Server Component',
        })}
      >
        <CodeBlock
          callouts={{
            8: text({
              ja: '呼ぶだけで、今のロケールの文が返る',
              en: 'Calling it returns the text in the current locale',
            }),
          }}
          code={WELCOME}
          lang="tsx"
          marks={{ 8: 'highlight' }}
          title="src/components/welcome.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '文言は、それを表示するコンポーネントの中に`text`で書きます。ロケールをキーにして、すべてのロケールの文を並べます。',
              en: 'Write text with `text` in the component that shows it. Key it by locale, with the text for every locale.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは、今の非同期コンテキストに設定されたロケールの文を返します。何も設定されていなければ、既定のロケールの文（`ようこそ`）を返します。',
              en: 'On the server it returns the text in the locale set for the current async context. With none set, it returns the default locale’s text, `ようこそ`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ロケールを設定するのは`locales.run`と`locales.params`です。使い方は',
              en: '`locales.run` and `locales.params` set it. How to use them is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/routing" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`では、フレームワークが`[locale]`のディレクトリを`locales.params`で読むので、`/en/…`のページが英語で描画されます。詳しくは`@k8ordo/framework`の',
              en: 'Under `@k8ordo/framework`, the framework reads a `[locale]` directory with `locales.params`, so the pages under `/en/…` render in English. See `@k8ordo/framework`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="client"
        title={text({
          ja: 'Client Componentでの描画',
          en: 'Rendering in a Client Component',
        })}
      >
        <CodeBlock
          callouts={{
            22: text({
              ja: '値は変数をテンプレートリテラルに書き込む',
              en: 'A value goes into a template literal',
            }),
          }}
          code={GREETING}
          lang="tsx"
          marks={{ 12: 'highlight', 22: 'highlight', 23: 'highlight' }}
          title="src/components/greeting.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'Client Componentでも書き方は同じです。ブラウザではURLの先頭の区間を読むので、プロバイダでロケールを渡す必要も、フックで読み出す必要もありません。Next.jsだけは、レイアウトに`LocaleProvider`を1つ置きます。',
              en: 'A Client Component calls it the same way. In the browser `text` reads the first segment of the URL, so there is no provider to pass the locale down and no hook to read it with. Next.js alone takes one `LocaleProvider` in its layout.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値を差し込むときは、コンポーネントの変数をテンプレートリテラルに書き込みます。値の型はその変数の型なので、文言のための型は書きません。',
              en: 'To put a value in, write the component’s variable into a template literal. Its type is the variable’s, so the text needs no types of its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`text`が返すのは文字列か要素なので、Server ComponentからClient Componentへpropsとして渡すこともできます。詳しくは',
              en: '`text` returns a string or an element, so a Server Component can also pass it to a Client Component as a prop. See ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/messages" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
