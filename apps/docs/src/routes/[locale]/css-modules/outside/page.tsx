import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const LIST = `.list > * {
  margin-block-start: calc(var(--spacing) * 2);
}`;

const LIST_REPORT = `src/list.module.css:1:9 error pure/subject: * is not a local class; give
the element a class of its own, or style markup the component does not
write inside @scope (&)`;

const DARK = `:global(.dark) .card {
  color: var(--color-fg-inverse);
}`;

const DARK_REPORT = `src/card.module.css:1:1 error pure/global: :global(.dark) reaches outside
this module; a mode overrides tokens in the global CSS, and markup the
component does not write is styled inside @scope (&)`;

const FONT = `@font-face {
  font-family: 'Inter';
  src: url('./inter.woff2');
}`;

const FONT_REPORT = `src/card.module.css:1:1 error pure/at-rule: @font-face is global and
takes effect only while this module is loaded; move it to the global CSS`;

const PROSE = `.prose {
  @scope (&) {
    h2 {
      margin-block: calc(var(--spacing) * 6);
    }

    :global(.footnotes) {
      color: var(--color-fg-base);
    }
  }
}`;

const VITE = `import { defineConfig } from 'vite';

export default defineConfig({
  css: { transformer: 'lightningcss' },
});`;

export default function CssModulesOutsidePage() {
  return (
    <LearnPage
      introduction={text({
        ja: 'コンポーネントの外にまで当たるスタイルを見つけます。',
        en: 'Find the styles that apply outside the component.',
      })}
      path="/:locale/css-modules/outside"
    >
      <LearnSection
        id="class"
        title={text({
          ja: 'クラスを付けていない要素',
          en: 'Elements without a class',
        })}
      >
        <CodeCard
          code={LIST}
          lang="css"
          marks={[1]}
          title="src/list.module.css"
        />
        <CodeCard code={LIST_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '`.list > *`は、子に置いた別のコンポーネントにも当たります。間隔は親の`gap`で付け、要素を直接変えるときはその要素にクラスを付けます。',
              en: '`.list > *` also hits the other components placed inside. Space the children with `gap` on the parent, and give an element a class of its own to style it.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="mode"
        title={text({
          ja: 'ダークモードの切り替え',
          en: 'Switching for dark mode',
        })}
      >
        <CodeCard
          code={DARK}
          lang="css"
          marks={[1]}
          title="src/card.module.css"
        />
        <CodeCard code={DARK_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: 'ダークモードの値は、グローバルのCSSでトークンを上書きして決めます。`.card`には`var(--color-fg-base)`とだけ書きます。',
              en: 'The values of the dark mode are overrides of the tokens in the global CSS. `.card` only says `var(--color-fg-base)`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="at-rules"
        title={text({
          ja: 'ページ全体に働く`@`ルール',
          en: 'At-rules for the whole page',
        })}
      >
        <CodeCard
          code={FONT}
          lang="css"
          marks={[1]}
          title="src/card.module.css"
        />
        <CodeCard code={FONT_REPORT} lang="text" title="css-modules check" />
        <p>
          <Rich>
            {text({
              ja: '`@font-face`や`@property`はページ全体に働くのに、このファイルを読み込んでいる間しか働きません。グローバルのCSSに移します。',
              en: '`@font-face` and `@property` act on the whole page, but only while this file is loaded. Move them to the global CSS.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="markup"
        title={text({
          ja: '自分で書いていないHTML',
          en: 'Markup you do not write',
        })}
      >
        <CodeCard
          code={PROSE}
          lang="css"
          marks={[2]}
          title="src/prose.module.css"
        />
        <p>
          <Rich>
            {text({
              ja: 'Markdownから作ったHTMLのようにクラスを付けられない要素は、`@scope (&)`の中で指定します。この中では、要素名もライブラリが付けたクラスもエラーになりません。',
              en: 'Elements that cannot be given a class, such as HTML rendered from Markdown, are styled inside `@scope (&)`. There, neither an element name nor a class a library wrote is reported.',
            })}
          </Rich>
        </p>
        <CodeCard code={VITE} lang="ts" marks={[4]} title="vite.config.ts" />
        <p>
          <Rich>
            {text({
              ja: 'Viteの既定の変換は、`@scope`の`&`でビルドが失敗します。lightningcssに切り替えます。',
              en: 'The default transform of Vite fails to build an `&` in `@scope`. Switch it to lightningcss.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
