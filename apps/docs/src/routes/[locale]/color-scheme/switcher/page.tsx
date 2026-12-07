import { text } from '@k8ordo/i18n';

import { Note, Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import {
  DocPage,
  DocSection,
  DocSubsection,
} from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { SwitcherDemo } from '../../../../demos/color-scheme/switcher/switcher-demo';

const HOOK = `const [{ scheme, preference }, update] = useColorScheme();`;

const TOGGLE = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();
  const next = scheme === 'dark' ? 'light' : 'dark';

  return (
    <button
      onClick={() => {
        update({ preference: next });
      }}
      type="button"
    >
      Switch to {next}
    </button>
  );
}`;

const CHOICE = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';

export function SchemeSelect() {
  const [{ scheme, preference }, update] = useColorScheme();

  return (
    <select
      onChange={(event) => {
        const next = event.currentTarget.value;
        update({
          preference:
            next === 'light' || next === 'dark' ? next : undefined,
        });
      }}
      value={preference ?? 'system'}
    >
      <option value="system">System ({scheme})</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}`;

const DEFAULT = `export const colorScheme = defineColorScheme({
  defaultPreference: 'dark',
});`;

const BOTH = `export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();

  return (
    <button
      onClick={() => {
        update({ preference: scheme === 'dark' ? 'light' : 'dark' });
      }}
      type="button"
    >
      <span className="dark:hidden">Switch to dark</span>
      <span className="hidden dark:inline">Switch to light</span>
    </button>
  );
}`;

const BROWSER = `'use client';

import { useColorScheme } from '@k8ordo/color-scheme';
import { Suspense, use } from 'react';
import { browser } from 'react-dom';

import { MoonIcon, SunIcon } from './icons';

function SchemeIcon() {
  use(browser('the stored preference is in localStorage'));
  const [{ scheme }] = useColorScheme();
  return scheme === 'dark' ? <MoonIcon /> : <SunIcon />;
}

export function SchemeToggle() {
  const [{ scheme }, update] = useColorScheme();

  return (
    <button
      aria-label="Toggle color scheme"
      onClick={() => {
        update({ preference: scheme === 'dark' ? 'light' : 'dark' });
      }}
      type="button"
    >
      <Suspense fallback={<span className="size-5" />}>
        <SchemeIcon />
      </Suspense>
    </button>
  );
}`;

export default function ColorSchemeSwitcherPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`useColorScheme()`で、ライトとダークのトグルと「システム」を含む3択を作ります。ハイドレーションの前に表示が食い違わない書き方も扱います。',
        en: 'Build a light/dark toggle and a three-way choice with “System” from `useColorScheme()`, and keep markup from showing the wrong scheme before hydration.',
      })}
      path="/:locale/color-scheme/switcher"
    >
      <DocSection
        id="hook"
        title={text({ ja: '配色と選択', en: 'Scheme and preference' })}
      >
        <CodeBlock code={HOOK} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: 'Client Componentでは、`useColorScheme()`から3つの値を受け取ります。',
              en: 'In a Client Component, `useColorScheme()` gives three values.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: "`scheme`：画面に出ている配色です。`'light'`か`'dark'`で、訪問者の選択があればその値、無ければ定義の既定値です。既定値が`'system'`ならOSの設定に従います。",
              en: "`scheme`: the scheme on screen, `'light'` or `'dark'`. It is the visitor’s choice if there is one, otherwise the definition’s default, which follows the OS setting when it is `'system'`.",
            }),
            text({
              ja: "`preference`：訪問者が選んだ値です。`'light'`か`'dark'`で、何も選んでいないときは`undefined`です。",
              en: "`preference`: what the visitor chose, `'light'` or `'dark'`. It is `undefined` while nothing is chosen.",
            }),
            text({
              ja: '`update`：選んだ値を保存する関数で、`@k8ordo/state`の`update`そのものです。`update({ preference: undefined })`で選択を消すと、定義の既定値に戻ります。',
              en: '`update`: stores a choice; it is `@k8ordo/state`’s own `update`. `update({ preference: undefined })` clears it, and the definition’s default applies again.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '`useColorScheme()`はプロバイダが決めた値を読むだけで、`<html>`のクラスにもlocalStorageにも触りません。`update`はプロバイダが購読するストアに書くので、保存するとプロバイダが配色を決め直します。ボタンがいくつあっても1つのプロバイダが決めるので、表示は食い違いません。',
              en: '`useColorScheme()` only reads what the provider decided. It never touches the class on `<html>` or localStorage. `update` writes to the store the provider subscribes to, so a stored choice makes the provider decide again. However many switches a page has, one provider decides for all of them, so they never disagree.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="toggle"
        title={text({ ja: '2択のトグル', en: 'Two-way toggle' })}
      >
        <CodeBlock
          callouts={{
            7: text({
              ja: '`scheme`の反対の値',
              en: 'The opposite of `scheme`',
            }),
          }}
          code={TOGGLE}
          lang="tsx"
          marks={{ 7: 'highlight' }}
          title="scheme-toggle.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ライトとダークを行き来するだけなら、`scheme`の反対の値を保存します。`preference`からは、次に切り替える先が分かりません。',
              en: 'To flip between light and dark, store the opposite of `scheme`. `preference` does not tell you which way to go.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '一度押すと選択が保存され、それ以降はOSの設定を変えても配色は変わりません。OSの設定に戻せるようにするなら、次の3択にします。',
              en: 'One press stores a choice, and from then on changing the OS setting no longer changes the scheme. To let visitors go back to following the OS, offer the three-way choice below.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'このサイトのヘッダーにある切り替えボタンも、このトグルです。',
              en: 'The switch in this site’s header is this toggle.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="choice"
        title={text({
          ja: '「システム」を含む3択',
          en: 'Three-way choice with “System”',
        })}
      >
        <CodeBlock
          code={CHOICE}
          lang="tsx"
          marks={{ 14: 'highlight', 17: 'highlight', 19: 'highlight' }}
          title="scheme-select.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "OSの設定に従う状態も選べるようにするなら、`preference`を選択肢の値にします。何も選んでいない`undefined`は`'system'`として表示し、「システム」が選ばれたら`undefined`を保存します。",
              en: "To let the visitor choose to follow the OS as well, use `preference` as the value of the choice. Show the `undefined` of nothing chosen as `'system'`, and store `undefined` when “System” is picked.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '一度も選んでいない訪問者も、選んだあとで「システム」に戻した訪問者も、`preference`は`undefined`です。',
              en: '`preference` is `undefined` both for a visitor who never chose and for one who chose and went back.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '「システム」の選択肢に`scheme`を添えると、OSの設定でいまどちらの配色になっているかが分かります。',
              en: 'Showing `scheme` beside the “System” option tells the visitor which scheme the OS setting gives right now.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="default" title={text({ ja: '既定値', en: 'Default' })}>
        <CodeBlock
          code={DEFAULT}
          lang="ts"
          marks={{ 2: 'highlight' }}
          title="src/color-scheme.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "何も選んでいない訪問者に出す配色は、`defineColorScheme`の`defaultPreference`で決めます。最初の描画の前は`ColorSchemeScript`が、ハイドレーションのあとはプロバイダが使います。どちらにも同じ定義を渡すので、2つの既定値は食い違いません。省略すると`'system'`で、OSの設定に従います。",
              en: "What a visitor who chose nothing gets is the `defaultPreference` of `defineColorScheme`. `ColorSchemeScript` applies it before the first paint and the provider after hydration; both are handed the same definition, so the two cannot disagree. Left out, it is `'system'`, which follows the OS setting.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '既定値は保存されません。あとで既定値を変えると、まだ選んでいない訪問者には新しい既定値の配色が出ます。選んだことのある訪問者は自分の選択のままです。インラインスクリプトにも同じ既定値が入るので、最初の描画から新しい既定値で描かれます。',
              en: 'The default is never stored. Change it later, and every visitor who has not chosen moves to the new default, while those who chose keep their choice. The inline script carries the same default, so the first paint starts from it too.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "既定値が`'system'`でないときは、「システム」という選択肢の名前が合いません。`preference`の`undefined`は「何も選んでいない」という意味なので、選択肢の文言は「既定」などにします。",
              en: "With a default other than `'system'`, a “System” option no longer says what it does: a `preference` of `undefined` means “nothing chosen”. Label it something like “Default” instead.",
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'CSPでインラインスクリプトをハッシュで許可しているなら、`colorSchemeScriptHash()`にも同じ定義を渡します。既定値はスクリプトの文字列に入るので、変えるとハッシュも変わります。詳しくは',
                en: 'If a CSP allows the inline script by hash, give `colorSchemeScriptHash()` the same definition. The default is written into the script, so changing it changes the hash. See ',
              })}
            </Rich>
            <PageLink path="/:locale/color-scheme/csp" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="before-hydration"
        title={text({ ja: 'ハイドレーション前の表示', en: 'Before hydration' })}
      >
        <p>
          <Rich>
            {text({
              ja: "サーバーはlocalStorageを読めないので、プロバイダは既定値で描きます。既定値が`'system'`なら、サーバーが描く`scheme`は`'light'`です。`scheme`で選んだアイコンや文言は、ハイドレーションが終わるまでサーバーが描いた`scheme`のまま表示されます。",
              en: "A server cannot read localStorage, so the provider renders the default there. With a `'system'` default, the `scheme` it renders is `'light'`. An icon or a label chosen from `scheme` keeps the server-rendered `scheme` until hydration.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページの色は、インラインスクリプトが付けた`dark`クラスに従うので、最初の描画から正しく出ます。食い違うのは、Reactの描画で選んだマークアップだけです。直し方は2つあります。',
              en: 'The page’s colors are right from the first paint, because they follow the `dark` class that the inline script adds to `<html>`. Only markup chosen in React’s render is off, and there are two ways to fix it.',
            })}
          </Rich>
        </p>
        <DocSubsection
          id="both"
          title={text({ ja: 'CSSでの出し分け', en: 'Switching with CSS' })}
        >
          <CodeBlock
            code={BOTH}
            lang="tsx"
            marks={{ 11: 'highlight', 12: 'highlight' }}
            title="scheme-toggle.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'CSSで出し分けられるものは、両方の状態を描いて`dark:`バリアントで片方を隠します。ハイドレーションを待たずに正しいほうが見えます。',
                en: 'Where CSS can do the switching, render both states and hide one with the `dark:` variant. The right one shows without waiting for hydration.',
              })}
            </Rich>
          </p>
          <Note>
            <p>
              <Rich>
                {text({
                  ja: 'この`dark:`は、`<html>`のクラスを読むように宣言したバリアントです。`@k8ordo/ui`の`tailwind.css`は宣言済みです。Tailwind CSSの既定の`dark:`はOSの設定を読むので、Tailwind CSSだけで使うときは',
                  en: 'This `dark:` is a variant declared to read the class on `<html>`. `@k8ordo/ui`’s `tailwind.css` already declares it. Tailwind CSS’s default `dark:` reads the OS setting, so with Tailwind CSS alone declare it as in “With Tailwind CSS alone” on ',
                })}
              </Rich>
              <PageLink path="/:locale/color-scheme/styling" />
              <Rich>
                {text({
                  ja: 'の「Tailwind CSSのみ」のとおりに宣言します。',
                  en: '.',
                })}
              </Rich>
            </p>
          </Note>
        </DocSubsection>
        <DocSubsection
          id="browser"
          title={text({
            ja: 'ブラウザでの描画',
            en: 'Rendering in the browser',
          })}
        >
          <CodeBlock
            code={BROWSER}
            lang="tsx"
            marks={{
              10: 'highlight',
              26: 'highlight',
              27: 'highlight',
              28: 'highlight',
            }}
            title="scheme-toggle.tsx"
          />
          <p>
            <Rich>
              {text({
                ja: 'アイコンの差し替えのように、CSSでは出し分けにくいものもあります。そのマークアップを描くコンポーネントで`use(browser())`を呼び、`<Suspense>`の中に置きます。`browser`は`react-dom`からimportします。',
                en: 'Some things are awkward to switch with CSS, such as swapping an icon. For those, call `use(browser())` in the component that renders the markup, and put it inside a `<Suspense>`. `browser` comes from `react-dom`.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: '`fallback`にアイコンと同じ大きさの空の要素を置くと、差し替わったときにボタンの大きさが変わりません。',
                en: 'Give the `fallback` an empty element the size of the icon, so the button keeps its size when the icon renders.',
              })}
            </Rich>
          </p>
          <Pitfall>
            <p>
              <Rich>
                {text({
                  ja: '`<Suspense>`は省けません。無いとサーバーでの描画が失敗します。',
                  en: 'The `<Suspense>` is not optional: without it, the server render fails.',
                })}
              </Rich>
            </p>
          </Pitfall>
        </DocSubsection>
      </DocSection>

      <Playground
        description={text({
          ja: 'このサイトのプロバイダにつないだトグルと3択で、どちらを操作してもサイト全体の配色が変わります。',
          en: 'A toggle and a three-way choice wired to this site’s provider: either one changes the color scheme of the whole site.',
        })}
        id="demo"
        steps={[
          text({
            ja: '3択で「システム」を選ぶと、`preference`は`system`になり、`scheme`にはOSの設定から決まった配色が入ります。',
            en: 'Choose “System”. `preference` becomes `system`, and `scheme` shows the scheme the OS setting gives.',
          }),
          text({
            ja: '「ダークにする」か「ライトにする」を押すと、画面に出ていた配色の反対が保存され、3択も「ダーク」か「ライト」に移ります。',
            en: 'Press “Switch to dark” or “Switch to light”. The opposite of what was on screen is stored, and the three-way choice moves to “Dark” or “Light”.',
          }),
          text({
            ja: '「システム」を選び直してからOSの外観の設定を切り替えると、`scheme`だけが変わり、`preference`は`system`のままです。',
            en: 'Choose “System” again, then switch your OS’s appearance setting. Only `scheme` changes; `preference` stays `system`.',
          }),
        ]}
        title={text({ ja: 'トグルと3択のデモ', en: 'Toggle and choice demo' })}
      >
        <SwitcherDemo />
      </Playground>
    </DocPage>
  );
}
