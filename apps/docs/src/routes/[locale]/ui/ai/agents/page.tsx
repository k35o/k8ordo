import { text } from '@k8ordo/i18n';
import { Anchor, Code, Heading, Separator } from '@k8ordo/ui';
import type { FC } from 'react';

import { CodeBlock } from '../../../../../components/code-block';
import { PageTitle } from '../../../../../components/page-title';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/ai/agents.module.css';

const Surface: FC<{ path: string; href: string; description: string }> = ({
  path,
  href,
  description,
}) => (
  <div className={styles.surface}>
    <dt>
      <Anchor href={href}>
        <Code>{path}</Code>
      </Anchor>
    </dt>
    <dd className={styles.description}>
      <Rich>{description}</Rich>
    </dd>
  </div>
);

export default function AiAgents() {
  const aiAgents = text({ ja: 'AIエージェント', en: 'AI Agents' });

  const surfaces: Array<{
    path: string;
    href: string;
    description: string;
  }> = [
    {
      path: 'docs/GUIDE.md',
      href: '/docs/GUIDE.md',
      description: text({
        ja: '最初に読む設計のガイドです',
        en: 'The design guide to read first',
      }),
    },
    {
      path: 'docs/references/*.md',
      href: '/docs/references/components.md',
      description: text({
        ja: 'コンポーネント、型、デザインの規則のリファレンスです',
        en: 'References for components, types, and design rules',
      }),
    },
    {
      path: 'docs/llms.txt',
      href: '/llms.txt',
      description: text({
        ja: 'LLM向けのドキュメントの索引です',
        en: 'An index of the docs for LLMs',
      }),
    },
    {
      path: 'design.md',
      href: '/design.md',
      description: text({
        ja: 'デザイントークンの仕様です',
        en: 'The design token spec',
      }),
    },
    {
      path: '@k8ordo/ui/props.json',
      href: '/docs/references/components.md',
      description: text({
        ja: 'すべてのコンポーネントのpropsをJSONにしたものです',
        en: 'The props of every component, as JSON',
      }),
    },
  ];

  return (
    <div className={page.page}>
      <PageTitle name={aiAgents} />
      <div className={page.stack}>
        <Heading level="h1">
          <Rich>{aiAgents}</Rich>
        </Heading>
        <p className={page.lead}>
          <Rich>
            {text({
              ja: 'AIのコーディングエージェントに、`@k8ordo/ui`の正しい使い方を読ませる設定です。設計のガイドとリファレンスはnpmパッケージに同梱され、公開しているStorybookはアプリのStorybookに取り込めます。',
              en: 'How to point an AI coding agent at the correct usage of `@k8ordo/ui`. The design guide and the references ship inside the npm package, and the published Storybook can be composed into your app’s Storybook.',
            })}
          </Rich>
        </p>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'エージェントの設定', en: 'Agent setup' })}</Rich>
        </Heading>
        <CodeBlock
          code={`Use \`@k8ordo/ui\` for UI. Before writing or changing UI, read
\`node_modules/@k8ordo/ui/docs/GUIDE.md\`, then follow only the
\`docs/references/*.md\` links it lists that the task actually needs.
Colors, spacing, radii and font weights go through semantic tokens —
never raw values such as \`bg-teal-500\` or \`font-semibold\`.
Look up component props in \`docs/references/components.md\` (the AI chat
components in \`docs/references/ai-chat.md\`, the generative-UI catalog in
\`docs/references/generative-ui.md\`) instead of recalling them;
a component that is listed in none of them does not exist.`}
          lang="md"
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'プロジェクトの`CLAUDE.md`か`AGENTS.md`にこの文を貼ります。ドキュメントはnpmパッケージに入っているので、エージェントはインストールしたバージョンのものを読みます。記憶に頼って存在しないpropsや古い書き方を書くのを防ぐための設定です。',
              en: 'Paste this into your project’s `CLAUDE.md` or `AGENTS.md`. The docs ship inside the npm package, so the agent reads the version you installed. It has the real props to go on instead of recalling ones that do not exist or are out of date.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({ ja: '読めるドキュメント', en: 'Available docs' })}
          </Rich>
        </Heading>
        <dl className={page.stack}>
          {surfaces.map((surface) => (
            <Surface key={surface.path} {...surface} />
          ))}
          <div className={styles.surface}>
            <dt>
              <Anchor href={`${STORYBOOK_URL}/`} openInNewTab>
                <Code>{`${STORYBOOK_URL}/`}</Code>
              </Anchor>
            </dt>
            <dd className={styles.description}>
              <Rich>
                {text({
                  ja: '公開しているStorybookです。すべてのストーリーと、コンポーネントのpropsがあります',
                  en: 'The published Storybook, with every story and the props of each component',
                })}
              </Rich>
            </dd>
          </div>
        </dl>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`GUIDE.md`とリファレンスは、`node_modules`の中とこのサイトの両方にあります。`design.md`はこのサイトだけに、`props.json`はパッケージの中だけにあります。パッケージの`docs/llms.txt`は`@k8ordo/ui`の索引で、サイトの`/llms.txt`はすべてのパッケージの索引です。',
              en: '`GUIDE.md` and the references are in both `node_modules` and this site. `design.md` is only on this site, and `props.json` only in the package. The package’s `docs/llms.txt` indexes `@k8ordo/ui`; the site’s `/llms.txt` indexes every package.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({
              ja: 'Storybookのcomposition',
              en: 'Storybook composition',
            })}
          </Rich>
        </Heading>
        <CodeBlock
          code={`// .storybook/main.ts
refs: {
  k8ordo: { title: '@k8ordo/ui', url: '${STORYBOOK_URL}' },
},`}
          lang="ts"
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'アプリのStorybook（11以降）の`.storybook/main.ts`に足します。エージェントは、そのStorybookのCLI（`npx storybook skills component-docs`）で、`@k8ordo/ui`のコンポーネントとpropsも引けるようになります。',
              en: 'Add this to `.storybook/main.ts` of your app’s Storybook (11 or later). The agent can then look up `@k8ordo/ui`’s components and props too, with that Storybook’s CLI (`npx storybook skills component-docs`).',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({
              ja: 'propsとトークンの生成',
              en: 'Generated props and tokens',
            })}
          </Rich>
        </Heading>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`props.json`とコンポーネントのリファレンスのpropsは型から、`design.md`のトークンはCSSから生成しています。実装とずれるとCIが失敗するので、ドキュメントだけが古くなることはありません。',
              en: 'The props in `props.json` and the component reference are generated from the types, and the tokens in `design.md` from the CSS. CI fails when either drifts from the implementation, so the docs never fall behind the code.',
            })}
          </Rich>
        </p>
      </section>
    </div>
  );
}
