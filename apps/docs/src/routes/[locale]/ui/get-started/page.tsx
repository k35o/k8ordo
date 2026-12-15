import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const TARGETS = `import { cssTarget } from '@k8ordo/ui/css-target';
import { defineConfig } from 'vite';

export default defineConfig({
  build: { cssTarget },
});`;

const STYLES = `import '@k8ordo/ui/styles.css';`;

const FORM = `import { Button, Form, FormControl, TextField } from '@k8ordo/ui';

import { subscribe } from '../lib/subscribe-actions';

export function SubscribeForm() {
  return (
    <Form action={subscribe}>
      <FormControl
        label="Email"
        required
        renderInput={(props) => (
          <TextField {...props} name="email" type="email" />
        )}
      />
      <Button type="submit">Subscribe</Button>
    </Form>
  );
}`;

export default function UiGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/ui')}
      path="/:locale/ui/get-started"
    >
      <LearnSection
        id="install"
        title={text({ ja: 'インストール', en: 'Install' })}
      >
        <PackageInstall name="@k8ordo/ui" />
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/i18n`を入れると、「閉じる」のような組み込みの文言がページの言語になります。入れないときは日本語です。',
              en: 'With `@k8ordo/i18n`, built-in words such as “Close” follow the page’s language. Without it, they are Japanese.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`shiki`と`streamdown`、`zod`は、無くても動きます。コードブロックには`shiki`、AIの返答には`streamdown`、生成UIのカタログには`zod`を入れます。',
              en: '`shiki`, `streamdown` and `zod` are optional. Add `shiki` for the code block, `streamdown` for AI responses, and `zod` for the generative-UI catalog.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="targets"
        title={text({
          ja: 'ビルドの対象',
          en: 'The build target',
        })}
      >
        <CodeCard
          code={TARGETS}
          lang="ts"
          marks={[1, 5]}
          title="vite.config.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'CSSのビルドの対象を、`@k8ordo/ui/css-target`の`cssTarget`にします。Baselineの新しい機能が使えるブラウザが入っています。対象が古いと、Lightning CSSが`light-dark()`などを書き換え、ページの一部に付けた`data-color-scheme`が効かなくなります。',
              en: 'Set the CSS build target to `cssTarget` from `@k8ordo/ui/css-target`: the browsers that have the newest Baseline features. With an older target, Lightning CSS rewrites `light-dark()` and others, and a `data-color-scheme` on part of a page stops working.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`css.transformer`を`lightningcss`にしているときは、`css.lightningcss.targets`に`lightningcssTargets`も渡します。',
              en: 'When `css.transformer` is `lightningcss`, pass `lightningcssTargets` to `css.lightningcss.targets` as well.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`を使うアプリでは、この設定は要りません。frameworkが同じ対象を設定します。',
              en: 'An application on `@k8ordo/framework` leaves this out, since the framework sets the same target.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="styles"
        title={text({
          ja: 'スタイルを読み込む',
          en: 'Load the styles',
        })}
      >
        <CodeCard code={STYLES} lang="ts" title="src/main.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`styles.css`は、アプリの入口で1回だけ読み込みます。各コンポーネントのCSSは、コンポーネントと一緒に読み込まれます。',
              en: 'Import `styles.css` once, at the entry. A component’s own CSS comes in with the component.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="components"
        title={text({
          ja: 'コンポーネントを使う',
          en: 'Use the components',
        })}
      >
        <CodeCard
          code={FORM}
          lang="tsx"
          marks={[1]}
          title="src/components/subscribe-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'どのコンポーネントも`@k8ordo/ui`からimportします。',
              en: 'Every component is imported from `@k8ordo/ui`.',
            })}
          </Rich>
        </p>
        <p>
          {text({
            ja: 'ほかに何があるかは、',
            en: 'The rest are listed under ',
          })}
          <PageLink path="/:locale/ui/components" />
          {text({
            ja: 'の一覧で見られます。',
            en: '.',
          })}
        </p>
      </LearnSection>
    </LearnPage>
  );
}
