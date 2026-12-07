import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const HEADER = `import { text } from '@k8ordo/i18n';

export function Header() {
  return (
    <nav>
      <a href="/">{text({ ja: 'ホーム', en: 'Home' })}</a>
      <a href="/search">{text({ ja: '検索', en: 'Search' })}</a>
    </nav>
  );
}`;

const MISSING = `text({ ja: '保存' });`;

const CART_NOTICE = `import { text } from '@k8ordo/i18n';

export function CartNotice({ name }: { name: string }) {
  return (
    <p>
      {text({
        ja: \`\${name}をカートに入れました\`,
        en: \`Added \${name} to your cart\`,
      })}
    </p>
  );
}`;

const RETURNS = `{text({
  ja: <>返品は<a href="/help">ヘルプ</a>を見てください。</>,
  en: <>For returns, see <a href="/help">help</a>.</>,
})}`;

const GROUPED = `text({
  ja: { title: '注文', pay: '支払う' },
  en: { title: 'Order', pay: 'Pay' },
});`;

const CART_TEXT = `import { text } from '@k8ordo/i18n';

export const added = (name: string) =>
  text({
    ja: \`\${name}をカートに入れました\`,
    en: \`Added \${name} to your cart\`,
  });`;

const MENU = `import { text } from '@k8ordo/i18n';

export const menu = [
  { href: '/', label: text({ ja: 'ホーム', en: 'Home' }) },
  { href: '/', label: () => text({ ja: 'ホーム', en: 'Home' }) },
];`;

const NAV_LIST = `type NavItem = { href: string; label: string };

export function NavList({ items }: { items: readonly NavItem[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.href}>
          <a href={item.href}>{item.label}</a>
        </li>
      ))}
    </ul>
  );
}`;

const SHARE_SECTION = `import { text } from '@k8ordo/i18n';

import { CopyLink } from './copy-link';

export function ShareSection() {
  return (
    <CopyLink
      copied={text({ ja: 'コピーしました', en: 'Copied' })}
      label={text({ ja: 'リンクをコピー', en: 'Copy the link' })}
    />
  );
}`;

const COPY_LINK_PROPS = `'use client';

import { useState } from 'react';

type Props = { copied: string; label: string };

export function CopyLink({ copied, label }: Props) {
  const [done, setDone] = useState(false);

  return (
    <button
      onClick={() => {
        void navigator.clipboard.writeText(location.href).then(() => {
          setDone(true);
        });
      }}
      type="button"
    >
      {done ? copied : label}
    </button>
  );
}`;

const COPY_LINK_TEXT = `'use client';

import { text } from '@k8ordo/i18n';
import { useState } from 'react';

export function CopyLink() {
  const [done, setDone] = useState(false);

  return (
    <button
      onClick={() => {
        void navigator.clipboard.writeText(location.href).then(() => {
          setDone(true);
        });
      }}
      type="button"
    >
      {done
        ? text({ ja: 'コピーしました', en: 'Copied' })
        : text({ ja: 'リンクをコピー', en: 'Copy the link' })}
    </button>
  );
}`;

