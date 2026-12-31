import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const LAYOUT = `import './globals.css';`;

const GLOBALS = `:root {
  --gray-900: oklch(25% 0.002 235);
  --gray-50: oklch(97.5% 0.001 235);

  --color-fg-base: var(--gray-900);
  --spacing: 0.25rem;
  --breakpoint-md: 48rem;
}

.dark {
  --color-fg-base: var(--gray-50);
}`;

const RAW = `.card {
  color: #1f2937;
  padding: 13px;
}`;

const RAW_REPORT = `src/card.module.css:2:10 error tokens/color: #1f2937 is a raw value for
color; use a --color-* token
src/card.module.css:3:12 error tokens/spacing: 13px is a raw value for
spacing; use var(--spacing), alone or multiplied in calc()`;

const RAW_FIXED = `.card {
  color: var(--color-fg-base);
  padding: calc(var(--spacing) * 3);
  width: 320px;
}`;

const NAMES = `.card {
  color: var(--color-fg-bsae);
  background-color: var(--gray-50);
}`;

const NAMES_REPORT = `src/card.module.css:2:10 error tokens/unknown: --color-fg-bsae is not
defined in the global CSS; did you mean --color-fg-base?
src/card.module.css:3:21 error tokens/internal: --gray-50 is internal to
the global CSS; use a token with a category prefix`;

const NAV = `.nav {
  @media (min-width: 768px) {
    display: flex;
  }
}`;

const NAV_REPORT = `src/nav.module.css:2:22 error tokens/breakpoint: 768px is not a
breakpoint; the breakpoints are 48rem (--breakpoint-md)`;

export default function CssModulesTokensPage() {
  return (
    <LearnPage
      introduction={text({
        ja: '色や余白をデザイントークンで書いているかを確かめます。',
        en: 'Hold colors, spacing and the like to the design tokens.',
      })}
      path="/:locale/css-modules/tokens"
    >
      <LearnSection
        id="source"
        title={text({
          ja: 'トークンの見つけ方',
          en: 'Where the tokens come from',
        })}
      >
        <CodeCard code={LAYOUT} lang="tsx" title="src/layout.tsx" />
        <CodeCard code={GLOBALS} lang="css" title="src/globals.css" />
        <p>
          <Rich>
            {text({
              ja: 'ソースがimportしているスタイルシートの`:root`で宣言したカスタムプロパティを、トークンとして読みます。`@import`したスタイルシートも読みます。',
              en: 'The tokens are the custom properties declared at `:root` in the stylesheets the sources import, with what those `@import`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'スタイルシートを1つもimportしていないアプリでは、`@k8ordo/ui`のトークンを使います。`@k8ordo/ui`も入っていないアプリでは、トークンの検査をしません。',
              en: 'An application that imports no stylesheet is held to the tokens of `@k8ordo/ui`. Without `@k8ordo/ui` either, no value is held to tokens.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="raw"
        title={text({ ja: 'トークンを使っていない値', en: 'Raw values' })}
      >
        <CodeCard
          code={RAW}
          lang="css"
          marks={[2, 3]}
          title="src/card.module.css"
        />
        <CodeCard code={RAW_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: 'トークンの種類は、名前の先頭で決まります。`--color-*`は色、`--spacing`は余白です。ある種類のトークンが1つでもあると、その種類のプロパティにはトークンだけを書けます。',
              en: 'The prefix of a token is its category: `--color-*` for colors, `--spacing` for spacing. Once a category has a token, the properties of that category take tokens.',
            })}
          </Rich>
        </p>
        <CodeCard
          code={RAW_FIXED}
          lang="css"
          marks={[2, 3]}
          title="src/card.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: '`width`や`height`は、どの種類にも入りません。レイアウトの寸法で、段階を決めて使い回す値ではないためです。',
              en: '`width` and `height` belong to no category: they are dimensions of a layout, not steps on a scale.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="names"
        title={text({
          ja: '無いトークンと内部の名前',
          en: 'Unknown and internal names',
        })}
      >
        <CodeCard
          code={NAMES}
          lang="css"
          marks={[2, 3]}
          title="src/card.module.css"
        />
        <CodeCard code={NAMES_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '宣言の無い`var()`は、ブラウザではエラーになりません。`--color-*`のような種類の付いた名前は、書き間違いを見つけて近い名前を示します。',
              en: 'A browser reports nothing for a `var()` without a declaration. Under a prefix such as `--color-*`, a misspelt name is reported with the closest one.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`--gray-50`のように種類の付かない名前は、トークンを作るための内部の値として扱います。ダークモードで切り替わらないので、CSS Modulesからは使いません。',
              en: 'A name without the prefix of a category, such as `--gray-50`, is internal: tokens are built from it. It does not follow the dark mode, so a CSS Module leaves it alone.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="modes"
        title={text({ ja: 'ダークモード', en: 'Dark mode' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`.dark`のように`:root`のほかで宣言したものは、トークンの上書きとして読みます。`:root`に無い名前を上書きすると、`tokens/declaration`のエラーになります。',
              en: 'A declaration outside `:root`, such as in `.dark`, overrides a token. Overriding a name `:root` does not declare is reported as `tokens/declaration`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="breakpoints"
        title={text({ ja: 'ブレイクポイント', en: 'Breakpoints' })}
      >
        <CodeCard
          code={NAV}
          lang="css"
          marks={[2]}
          title="src/nav.module.css"
        />
        <CodeCard code={NAV_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '`@media`では`var()`を使えないので、幅を`--breakpoint-*`の値と見比べます。単位は換算しません。`(width >= 48rem)`と書きます。',
              en: '`@media` cannot use `var()`, so its widths are compared with the values of `--breakpoint-*`. Units are not converted: write `(width >= 48rem)`.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
