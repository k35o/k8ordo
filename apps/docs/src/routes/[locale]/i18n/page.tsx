import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';

import styles from '../../../styles/pages/i18n.module.css';

const HERO_LOCALES = `import { defineLocales } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});`;

const HERO_USE = `import { text } from '@k8ordo/i18n';

export function Header() {
  return (
    <header>
      <a href="/">{text({ ja: 'ホーム', en: 'Home' })}</a>
    </header>
  );
}`;

const CLAIM_SERVER_TITLE = `import { text } from '@k8ordo/i18n';

export function PageTitle() {
  return <h1>{text({ ja: 'ようこそ', en: 'Welcome' })}</h1>;
}`;

const CLAIM_SERVER_LINK = `'use client';

import { text } from '@k8ordo/i18n';

export function HomeLink() {
  return <a href="/">{text({ ja: 'ホーム', en: 'Home' })}</a>;
}`;

const CLAIM_TYPES = `import { text } from '@k8ordo/i18n';

export function Greeting({ name }: { name: string }) {
  return (
    <section>
      <p>
        {text({
          ja: \`こんにちは、\${name}さん\`,
          en: \`Hello, \${name}\`,
        })}
      </p>
      <button type="button">{text({ ja: '閉じる' })}</button>
    </section>
  );
}`;

const CLAIM_BUNDLE = `'use client';

import { text } from '@k8ordo/i18n';

export function CopyButton({ value }: { value: string }) {
  return (
    <button
      onClick={() => {
        void navigator.clipboard.writeText(value);
      }}
      type="button"
    >
      {text({ ja: 'コピー', en: 'Copy' })}
    </button>
  );
}`;

export default function I18nPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock code={HERO_LOCALES} lang="ts" title="src/i18n.ts" />
            <CodeBlock
              code={HERO_USE}
              lang="tsx"
              title="src/components/header.tsx"
            />
          </>
        }
        directory="i18n"
        install="@k8ordo/i18n @k8ordo/field"
        name="@k8ordo/i18n"
        tagline={text({
          ja: 'Server ComponentでもClient Componentでも使えるReactの多言語対応',
          en: 'Internationalization for React that works in both Server and Client Components',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`text`は、呼ばれた場所でロケールを読みます。ブラウザではURLの先頭にあるロケール（`/en/…`の`en`）を、サーバーでは`locales.run`か、`@k8ordo/framework`の`[locale]`のルートが受け付けたロケールを読みます。',
            en: '`text` reads the locale where it is called. In the browser that is the locale at the start of the URL, such as `en` in `/en/…`; on the server it is the one `locales.run` set, or the one a `[locale]` route accepted under `@k8ordo/framework`.',
          }),
          text({
            ja: '言語を切り替えるときは、別のロケールのURL（`/ja/…`から`/en/…`）へ移動するだけです。',
            en: 'To switch language, navigate to the same page under another locale, such as from `/ja/…` to `/en/…`.',
          }),
        ]}
        title={text({
          ja: 'プロバイダもフックも無い呼び出し',
          en: 'Calls without a provider or a hook',
        })}
      >
        <div className={styles.codes}>
          <CodeBlock
            code={CLAIM_SERVER_TITLE}
            lang="tsx"
            title="src/components/page-title.tsx"
          />
          <CodeBlock
            code={CLAIM_SERVER_LINK}
            lang="tsx"
            title="src/components/home-link.tsx"
          />
        </div>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: 'ロケールの型が`Register`に登録されていれば、`text`はすべてのロケールの文を求めます。1つでも欠けていれば、その呼び出しが型エラーになります。',
            en: 'Once `Register` carries the locale type, `text` requires text in every locale. Leave one out, and the call is a type error.',
          }),
          text({
            ja: '値は、コンポーネントの変数をテンプレートリテラルに書き込みます。ただの変数なので、TypeScriptがそのまま型を検査します。',
            en: 'A value is the component’s own variable, written into a template literal. It is a plain variable, so TypeScript checks it as it checks any other.',
          }),
        ]}
        title={text({
          ja: '訳し忘れの型エラー',
          en: 'Type errors for missing translations',
        })}
      >
        <CodeBlock
          callouts={{
            12: text({
              ja: '`en`が無いので型エラーになる',
              en: 'No `en`: a type error',
            }),
          }}
          code={CLAIM_TYPES}
          lang="tsx"
          marks={{ 8: 'highlight', 9: 'highlight' }}
          title="src/components/greeting.tsx"
        />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: 'Server Componentに書いた文言は、サーバーで描画されます。ブラウザに送るコードには入りません。',
            en: 'Text written in a Server Component is rendered on the server. It never enters the code sent to the browser.',
          }),
          text({
            ja: 'ブラウザに送られるのは、Client Componentに書いた文言だけです。その文言は、すべてのロケールの文を持ったまま送られます。アプリ全体の辞書は無いので、辞書を名前空間に分けて読み込む設定もいりません。',
            en: 'Only the text written in Client Components reaches the browser, each piece with its text for every locale. There is no dictionary of the whole app, so there is no namespace list to split one by.',
          }),
        ]}
        title={text({
          ja: '辞書を送らないバンドル',
          en: 'Bundles without a dictionary',
        })}
      >
        <CodeBlock
          callouts={{
            13: text({
              ja: '`ja`と`en`の両方がブラウザに送られる',
              en: 'Both `ja` and `en` are sent to the browser',
            }),
          }}
          code={CLAIM_BUNDLE}
          lang="tsx"
          title="src/components/copy-button.tsx"
        />
      </LandingClaim>
    </div>
  );
}
