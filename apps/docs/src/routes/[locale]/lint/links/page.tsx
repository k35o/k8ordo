import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const ATTRIBUTES = `<a href={href('/products')}>Products</a>
<Anchor href={href('/about')}>About</Anchor>

<form action={href('/search')}>
  <button formAction={href('/search/advanced')}>Search</button>
</form>`;

const NAVIGATE = `navigation.navigate(href('/login'));`;

const REDIRECT = `import { href } from '@k8ordo/framework';
import { redirect } from '@k8ordo/framework/server';

redirect(href('/login'));`;

const TEST = `await page.evaluate(
  (to) => navigation.navigate(to).finished,
  href('/products/:id', { id: 42 }),
);`;

const LEFT = `<a href="https://github.com/k35o/k8ordo">GitHub</a>
<a href="#install">Install</a>
<a href="?page=2">Next</a>
<a href={\`\${href('/search')}?q=\${q}\`}>Search</a>
<a href={path}>Open</a>`;

export default function LintLinksPage() {
  return (
    <LearnPage
      introduction={text({
        ja: '文字列で書いたパスを、`href()`で作るURLに書き直します。',
        en: 'Rewrite a path written as a string into a URL `href()` builds.',
      })}
      path="/:locale/lint/links"
    >
      <LearnSection
        id="attributes"
        title={text({ ja: 'リンクとフォーム', en: 'Links and forms' })}
      >
        <CodeCard code={ATTRIBUTES} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'ルールは、`href`と`action`と`formAction`の属性を見ます。文字列でパスを書くと、エラーになります。',
              en: 'The rule reads the `href`, `action` and `formAction` attributes, and reports a path written there as a string.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<a>`だけでなく、`Anchor`のようなコンポーネントの属性も見ます。コンポーネントに渡したパスも、最後は`<a>`の`href`になるためです。',
              en: 'It reads a component’s attributes as well as `<a>`’s, such as `Anchor`’s: a path given to a component ends up in an `<a>` too.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="navigate"
        title={text({
          ja: 'コードからのページの切り替え',
          en: 'Page changes from code',
        })}
      >
        <CodeCard code={NAVIGATE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`navigation.navigate()`に渡すURLも、`href()`で作ります。`window.navigation`や`globalThis.navigation`と書いても、同じくエラーになります。',
              en: 'The URL given to `navigation.navigate()` is built with `href()` too. Writing `window.navigation` or `globalThis.navigation` is reported the same way.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="redirect"
        title={text({ ja: 'リダイレクト', en: 'Redirects' })}
      >
        <CodeCard code={REDIRECT} lang="ts" marks={[4]} />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework/server`の`redirect()`に渡すURLも同じです。別の名前でimportしても見つけます。',
              en: 'The same goes for the URL given to `@k8ordo/framework/server`’s `redirect()`, under whatever name it was imported.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`redirect.ts`のdefault exportは見ません。`satisfies RedirectTarget`が、対応表と照らし合わせるためです。',
              en: 'A `redirect.ts`’s default export is left alone: `satisfies RedirectTarget` checks it against the table.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="tests" title={text({ ja: 'テスト', en: 'Tests' })}>
        <CodeCard code={TEST} lang="ts" marks={[3]} />
        <p>
          <Rich>
            {text({
              ja: 'テストとストーリーも、ルールの対象です。テストで開くページのURLも、`href()`で作ります。',
              en: 'Tests and stories follow the rule too. A test builds the URL of the page it opens with `href()`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Playwrightの`page.evaluate`に渡す関数は、ブラウザで動きます。URLはテストの側で作り、引数で渡します。',
              en: 'A function given to Playwright’s `page.evaluate` runs in the browser, so the test builds the URL and passes it in.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="left"
        title={text({
          ja: 'エラーにならない書き方',
          en: 'What it leaves',
        })}
      >
        <CodeCard code={LEFT} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '`https:`のようなスキームの付いたURLと、`//`で始まるURLはエラーになりません。URLの`#`や`?`から始まる参照もエラーになりません。',
              en: 'A URL with a scheme such as `https:`, and one starting with `//`, are left alone, and so is a reference starting with `#` or `?`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値で始まるテンプレートリテラルと変数は見ません。ルールが読むのは、ソースに書いた文字列だけです。',
              en: 'A template literal starting with a value, and a variable, are not read: the rule reads only the strings the source spells out.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
