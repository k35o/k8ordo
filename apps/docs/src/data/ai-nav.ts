import { text } from '@k8ordo/i18n';

import type { NavCategory } from './nav-types';
import { labelOf } from './packages';

export const aiCategories: NavCategory[] = [
  {
    title: () => labelOf('/:locale/ui/ai'),
    items: [
      {
        name: 'AI Chat',
        path: '/:locale/ui/ai/chat',
        description: () =>
          text({
            ja: '`Conversation`と`Message`、`PromptInput`でチャット画面を組み立てるコンポーネントです。',
            en: 'Components that build a chat screen: `Conversation`, `Message` and `PromptInput`.',
          }),
      },
      {
        name: 'Generative UI',
        path: '/:locale/ui/ai/generative-ui',
        description: () =>
          text({
            ja: 'LLMにこのライブラリのコンポーネントだけでUIを作らせるためのカタログです。json-renderやOpenUIなど、どの形式からも使えます。',
            en: 'A catalog for having an LLM build UI from these components only, usable from json-render, OpenUI or any other format.',
          }),
      },
      {
        name: 'AI Agents',
        path: '/:locale/ui/ai/agents',
        description: () =>
          text({
            ja: 'AIのコーディングエージェントが読む、設計の指針とリファレンス、propsのドキュメントです。',
            en: 'Documentation for AI coding agents to read: the design guide, the references and the props.',
          }),
      },
    ],
  },
];
