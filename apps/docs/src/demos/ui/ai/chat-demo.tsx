'use client';

import { text } from '@k8ordo/i18n';
import { Avatar } from '@k8ordo/ui';
import {
  Attachment,
  Conversation,
  Message,
  PromptInput,
  Reasoning,
  Source,
  Suggestion,
  ToolInvocation,
} from '@k8ordo/ui/ai';
import type { ToolState } from '@k8ordo/ui/ai';
import { BotMessageIcon } from '@k8ordo/ui/icons';
import { useRef, useState } from 'react';
import type { FC, ReactNode } from 'react';

import styles from './chat-demo.module.css';

const AssistantRow: FC<{ answer?: string; children: ReactNode }> = ({
  answer,
  children,
}) => (
  <Message.Root
    avatar={
      <Avatar color="primary" icon={<BotMessageIcon />} name="AI" size="sm" />
    }
    from="assistant"
  >
    {children}
    {answer !== undefined && (
      <Message.Actions>
        <Message.Copy value={answer} />
        <Message.Feedback />
      </Message.Actions>
    )}
  </Message.Root>
);

type SentFile = { url: string; mediaType: string; filename: string };

type Msg = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  files: SentFile[];
};

export function ChatDemo() {
  const idRef = useRef(0);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [toolState, setToolState] = useState<ToolState>('approval-requested');

  const suggestions = [
    text({ ja: 'IME対応について教えて', en: 'Tell me about IME support' }),
    text({
      ja: 'ストリーミング表示は？',
      en: 'How does streaming rendering work?',
    }),
    text({ ja: 'ツール呼び出しの表示例', en: 'Show me a tool call example' }),
  ];
  const seedAnswer = text({
    ja: 'まずはConversation、Message、PromptInputの3つで会話の骨組みを作ります。そのあとで、MarkdownのResponseやToolInvocationを足していくのがおすすめです。',
    en: 'Start with Conversation, Message, and PromptInput to frame the conversation, then add Response (Markdown) and ToolInvocation on top.',
  });
  const isAnswered = toolState !== 'approval-requested';

  const send = (input: string, files?: FileList) => {
    const uid = (idRef.current += 1);
    const aid = (idRef.current += 1);
    const sent = Array.from(files ?? [], (file) => ({
      // デモなので revoke しない。実際のアプリでは AI SDK が data URL にする
      url: URL.createObjectURL(file),
      mediaType: file.type,
      filename: file.name,
    }));
    setMessages((prev) => [
      ...prev,
      { id: `u${uid.toString()}`, role: 'user', text: input, files: sent },
      {
        id: `a${aid.toString()}`,
        role: 'assistant',
        text: text({
          ja: 'なるほど。ドキュメントの該当箇所をまとめますね。',
          en: 'Got it — let me pull together the relevant docs.',
        }),
        files: [],
      },
    ]);
  };

  return (
    <div className={styles.root}>
      <Conversation.Root>
        <Conversation.Messages>
          <AssistantRow>
            <Message.Content>
              {text({
                ja: 'こんにちは。k8ordo UIのAIチャットについて、何でも聞いてください。',
                en: 'Hi! Ask me anything about the k8ordo UI AI chat components.',
              })}
            </Message.Content>
          </AssistantRow>

          <Message.Root from="user">
            <Message.Content>
              {text({
                ja: 'ReactでAIチャットを作るとき、何から始めればいい？',
                en: 'Where should I start when building an AI chat in React?',
              })}
            </Message.Content>
          </Message.Root>

          <AssistantRow answer={isAnswered ? seedAnswer : undefined}>
            <Reasoning>
              {text({
                ja: '土台は会話の領域と吹き出し、入力欄の3つ。Markdownやツールの表示はあとから足せる。',
                en: 'The conversation area, message bubbles, and the input are the foundation. Markdown and tool views can come later.',
              })}
            </Reasoning>
            <ToolInvocation
              approval={{
                id: 'search-docs',
                requestReason: text({
                  ja: 'k8ordo UIのドキュメントを検索します。',
                  en: 'Searches the k8ordo UI docs.',
                }),
              }}
              input={{ query: 'k8ordo UI ai getting started' }}
              name="search_docs"
              onApprovalResponse={({ approved }) => {
                setToolState(approved ? 'output-available' : 'output-denied');
              }}
              output={text({
                ja: 'Conversation、Message、PromptInputの3つから始めるのがおすすめです。',
                en: 'Starting with Conversation, Message, and PromptInput is recommended.',
              })}
              state={toolState}
            />
            {isAnswered && (
              <>
                <Message.Content>{seedAnswer}</Message.Content>
                {toolState === 'output-available' && (
                  <Source.List>
                    <Source.Item
                      href="https://ordo.k8o.me/ui/ai/chat"
                      title={text({
                        ja: 'AIチャット · k8ordo',
                        en: 'AI chat · k8ordo',
                      })}
                    />
                  </Source.List>
                )}
              </>
            )}
          </AssistantRow>

          {messages.map((entry) =>
            entry.role === 'user' ? (
              <Message.Root from="user" key={entry.id}>
                {entry.files.length > 0 && (
                  <Attachment.List>
                    {entry.files.map((file) => (
                      <Attachment.Item key={file.url} {...file} />
                    ))}
                  </Attachment.List>
                )}
                {entry.text !== '' && (
                  <Message.Content>{entry.text}</Message.Content>
                )}
              </Message.Root>
            ) : (
              <AssistantRow answer={entry.text} key={entry.id}>
                <Message.Content>{entry.text}</Message.Content>
              </AssistantRow>
            ),
          )}
        </Conversation.Messages>
        <Conversation.ScrollButton />
      </Conversation.Root>

      <Suggestion.List>
        {suggestions.map((s) => (
          <Suggestion.Item key={s} onAction={send} value={s}>
            {s}
          </Suggestion.Item>
        ))}
      </Suggestion.List>

      <PromptInput.Root accept="image/*,application/pdf" onSubmit={send}>
        <PromptInput.Attachments />
        <PromptInput.Attach />
        <PromptInput.Textarea
          placeholder={text({ ja: 'メッセージを入力…', en: 'Type a message…' })}
        />
        <PromptInput.Submit />
      </PromptInput.Root>
    </div>
  );
}
