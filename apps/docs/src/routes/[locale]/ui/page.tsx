import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';
import { Playground } from '../../../components/playground';
import { OverlayDemo } from '../../../demos/ui/overlay-demo';
import { VerticalDemo } from '../../../demos/ui/vertical-demo';

import styles from '../../../styles/pages/ui.module.css';

const HERO_STYLES = `import '@k8ordo/ui/styles.css';`;

const HERO_FORM = `<FormControl
  label="Email"
  renderInput={(props) => (
    <TextField {...props} type="email" />
  )}
/>
<Button type="submit" variant="solid">
  Subscribe
</Button>`;

const CLAIM_GENERATIVE = `import { catalog, catalogPropIssues } from '@k8ordo/ui/catalog';

catalog.Button.description;
// 'Action button. With href it renders as a link (<a>).'

catalogPropIssues('Button', { label: 'OK', colour: 'primary' });
// ['Button: Unknown prop "colour". Allowed props: label, …']`;

export default function UiPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock code={HERO_STYLES} lang="tsx" title="main.tsx" />
            <CodeBlock code={HERO_FORM} lang="tsx" title="subscribe-form.tsx" />
          </>
        }
        directory="ui"
        install="@k8ordo/ui @k8ordo/i18n"
        name="@k8ordo/ui"
        tagline={text({
          ja: 'ボタンもダイアログもServer Componentに置けるReactのコンポーネント集',
          en: 'React components, buttons and dialogs included, that you can place in a Server Component',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: 'メニューやツールチップはPopover APIで最前面に開き、位置はCSS Anchor Positioningで指定します。`z-index`を調整する必要はありません。',
            en: 'Menus and tooltips open in the top layer through the Popover API, and CSS Anchor Positioning places them. There is no `z-index` to tune.',
          }),
          text({
            ja: '使うのはBaselineに入ったブラウザの機能だけです。polyfillも、古いブラウザのための分岐もありません。',
            en: 'Only browser features at Baseline are used. There is no polyfill and no branch for old browsers.',
          }),
        ]}
        title={text({
          ja: '最前面に開くメニューとツールチップ',
          en: 'Menus and tooltips in the top layer',
        })}
      >
        <Playground
          description={text({
            ja: 'どちらも`@k8ordo/ui`のコンポーネントをそのまま置いています。',
            en: 'Both are `@k8ordo/ui` components, used unchanged.',
          })}
          id="overlays"
          steps={[
            text({
              ja: '「操作」を押してメニューを開きます。矢印キーで項目を移動し、Escキーで閉じます。',
              en: 'Press “Actions” to open the menu. Move through it with the arrow keys, then close it with Esc.',
            }),
            text({
              ja: '封筒のボタンにポインタを合わせるか、Tabキーでフォーカスを移します。ボタンの名前がツールチップで表示されます。',
              en: 'Hover the envelope button, or Tab to it. Its name shows in a tooltip.',
            }),
          ]}
          title={text({
            ja: 'メニューとツールチップのデモ',
            en: 'Menu and tooltip demo',
          })}
        >
          <OverlayDemo />
        </Playground>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '`writing-v`を付けた要素の中では、コンポーネントも縦書きで表示されます。propsを渡す必要はありません。',
            en: 'Inside an element with `writing-v`, the components render vertically on their own. There are no props to pass.',
          }),
          text({
            ja: '日本語を縦書きで組むページのために、ボタンやカードを別に用意する必要はありません。',
            en: 'A page that sets Japanese vertically needs no separate buttons or cards.',
          }),
        ]}
        title={text({
          ja: '縦書きでも同じコンポーネント',
          en: 'Same components in vertical writing',
        })}
      >
        <Playground
          description={text({
            ja: 'スイッチで、下のカードの`writing-mode`を切り替えます。',
            en: 'The switch toggles the `writing-mode` of the card below.',
          })}
          id="vertical"
          title={text({ ja: '縦書きのデモ', en: 'Vertical writing demo' })}
        >
          <VerticalDemo />
        </Playground>
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '設計の指針とリファレンスはnpmパッケージに同梱しています。エージェントは`node_modules/@k8ordo/ui/docs/`から、インストールしたバージョンのドキュメントを読めます。',
            en: 'The design guide and the references ship inside the npm package. An agent reads the installed version from `node_modules/@k8ordo/ui/docs/`.',
          }),
          text({
            ja: 'LLMに画面を組み立てさせるときは、コンポーネントのカタログを使います。カタログはコンポーネントのpropsの型と照合しているので、実装と食い違いません。',
            en: 'To let an LLM compose a screen, use the components’ catalog. The catalog is checked against the components’ prop types, so it cannot drift from the implementation.',
          }),
        ]}
        title={text({
          ja: 'エージェント用の文書と生成UIのカタログ',
          en: 'Docs for agents, a catalog for generative UI',
        })}
      >
        <CodeBlock code={CLAIM_GENERATIVE} lang="ts" title="catalog.ts" />
      </LandingClaim>
    </div>
  );
}
