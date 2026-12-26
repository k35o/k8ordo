import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const IMPORT = `import harbour from '../images/harbour.png?img';

export default function Home() {
  return <img {...harbour} alt="The harbour" sizes="100vw" />;
}`;

const SIZES = `<img
  {...harbour}
  alt="The harbour"
  loading="lazy"
  sizes="(width >= 60rem) 50rem, 100vw"
/>`;

const STORYBOOK = `import { images } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [images()] });`;

export default function FrameworkImagesPage() {
  const importing = text({ ja: '?imgで読み込む', en: 'Importing with ?img' });
  const drawn = text({ ja: '描く幅', en: 'The width it is drawn at' });
  const outside = text({
    ja: 'Storybookとテスト',
    en: 'In a Storybook or a test',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '画像を`?img`付きでimportすると、AVIFに変換して、幅の狭い版と一緒に配ります。',
        en: 'Import an image with `?img`, and it is served as AVIF beside narrower copies of itself.',
      })}
      path="/:locale/framework/images"
    >
      <LearnSection id="import" title={importing}>
        <CodeCard
          code={IMPORT}
          lang="tsx"
          marks={[1, 4]}
          title="src/routes/page.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'importした値は`src`・`srcSet`・`width`・`height`を持つので、そのまま`<img>`に渡します。ブラウザは、画面の幅に合った版を1つだけ読みます。',
              en: 'The import has `src`, `srcSet`, `width` and `height`, so spread it on an `<img>`. The browser reads the one copy that fits the screen.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '変換するのは`sharp`なので、devDependenciesに足しておきます。SVGとアニメーションする画像は、`?img`を付けずにimportします。',
              en: '`sharp` does the converting, so add it to your devDependencies. Import an SVG or an animated image without `?img`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="sizes" title={drawn}>
        <CodeCard code={SIZES} lang="tsx" marks={[5]} />
        <p>
          <Rich>
            {text({
              ja: '`sizes`には、画像を描く幅を書きます。書かないと、ブラウザは画面いっぱいに描くものとして版を選びます。',
              en: 'Write in `sizes` the width the image is drawn at. Without it, the browser chooses as if the image filled the window.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`loading="lazy"`の画像では、先頭に`auto`を書くと、実際に描いた幅で選びます。',
              en: 'On an image with `loading="lazy"`, `auto` in front chooses by the width it is really drawn at.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="storybook" title={outside}>
        <CodeCard
          code={STORYBOOK}
          lang="ts"
          marks={[4]}
          title=".storybook/vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`framework()`が動かないところでは、`images()`だけを入れます。',
              en: 'Where `framework()` does not run, add `images()` alone.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
