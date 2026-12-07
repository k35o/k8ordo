import { text } from '@k8ordo/i18n';

import { Note } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PackageInstall } from '../../../../components/install';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const STYLES = `import '@k8ordo/ui/styles.css';`;

const TAILWIND = `@import 'tailwindcss';
@import '@k8ordo/ui/tailwind.css';`;

const PROVIDER = `import { ToastProvider } from '@k8ordo/ui';

export function Root() {
  return (
    <ToastProvider>
      <App />
    </ToastProvider>
  );
}`;

const COMPONENT = `import { Button, FormControl, TextField } from '@k8ordo/ui';

export function SubscribeForm() {
  return (
    <form>
      <FormControl
        label="Email"
        renderInput={(props) => <TextField {...props} type="email" />}
      />
      <Button type="submit" variant="solid">
        Subscribe
      </Button>
    </form>
  );
}`;

export default function UiGetStartedPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/ui`をインストールして、最初のコンポーネントを表示します。',
        en: 'Install `@k8ordo/ui` and put a first component on screen.',
      })}
      path="/:locale/ui/get-started"
    >
      <DocSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/ui" />
        <p>
          <Rich>
            {text({
              ja: '生成UIとAIチャットのパッケージは、その機能を使うときだけ入れます。入れ方は、',
              en: 'The packages for generative UI and AI chat are needed only for those features. Each feature’s page, linked from ',
            })}
          </Rich>
          <PageLink path="/:locale/ui/ai" />
          <Rich>
            {text({
              ja: 'からたどれるそれぞれのページにあります。',
              en: ', says how to add them.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="styles"
        title={text({ ja: 'スタイルシート', en: 'Stylesheet' })}
      >
        <CodeBlock code={STYLES} lang="tsx" title="main.tsx" />
        <p>
          <Rich>
            {text({
              ja: 'アプリのエントリーポイントで、トークンとリセットを持つスタイルシートを1回だけ読み込みます。部品のCSSは、部品が自分で読み込みます。Tailwind CSSは要りません。',
              en: 'Import the stylesheet with the tokens and the reset once, at the application’s entry point. Each component loads its own CSS. No Tailwind CSS is needed.',
            })}
          </Rich>
        </p>
        <CodeBlock code={TAILWIND} lang="css" title="app.css" />
        <p>
          <Rich>
            {text({
              ja: 'Tailwind CSS 4のプロジェクトでは、代わりに`tailwindcss`の後に`tailwind.css`を読み込みます。デザイントークンが`bg-bg-base`のようなTailwindのクラスになり、自分のマークアップでも使えます。`tailwind.css`はプロジェクトのTailwindの上で働くので、`@k8ordo/ui`はTailwindに依存しません。',
              en: 'A project on Tailwind CSS 4 imports `tailwind.css` after `tailwindcss` instead. The design tokens then become Tailwind classes such as `bg-bg-base`, usable in your own markup too. `tailwind.css` works on top of your project’s own Tailwind, so `@k8ordo/ui` does not depend on it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ダークモードの切り替えは、',
              en: 'See the dark mode section of ',
            })}
          </Rich>
          <PageLink path="/:locale/ui/theming" />
          <Rich>
            {text({
              ja: 'の「ダークモード」の節を見てください。',
              en: ' for switching to dark mode.',
            })}
          </Rich>
        </p>
        <Note>
          <p>
            <Rich>
              {text({
                ja: 'どちらのスタイルシートも、ページ全体に基本のスタイルを当てます。見出しやリストの余白を消し、`b`と`strong`の太字も外します。既存のアプリに足すと、ライブラリ以外の見た目も変わります。',
                en: 'Either stylesheet applies base styles to the whole document. It resets the margins of headings and lists and unsets bold on `b` and `strong`. Adding it to an existing app restyles more than the library’s components.',
              })}
            </Rich>
          </p>
          <p>
            <Rich>
              {text({
                ja: 'Markdownから作った文章は、',
                en: 'Wrap rendered Markdown in ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/ui/components/prose">
              Prose
            </LocaleAnchor>
            <Rich>
              {text({
                ja: 'で囲むと見出しや太字のスタイルが戻ります。',
                en: ' to restore its heading and bold styles.',
              })}
            </Rich>
          </p>
        </Note>
      </DocSection>

      <DocSection
        id="provider"
        title={text({ ja: 'プロバイダ', en: 'Provider' })}
      >
        <CodeBlock code={PROVIDER} lang="tsx" title="main.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`useToast`でトーストを出すなら、アプリのルートを`ToastProvider`で1回だけ囲みます。トーストを出さないアプリには、プロバイダは要りません。`@k8ordo/framework`のアプリでは、フレームワークが置くので書きません。',
              en: 'If the application opens toasts with `useToast`, wrap its root in `ToastProvider`, once. An application that opens no toasts needs no provider. An application on `@k8ordo/framework` writes none: the framework places it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'コンポーネントに組み込まれた「閉じる」などの文言は、`@k8ordo/i18n`の現在のロケールに従います。言語の選択は',
              en: 'Built-in wording such as “Close” follows the current locale of `@k8ordo/i18n`. ',
            })}
          </Rich>
          <PageLink path="/:locale/ui/i18n" />
          <Rich>
            {text({
              ja: 'で説明しています。',
              en: ' covers how the locale is chosen.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="component"
        title={text({ ja: 'コンポーネント', en: 'Components' })}
      >
        <CodeBlock code={COMPONENT} lang="tsx" title="subscribe-form.tsx" />
        <p>
          <Rich>
            {text({
              ja: '使いたいコンポーネントをimportして置きます。',
              en: 'Import the components you need and place them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'どのコンポーネントも`className`と`style`を受け取りません。見た目は`variant`や`size`などのpropsで選びます。それでも足りないときは、`Anchor`の`renderAnchor`のようなrender propで要素を差し替えます。',
              en: 'No component takes `className` or `style`. Choose the look with props such as `variant` and `size`. When that is not enough, replace the element through a render prop such as `Anchor`’s `renderAnchor`.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