export default function I18nMessagesPage() {
  const linkAfter = text({ ja: 'にあります。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: '`text`で文言を書き、値を差し込み、Server ComponentからClient Componentへ渡せるようになります。',
        en: 'Write text with `text`, give it values, and hand it from a Server Component to a Client Component.',
      })}
      path="/:locale/i18n/messages"
    >
      <DocSection
        id="text"
        title={text({ ja: 'ロケールごとの文', en: 'Text per locale' })}
      >
        <CodeBlock
          code={HEADER}
          lang="tsx"
          marks={{ 6: 'highlight', 7: 'highlight' }}
          title="src/components/header.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ロケールをキーに、そのロケールの文を書きます。`text`は、呼んだ時点のロケールの文を返します。文言1つにつき1回呼びます。',
              en: 'Key the text by locale. `text` returns the text of the locale current where it is called. Call it once per piece of text.',
            })}
          </Rich>
        </p>
        <CodeBlock
          callouts={{
            1: text({
              ja: 'enが無いので型エラーになる',
              en: 'No en: a type error',
            }),
          }}
          code={MISSING}
          lang="ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ロケールの型が`Register`に登録されていれば、ロケールが1つでも欠けた文言は型エラーになります。一覧に無いロケールを書いた場合も同じです。',
              en: 'Once `Register` carries the locale type, text missing any of the locales is a type error. So is text with a locale outside them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どこもロケールを指定していないときは、既定のロケールの文を返します。そうなる場面の一覧は',
              en: 'When nothing names a locale, the default locale’s text is returned. When that happens is listed under ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/locales" />
          <Rich>{linkAfter}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="values"
        title={text({ ja: '値を差し込む文言', en: 'Text with values' })}
      >
        <CodeBlock
          code={CART_NOTICE}
          lang="tsx"
          marks={{ 7: 'highlight', 8: 'highlight' }}
          title="src/components/cart-notice.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '値は、コンポーネントの変数をテンプレートリテラルに書き込みます。値の型はその変数の型なので、文言のための型は書きません。',
              en: 'A value is the component’s own variable, written into a template literal. Its type is the variable’s, so the text needs no types of its own.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '複数形や日付、数値は、`Intl`で文字列にしてから書き込みます。書き方は',
              en: 'Plurals, dates and numbers are turned into strings with `Intl` first. See ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/formatting" />
          <Rich>{linkAfter}</Rich>
        </p>
        <DocSubsection
          id="elements"
          title={text({ ja: 'リンクを含む文言', en: 'Text with a link' })}
        >
          <CodeBlock code={RETURNS} lang="tsx" />
          <p>
            <Rich>
              {text({
                ja: 'リンクや強調を含む文言は、どのロケールもReactの要素1つで書きます。`text`はその要素を返します。語順はロケールごとに変えられます。',
                en: 'Text holding a link or emphasis is one React element in every locale, and `text` returns that element. Each locale keeps its own word order.',
              })}
            </Rich>
          </p>
        </DocSubsection>
        <Pitfall>
          <CodeBlock
            callouts={{
              2: text({
                ja: 'オブジェクトは書けないので型エラーになる',
                en: 'An object: a type error',
              }),
            }}
            code={GROUPED}
            lang="ts"
          />
          <p>
            <Rich>
              {text({
                ja: '1つのロケールに書けるのは、文字列か要素1つです。コンポーネントの文言をオブジェクトにまとめたり、関数を書いたりすると型エラーになります。',
                en: 'A locale takes a string or one element. Gathering a component’s text in an object, or writing a function, is a type error.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="where"
        title={text({ ja: '書く場所', en: 'Where to write it' })}
      >
        <CodeBlock code={CART_TEXT} lang="ts" title="src/lib/cart-text.ts" />
        <p>
          <Rich>
            {text({
              ja: '文言は、それを出すコンポーネントの中に書きます。キーの一覧や文言のファイルは要りません。',
              en: 'Text is written in the component that shows it. There is no list of keys and no file of text.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '2つ以上のコンポーネントが同じ文言を出すときだけ、`text`を呼ぶ関数をモジュールに置いて共有します。使う側は`added(name)`のように呼びます。',
              en: 'Only when two or more components show the same text, put a function that calls `text` in a module they share. A component calls it as `added(name)`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="render"
        title={text({ ja: '呼ぶ場所', en: 'Where to call it' })}
      >
        <CodeBlock
          code={MENU}
          lang="ts"
          marks={{ 4: 'remove', 5: 'add' }}
          title="src/lib/menu.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'モジュールのトップレベルで`text`を呼ぶと、その時点のロケールの文で固定されます。',
              en: 'Called at the top level of a module, `text` fixes the text in the locale of that moment.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーでは、モジュールはたいていロケールが設定される前に読み込まれるので、既定のロケールの文になります。ブラウザでは、モジュールを読み込んだときのURLのロケールで固定され、言語を切り替えても変わりません。',
              en: 'On the server, a module usually loads before any locale is set, so the text is in the default locale. In the browser, it stays in the locale of the URL the module loaded under, even after the language is switched.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`text`は関数の中で呼びます。データに持たせるときは`() => text({ … })`にして、描画するコンポーネントで呼びます。',
              en: 'Call `text` inside a function. To keep text in data, make it `() => text({ … })` and call it in the component that renders it.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'トップレベルの呼び出しは、実行時にはエラーになりません。ロケールが1つで`[locale]`の無いアプリも、同じように既定のロケールを読むためです。',
                en: 'A top-level call raises no error at run time: an app with one locale and no `[locale]` reads the default locale the same way.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="props"
        title={text({ ja: '文言を受け取るprops', en: 'Props that take text' })}
      >
        <CodeBlock
          code={NAV_LIST}
          lang="tsx"
          marks={{ 1: 'highlight' }}
          title="src/components/nav-list.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '文言を受け取るコンポーネントは、propsを`string`型にします。リンクを含む文言も受け取るなら`ReactNode`型にします。',
              en: 'A component that takes text types the prop as `string`, or as `ReactNode` when the text may hold a link.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="boundary"
        title={text({ ja: '受け渡し', en: 'Passing to the client' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`text`が返すのは文字列か要素なので、Server ComponentからClient Componentへpropsとして渡せます。',
              en: '`text` returns a string or an element, so a Server Component passes it to a Client Component as a prop.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="pass-string"
          title={text({ ja: '文字列のprops', en: 'A string prop' })}
        >
          <CodeBlock
            code={SHARE_SECTION}
            lang="tsx"
            marks={{ 8: 'highlight', 9: 'highlight' }}
            title="src/components/share-section.tsx"
          />
          <CodeBlock
            code={COPY_LINK_PROPS}
            lang="tsx"
            title="src/components/copy-link.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'Server Componentの`ShareSection`が、今のロケールの文を渡します。Server Componentに書いた文言は、ブラウザのバンドルに入りません。',
                en: '`ShareSection`, a Server Component, passes the text in the current locale. Text written in a Server Component stays out of the browser bundle.',
              })}
            </Rich>
          </p>
          <Note>
            <p>
              <Rich>
                {text({
                  ja: 'ビルドしたブラウザ向けのJavaScriptを検索すると、Server Componentだけが描画する文が無いことを確かめられます。',
                  en: 'After a build, search the JavaScript sent to the browser to confirm that text only a Server Component renders is not there.',
                })}
              </Rich>
            </p>
          </Note>
        </DocSubsection>
        <DocSubsection
          id="import"
          title={text({
            ja: 'Client Componentの文言',
            en: 'Text in a Client Component',
          })}
        >
          <CodeBlock
            code={COPY_LINK_TEXT}
            lang="tsx"
            marks={{ 19: 'highlight', 20: 'highlight' }}
            title="src/components/copy-link.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'Client Componentの中にも`text`を書けます。その文言は、すべてのロケールの文を持ったままブラウザのバンドルに入ります。',
                en: 'A Client Component can write `text` itself. That text then ships to the browser with every locale’s version.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '入力に応じて変わる文や、ボタンを押したあとに出す文のように、ブラウザで決まる文に向いています。',
                en: 'This suits text the browser decides: text that follows input, or text shown after a click.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'どの文言がブラウザのバンドルに入るかは',
                en: 'Which text reaches the browser bundle is covered in ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/how-it-works" />
            <Rich>{linkAfter}</Rich>
          </p>
        </DocSubsection>
      </DocSection>
    </DocPage>
  );
}
