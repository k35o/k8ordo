import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const DEFINE = `import { defineFonts } from '@k8ordo/framework/fonts';

const charactersIn = ['src/**/*.{ts,tsx,mdx}'];

export default defineFonts([
  {
    family: 'Noto Sans JP',
    source: './styles/fonts/noto-sans-jp.ttf',
    weight: [400, 700],
    cuts: [
      { range: 'U+0-2FFF', charactersIn, preload: true },
      { range: 'U+3000-FFEF', charactersIn },
    ],
  },
]);`;

const USE = `body {
  font-family: 'Noto Sans JP', sans-serif;
}`;

const WEIGHTS = `export default defineFonts(
  [400, 700].map((weight) => ({
    family: 'Noto Sans JP',
    source: './styles/fonts/noto-sans-jp.ttf',
    weight,
    cuts,
  })),
);`;

const UNWRITTEN = `{
  range: 'U+3000-FFEF',
  characters: '日月火水木金土',
  charactersIn,
}`;

const STORYBOOK = `import { fonts } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [fonts()] });`;

const PREVIEW = `import 'virtual:k8ordo/fonts.css';`;

export default function FrameworkFontsPage() {
  const definition = text({ ja: '定義', en: 'The definition' });
  const files = text({ ja: 'ファイルの分け方', en: 'Splitting the files' });
  const weights = text({ ja: '太さ', en: 'Weights' });
  const characters = text({ ja: '入れる字', en: 'The characters' });
  const storybook = text({ ja: 'Storybookで使う', en: 'In a Storybook' });
  return (
    <LearnPage
      introduction={text({
        ja: '自分で配る書体を`src/fonts.ts`に書くと、サイトに出る字だけに切り出して配ります。',
        en: 'Name the fonts you serve yourself in `src/fonts.ts`, and they are cut down to the characters the site shows.',
      })}
      path="/:locale/framework/fonts"
    >
      <LearnSection id="define" title={definition}>
        <CodeCard code={DEFINE} lang="ts" marks={[5]} title="src/fonts.ts" />
        <p>
          <Rich>
            {text({
              ja: '`source`は元の書体のファイルです。`src/fonts.ts`からのパスか、入れたパッケージのファイルを書きます。切り出すのは`subset-font`なので、devDependenciesに足しておきます。',
              en: '`source` is the file of the whole font: a path from `src/fonts.ts`, or a file of an installed package. `subset-font` does the cutting, so add it to your devDependencies.',
            })}
          </Rich>
        </p>
        <CodeCard code={USE} lang="css" />
        <p>
          <Rich>
            {text({
              ja: 'あとは、`font-family`に`family`の名前を書くだけです。`@font-face`と先読みの`<link>`は、フレームワークが置きます。',
              en: 'Then name the `family` in a `font-family`. The framework places the `@font-face` rules and the preloads.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="cuts" title={files}>
        <p>
          <Rich>
            {text({
              ja: '`cuts`の1つが、1つのファイルになります。ブラウザは、`range`の字がページにあるときだけ、そのファイルを読みます。英数字と日本語を分けておくと、英語のページは日本語のファイルを読みません。',
              en: 'Each of the `cuts` becomes one file, which a browser reads only when the page has a character in its `range`. With Latin and Japanese apart, an English page never reads the Japanese file.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`preload`を付けたファイルは、スタイルシートを待たずに読み始めます。どのページも使う、小さいファイルだけに付けます。',
              en: 'A file with `preload` is asked for before the stylesheet arrives. Keep it for small files that every page uses.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="weights" title={weights}>
        <p>
          <Rich>
            {text({
              ja: '`weight: [400, 700]`は、400から700までのどの太さも描ける1つのファイルになります。',
              en: '`weight: [400, 700]` makes one file that draws every weight from 400 to 700.',
            })}
          </Rich>
        </p>
        <CodeCard code={WEIGHTS} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '使う太さが2つだけなら、太さごとに書体を分けたほうが軽くなります。日本語の書体の1,200字ほどを切り出すと、1つのファイルの328KBに対して、2つの合計が271KBでした。',
              en: 'If you use only two weights, a font for each is lighter. About 1,200 characters of a Japanese font came to 271 KB in the two files, and 328 KB in the one.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="characters" title={characters}>
        <p>
          <Rich>
            {text({
              ja: '`charactersIn`のファイルに書かれている字が、すべて入ります。どのファイルにも書かれていない字は、`characters`に書きます。`Intl`が作る曜日や、入力欄に打たれる字がそうです。',
              en: 'Every character the files in `charactersIn` spell is cut in. Write in `characters` the ones no file spells, like the weekdays `Intl` writes or what a visitor may type.',
            })}
          </Rich>
        </p>
        <CodeCard code={UNWRITTEN} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '切り出したファイルに無い字は、`font-family`の次の書体で描かれます。`vite dev`の途中で増えた字は、起動し直したときに入ります。',
              en: 'A character no file holds is drawn in the next family of the `font-family`. One you add while `vite dev` runs is cut in when it starts again.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="storybook" title={storybook}>
        <CodeCard
          code={STORYBOOK}
          lang="ts"
          marks={[4]}
          title=".storybook/vite.config.ts"
        />
        <CodeCard code={PREVIEW} lang="ts" title=".storybook/preview.ts" />
        <p>
          <Rich>
            {text({
              ja: 'Storybookでは`framework()`が動かないので、`fonts()`だけを入れて、スタイルシートを読み込みます。',
              en: '`framework()` does not run in a Storybook, so add `fonts()` alone and import the stylesheet.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
