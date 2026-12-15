import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const PIN = `<html data-color-scheme="dark" lang="en">`;

const NESTED = `<section data-color-scheme="dark">
  <Card variant="shadow">…</Card>
</section>`;

const LIGHT_ONLY = `:root {
  color-scheme: light;
}`;

export default function UiDarkModePage() {
  const followingTheOs = text({ ja: 'OSの設定', en: 'Following the OS' });
  const pinningAScheme = text({
    ja: '配色を固定する',
    en: 'Pinning a scheme',
  });
  const partOfAPage = text({ ja: 'ページの一部', en: 'Part of a page' });
  const lightOnly = text({
    ja: 'ライトだけのサイト',
    en: 'A light-only site',
  });
  const highContrast = text({ ja: '高コントラスト', en: 'High contrast' });
  return (
    <LearnPage
      introduction={text({
        ja: 'OSの設定に合わせてダークモードになり、`data-color-scheme`でページ全体や一部の配色を固定します。',
        en: 'Follow the OS setting into dark mode, and pin the scheme of a page, or part of one, with `data-color-scheme`.',
      })}
      path="/:locale/ui/dark-mode"
    >
      <LearnSection id="os" title={followingTheOs}>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/ui/styles.css`は、`:root`の`color-scheme`を`light dark`にしています。ブラウザはOSで選ばれている配色を使うので、何も書かなくてもOSの設定に合わせてダークになります。JavaScriptも要りません。',
              en: '`@k8ordo/ui/styles.css` sets `color-scheme: light dark` on `:root`. The browser uses the scheme chosen in the OS, so the page turns dark with the OS setting, with nothing to write and no JavaScript.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`light-dark()`で書いた色のトークンは`color-scheme`で値が決まるので、ブラウザが提供するUIと一緒に暗くなります。',
              en: 'Each color token takes its value from `color-scheme` through `light-dark()`, so it turns dark together with the UI the browser provides.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="pin" title={pinningAScheme}>
        <CodeCard code={PIN} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '`data-color-scheme`を付けた要素とその子孫は、OSの設定にかかわらずその配色になります。値は`light`か`dark`です。ページ全体を固定するときは、`<html>`に付けます。',
              en: 'An element with `data-color-scheme`, and everything in it, takes that scheme whatever the OS says. The value is `light` or `dark`. To pin the whole page, put it on `<html>`.',
            })}
          </Rich>
        </p>
        <p>
          {text({ ja: '', en: 'With ' })}
          <LocaleAnchor path="/:locale/color-scheme">
            <InlineCode>@k8ordo/color-scheme</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'を使うと、ユーザーが選んだ配色を`<html>`に書きます。何も選んでいないときは書かないので、OSの設定に従います。',
              en: ', the visitor’s choice is written on `<html>`. With nothing chosen nothing is written, and the page follows the OS setting.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="nested" title={partOfAPage}>
        <CodeCard code={NESTED} lang="tsx" marks={[1]} />
        <p>
          <Rich>
            {text({
              ja: '`data-color-scheme`は、ページの一部にも付けられます。トークンの値は使う要素の`color-scheme`で決まるので、付けた要素とその子孫だけがその配色になります。',
              en: '`data-color-scheme` works on part of a page too. A token’s value follows the `color-scheme` of the element that uses it, so only that element and what is in it take the scheme.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="light-only" title={lightOnly}>
        <CodeCard code={LIGHT_ONLY} lang="css" title="src/app.css" />
        <p>
          <Rich>
            {text({
              ja: 'ダークモードを用意しないサイトは、自分のCSSで`:root`の`color-scheme`を`light`にします。ライブラリの指定はレイヤーの中にあるので、レイヤーの外に書いた指定が勝ちます。',
              en: 'A site without a dark mode sets `color-scheme: light` on `:root` in its own CSS. The library’s rule sits in a layer, so a rule outside any layer wins.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="contrast" title={highContrast}>
        <p>
          <Rich>
            {text({
              ja: '`prefers-contrast: more`では、文字とボーダーの色が背景との差の大きい色に変わります。影だけで区切られた面には、`outline`を付けています。',
              en: 'Under `prefers-contrast: more`, text and borders move further from the background, and a surface set apart only by a shadow gets an `outline`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '強制カラーでは、色がユーザーの配色に置き換わり、影も消えます。それでも見分けられるように、コンポーネントの境目とフォーカスは`outline`で示しています。選択中のタブやオンのスイッチは、ユーザーの配色で選択を表す色（`Highlight`）で塗っています。',
              en: 'Under forced colors, every color comes from the user’s palette and shadows disappear. So that things still stand apart, component edges and focus are drawn with `outline`, and a selected tab or a switch that is on is painted in the palette’s selection color (`Highlight`).',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
