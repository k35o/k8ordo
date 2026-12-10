import { text } from '@k8ordo/i18n';

import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { UiA11y } from '../../../demos/ui/ui-a11y';
import { UiCategories, categoryRows } from '../../../demos/ui/ui-categories';
import { UiShowcase } from '../../../demos/ui/ui-showcase';
import { UiTokens } from '../../../demos/ui/ui-tokens';
import { UiWriting } from '../../../demos/ui/ui-writing';

export default function UiPage() {
  const icons = categoryRows
    .filter((row) => row.id === 'icons')
    .reduce((sum, row) => sum + row.count, 0);
  const components = categoryRows
    .filter((row) => row.id !== 'icons')
    .reduce((sum, row) => sum + row.count, 0);
  return (
    <PackageLanding
      demo={<UiShowcase />}
      install="pnpm add @k8ordo/ui"
      name="@k8ordo/ui"
      start="/:locale/ui/get-started"
      tagline={text({
        ja: '見た目まで作り込んだ、縦書きとアクセシビリティにも気を配ったReactのコンポーネント集です。',
        en: 'React components crafted down to their look, with care for vertical writing and accessibility.',
      })}
    >
      <LandingSection
        body={text({
          ja: `${String(categoryRows.length)}つの分類に、${String(components)}個のコンポーネントと${String(icons)}個のアイコンがあります。`,
          en: `${String(components)} components and ${String(icons)} icons in ${String(categoryRows.length)} categories.`,
        })}
        title={text({
          ja: 'コンポーネント',
          en: 'Components',
        })}
      >
        <UiCategories />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '色と文字、角丸、影をトークンで決めています。すべてのコンポーネントがこのトークンを使います。ダークモードでは、トークンの値だけが切り替わります。',
          en: 'Colors, type, radii and shadows are tokens, and every component draws with them. Dark mode switches only the tokens’ values.',
        })}
        title={text({
          ja: 'デザインシステム',
          en: 'Design system',
        })}
      >
        <UiTokens />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '`writing-v`クラスを付けた要素の中では、コンポーネントが縦書きに合わせて向きを変えます。',
          en: 'Inside an element with the `writing-v` class, components turn to the vertical line.',
        })}
        title={text({ ja: '縦書き', en: 'Vertical writing' })}
      >
        <UiWriting />
      </LandingSection>
      <LandingSection
        title={text({
          ja: 'アクセシビリティ',
          en: 'Accessibility',
        })}
      >
        <UiA11y />
      </LandingSection>
    </PackageLanding>
  );
}
