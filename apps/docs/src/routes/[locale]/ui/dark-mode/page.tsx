import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const CLASS = `<html className="dark" lang="en">`;

const OS = `:root {
  color-scheme: light dark;
}`;

const NESTED = `<section className="dark">
  <Card variant="shadow">…</Card>
</section>`;

export default function UiDarkModePage() {
  const darkClass = text({ ja: 'darkクラス', en: 'The dark class' });
  const followingTheOs = text({ ja: 'OSの設定', en: 'Following the OS' });
  const partOfAPage = text({ ja: 'ページの一部', en: 'Part of a page' });
  const highContrast = text({ ja: '高コントラスト', en: 'High contrast' });
  return (
    <LearnPage
      introduction={text({
        ja: '`dark`クラスで、ページ全体や一部をダークモードにします。',
        en: 'Turn a page, or part of one, dark with the `dark` class.',
      })}
      path="/:locale/ui/dark-mode"
    >
      <LearnSection id="class" title={darkClass}>
        <CodeCard code={CLASS} lang="tsx" />
        <p>
          <Rich>
            {text({
              ja: '`dark`クラスを付けた要素とその子孫は、暗い配色になります。ページ全体を暗くするときは、`<html>`に付けます。',
              en: 'An element with the `dark` class, and everything in it, turns dark. To turn the whole page dark, put it on `<html>`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`dark`クラスを付けると、`color-scheme`が`dark`になります。そのため、`light-dark()`で書いた色のトークンは暗い側の値をとり、ブラウザが提供するUIも暗くなります。',
              en: 'With the class, `color-scheme` is `dark`, so each color token takes the dark side of its `light-dark()`, and the UI the browser provides turns dark too.',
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
              ja: 'を使うと、ユーザーが選んだ配色やOSの設定から`dark`クラスを付けられます。',
              en: ', the `dark` class follows the user’s choice and the OS setting.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="os" title={followingTheOs}>
        <CodeCard code={OS} lang="css" title="src/app.css" />
        <p>
          <Rich>
            {text({
              ja: '`:root`の`color-scheme`を`light dark`にすると、クラスを使わずにOSの設定に合わせられます。`light dark`は明るい配色と暗い配色のどちらにも対応するという指定で、ブラウザはOSで選ばれているほうを使います。',
              en: 'Set `color-scheme: light dark` on `:root` to follow the OS setting without the class. `light dark` says the page supports both schemes, and the browser uses the one chosen in the OS.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="nested" title={partOfAPage}>
        <CodeCard code={NESTED} lang="tsx" marks={[1]} />
        <p>
          <Rich>
            {text({
              ja: '`dark`クラスは、ページの一部にも付けられます。トークンの値は使う要素の`color-scheme`で決まるので、付けた要素とその子孫だけが暗くなります。',
              en: 'The `dark` class works on part of a page too. A token’s value follows the `color-scheme` of the element that uses it, so only that element and what is in it turn dark.',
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
