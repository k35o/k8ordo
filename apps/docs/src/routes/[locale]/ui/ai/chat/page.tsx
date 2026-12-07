import { text } from '@k8ordo/i18n';
import { Heading, Separator } from '@k8ordo/ui';

import { Note } from '../../../../../components/callout';
import { CodeBlock } from '../../../../../components/code-block';
import { propsTitle } from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import {
  InstallCommand,
  peerVersionOf,
} from '../../../../../components/install';
import { LocaleAnchor } from '../../../../../components/locale-anchor';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { ChatDemo } from '../../../../../demos/ui/ai/chat-demo';

import page from '../../../../../styles/page.module.css';

const DEMO = `'use client';
import { Avatar } from '@k8ordo/ui';
import { BotMessageIcon } from '@k8ordo/ui/icons';
import {
  Conversation,
  Message,
  PromptInput,
  Suggestion,
} from '@k8ordo/ui/ai';

const avatar = (
  <Avatar color="primary" icon={<BotMessageIcon />} name="AI" size="sm" />
);

export function Chat({ messages, send }: Props) {
  return (
    <div className={styles.chat}>
      <Conversation.Root>
        <Conversation.Messages>
          {messages.map((m) => (
            <Message.Root
              avatar={m.role === 'assistant' ? avatar : undefined}
              from={m.role}
              key={m.id}
            >
              <Message.Content>{m.text}</Message.Content>
              {m.role === 'assistant' && (
                <Message.Actions>
                  <Message.Copy value={m.text} />
                  <Message.Feedback />
                </Message.Actions>
              )}
            </Message.Root>
          ))}
        </Conversation.Messages>
        <Conversation.ScrollButton />
      </Conversation.Root>

      <Suggestion.List>
        <Suggestion.Item onAction={send} value="Tell me about IME support" />
      </Suggestion.List>

      <PromptInput.Root accept="image/*,application/pdf" onSubmit={send}>
        <PromptInput.Attachments />
        <PromptInput.Attach />
        <PromptInput.Textarea placeholder="Type a message…" />
        <PromptInput.Submit />
      </PromptInput.Root>
    </div>
  );
}`;

const SKELETON = `'use client';
import { Avatar } from '@k8ordo/ui';
import { BotMessageIcon } from '@k8ordo/ui/icons';
import { Conversation, Message, PromptInput } from '@k8ordo/ui/ai';
import { useChat } from '@ai-sdk/react';
import type { UIMessage } from 'ai';

const textOf = (m: UIMessage) =>
  m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('');

export function Chat() {
  const { messages, sendMessage, status, stop } = useChat();

  return (
    <div className={styles.chat}>
      <Conversation.Root>
        <Conversation.Messages isStreaming={status === 'streaming'}>
          {messages.map((m) => (
            <Message.Root
              avatar={
                m.role === 'user' ? undefined : (
                  <Avatar
                    color="primary"
                    icon={<BotMessageIcon />}
                    name="AI"
                    size="sm"
                  />
                )
              }
              from={m.role === 'user' ? 'user' : 'assistant'}
              key={m.id}
            >
              <Message.Content>{textOf(m)}</Message.Content>
            </Message.Root>
          ))}
        </Conversation.Messages>
        <Conversation.ScrollButton />
      </Conversation.Root>

      <PromptInput.Root
        onStop={stop}
        onSubmit={(text) => sendMessage({ text })}
        status={status}
      >
        <PromptInput.Textarea placeholder="Type a message" />
        <PromptInput.Submit />
      </PromptInput.Root>
    </div>
  );
}`;

const INPUT = `<PromptInput.Root status={status} onSubmit={send} onStop={stop}>
  <PromptInput.Textarea placeholder="Type a message" />
  <PromptInput.Submit />
</PromptInput.Root>`;

const ATTACHMENTS = `<PromptInput.Root
  accept="image/*,application/pdf"
  maxFiles={4}
  onSubmit={(text, files) =>
    sendMessage(text === '' ? { files } : { text, files })
  }
  status={status}
>
  <PromptInput.Attachments />
  <PromptInput.Attach />
  <PromptInput.Textarea placeholder="Type a message" />
  <PromptInput.Submit />
</PromptInput.Root>`;

const SUGGESTION = `import { Suggestion } from '@k8ordo/ui/ai';

<Suggestion.List>
  {suggestions.map((s) => (
    <Suggestion.Item key={s} onAction={send} value={s} />
  ))}
</Suggestion.List>`;

const RESPONSE = `import { Response } from '@k8ordo/ui/ai/response';

<Message.Content>
  <Response isStreaming={isStreaming}>{markdown}</Response>
</Message.Content>`;

const TOOL = `import { Reasoning, ToolInvocation } from '@k8ordo/ui/ai';

<Reasoning isStreaming={isThinking}>{reasoningText}</Reasoning>

<ToolInvocation
  name="search_web"
  state="output-available"
  input={{ query: 'k8ordo UI' }}
  output="…"
/>`;

const APPROVAL = `import { useChat } from '@ai-sdk/react';
import { lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai';

const { addToolApprovalResponse } = useChat({
  sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
});

<ToolInvocation
  name={part.name}
  state={part.state}
  input={part.input}
  approval={part.approval}
  onApprovalResponse={addToolApprovalResponse}
/>`;

const PARTS = `import { Attachment, Source } from '@k8ordo/ui/ai';

<Message.Root from="user">
  <Attachment.List>
    <Attachment.Item filename="diagram.png" mediaType="image/png" url={url} />
  </Attachment.List>
  <Message.Content>{text}</Message.Content>
</Message.Root>

<Source.List>
  <Source.Item href="https://ordo.k8o.me/ui/ai/chat" title="AI chat" />
  <Source.Item title="Internal design doc" />
</Source.List>`;

const ACTIONS = `<Message.Root avatar={avatar} from="assistant">
  <Message.Content>{text}</Message.Content>
  <Message.Actions>
    <Message.Copy value={text} />
    <Message.Regenerate action={() => regenerate({ messageId: message.id })} />
    <Message.Feedback changeAction={(value) => saveFeedback(message.id, value)} />
  </Message.Actions>
</Message.Root>`;

const AI_SDK = `import { Attachment, Reasoning, Source, ToolInvocation } from '@k8ordo/ui/ai';
import { Response } from '@k8ordo/ui/ai/response';

import { mapMessageParts } from './ai-sdk/map-parts';

const parts = mapMessageParts(message);
const files = parts.filter((part) => part.kind === 'file');
const sources = parts.filter((part) => part.kind === 'source');

<Message.Root from="assistant">
  {files.length > 0 && (
    <Attachment.List>
      {files.map((file) => (
        <Attachment.Item
          filename={file.filename}
          key={file.url}
          mediaType={file.mediaType}
          url={file.url}
        />
      ))}
    </Attachment.List>
  )}
  {parts.map((part, i) => {
    if (part.kind === 'text') {
      return (
        <Message.Content key={i}>
          <Response>{part.text}</Response>
        </Message.Content>
      );
    }
    if (part.kind === 'reasoning') return <Reasoning key={i}>{part.text}</Reasoning>;
    if (part.kind === 'tool') {
      return (
        <ToolInvocation
          key={part.toolCallId}
          name={part.name}
          state={part.state}
          input={part.input}
          output={
            part.output === undefined
              ? undefined
              : JSON.stringify(part.output, null, 2)
          }
          errorText={part.errorText}
          approval={part.approval}
          onApprovalResponse={addToolApprovalResponse}
        />
      );
    }
    return null;
  })}
  {sources.length > 0 && (
    <Source.List>
      {sources.map((source) => (
        <Source.Item href={source.url} key={source.id} title={source.title} />
      ))}
    </Source.List>
  )}
</Message.Root>`;

const GENERATIVE_UI = `if (part.kind === 'tool' && part.name === 'show_ui') {
  return part.state === 'output-error' ? null : (
    <Screen input={part.input} key={part.toolCallId} />
  );
}
if (part.kind === 'data' && part.name === 'action') {
  const { text } = part.data as Action;
  return <Message.Content key={i}>{text}</Message.Content>;
}

const onPress = (action: Action) => {
  void sendMessage({
    parts: [{ type: 'data-action', data: action }],
  });
};`;

const CONVERT_DATA_PART = `const modelMessages = await convertToModelMessages(messages, {
  tools,
  convertDataPart: (part) =>
    part.type === 'data-action'
      ? { type: 'text', text: JSON.stringify(part.data) }
      : undefined,
});`;

export default function AiChat() {
  const aiChat = text({ ja: 'AIチャット', en: 'AI Chat' });

  return (
    <div className={page.page}>
      <PageTitle name={aiChat} />
      <div className={page.stack}>
        <Heading level="h1">
          <Rich>{aiChat}</Rich>
        </Heading>
        <p className={page.lead}>
          <Rich>
            {text({
              ja: 'AIのチャット画面を組み立てるコンポーネントです。通信とメッセージの状態はアプリが持ち、コンポーネントはメッセージの配列を表示します。AI SDKにも自前のバックエンドにもつなげます。',
              en: 'Components for building an AI chat screen. Your application holds the requests and the message state, and the components display the message array. They work with the AI SDK and with a backend of your own.',
            })}
          </Rich>
        </p>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'チャット画面のデモ', en: 'Chat demo' })}</Rich>
        </Heading>
        <ComponentPreview code={DEMO}>
          <ChatDemo />
        </ComponentPreview>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'これらのコンポーネントで組んだチャット画面です。ツールの実行を許可すると、回答と出典が表示されます。メッセージの送信、ファイルの添付、回答のコピーや評価もできます。',
              en: 'A chat screen made of these components. Allow the tool call and the answer appears with its sources. You can also send messages, attach files, and copy or rate an answer.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: '基本の構成', en: 'Basic structure' })}</Rich>
        </Heading>
        <CodeBlock
          code={SKELETON}
          lang="tsx"
          marks={{ 15: 'highlight', 18: 'highlight', 39: 'highlight' }}
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Conversation`は会話のスクロール領域です。新しいメッセージが来ると末尾までスクロールします。上にスクロールしているあいだは、`ScrollButton`で最新のメッセージに戻れます。',
              en: '`Conversation` is the scroll region of the log. It scrolls to the end as messages arrive. While you have scrolled up, `ScrollButton` takes you back to the latest one.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Message.Root`は1つのメッセージです。`from="user"`は右寄せの吹き出しに、`from="assistant"`は吹き出しの無い本文になります。`avatar`はメッセージの横に置かれ、子要素はその隣に縦に並びます。',
              en: '`Message.Root` is one message. `from="user"` renders as a right-aligned bubble and `from="assistant"` as plain text without a bubble. `avatar` sits beside the message, and the children stack in a column next to it.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`PromptInput`は入力欄です。3つとも`@k8ordo/ui/ai`からimportします。',
              en: '`PromptInput` is the input box. All three are imported from `@k8ordo/ui/ai`.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: '入力欄', en: 'Prompt input' })}</Rich>
        </Heading>
        <CodeBlock code={INPUT} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'Enterで送信し、Shift+Enterで改行します。IMEの変換を確定するEnterでは送信しません。本文は前後の空白を除いて`onSubmit`に渡されます。本文も添付も無いメッセージは送信しません。',
              en: 'Enter sends and Shift+Enter inserts a newline. The Enter that confirms an IME composition does not send. The body reaches `onSubmit` trimmed. A message with neither text nor attachments is not sent.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`status`の値はAI SDKの`status`と同じで、`ready`か`submitted`か`streaming`か`error`です。`submitted`と`streaming`のあいだは`Submit`が停止ボタンになり、押すと`onStop`が呼ばれます。',
              en: '`status` takes the AI SDK’s values: `ready`, `submitted`, `streaming` or `error`. While it is `submitted` or `streaming`, `Submit` turns into a stop button that calls `onStop`.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'ファイルの添付', en: 'Attaching files' })}</Rich>
        </Heading>
        <CodeBlock
          code={ATTACHMENTS}
          lang="tsx"
          marks={{ 2: 'highlight', 4: 'highlight', 5: 'highlight' }}
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`accept`を渡すと、`Attach`のファイル選択とドロップ、貼り付けでファイルを受け取ります。どの経路も、`<input accept>`と同じ規則で絞られます。`accept`が無いときはテキストだけを受け取り、`Attach`は何も表示しません。',
              en: 'Pass `accept` and files come in from the `Attach` picker, a drop and a paste. Every route is filtered by the same rule as `<input accept>`. Without `accept` the input takes text only, and `Attach` renders nothing.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '送る前のファイルは`PromptInput.Attachments`に並び、それぞれに削除ボタンが付きます。`Textarea`の上に1行を使うので、先頭に置きます。`maxFiles`を超えた分は受け取りません。',
              en: 'Files waiting to be sent are listed in `PromptInput.Attachments`, each with a remove button. It takes a row of its own above the `Textarea`, so put it first. Files beyond `maxFiles` are not accepted.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: "`onSubmit`の第2引数が`FileList`で、AI SDKの`sendMessage`にそのまま渡せます。添付だけを送るときは`{ files }`だけを渡します。`text: ''`を渡すと空のテキストパートになり、プロバイダによってはエラーになります。",
              en: "`onSubmit` receives them as a `FileList` in its second argument, which the AI SDK’s `sendMessage` takes as it is. To send files alone, pass `{ files }` only. Passing `text: ''` creates an empty text part, which some providers reject with an error.",
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: '質問の候補', en: 'Suggested prompts' })}</Rich>
        </Heading>
        <CodeBlock code={SUGGESTION} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Suggestion.Item`は候補のチップです。押すと`value`が`onAction`に渡ります。`children`を省くと、`value`がそのまま表示の文字になります。',
              en: '`Suggestion.Item` is a chip for one prompt. Pressing it passes `value` to `onAction`. Without `children`, `value` is also the visible text.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'Markdownの表示', en: 'Markdown' })}</Rich>
        </Heading>
        <CodeBlock code={RESPONSE} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Response`は、ストリーミング中のMarkdownを表示します。閉じていないコードブロックがあっても崩れません。`@k8ordo/ui/ai/response`からimportします。',
              en: '`Response` renders Markdown while it is still arriving, and an unclosed code block does not break it. It is imported from `@k8ordo/ui/ai/response`.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: `\`streamdown\`の${peerVersionOf('@k8ordo/ui', 'streamdown')}以上を入れます。`,
              en: `Install \`streamdown\` ${peerVersionOf('@k8ordo/ui', 'streamdown')} or later.`,
            })}
          </Rich>
        </p>
        <InstallCommand packages="streamdown" />
        <Note>
          <p>
            <Rich>
              {text({
                ja: '`Response`のスタイルは、`streamdown`が要素に付ける`data-streamdown`属性に合わせて書いてあります。Tailwind CSSは要りません。`streamdown/styles.css`が要るのは、`streamdown`の`animated`を使うときだけです。',
                en: '`Response` styles what `streamdown` renders through the `data-streamdown` attribute on each element, so no Tailwind CSS is needed. `streamdown/styles.css` is needed only when you turn on `streamdown`’s `animated`.',
              })}
            </Rich>
          </p>
        </Note>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({ ja: 'ツールと思考の表示', en: 'Tool calls and reasoning' })}
          </Rich>
        </Heading>
        <CodeBlock code={TOOL} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`ToolInvocation`はツールの呼び出しを折りたたみで表示します。アイコンは`state`に応じて変わります。実行中はスピナーで、終わると成功かエラーか拒否のアイコンになります。`state`の値はAI SDKのツールのパートと同じです。',
              en: '`ToolInvocation` shows a tool call in a collapsible panel. The icon follows `state`: a spinner while it runs, then success, error or denied. The values of `state` are the AI SDK’s tool part states.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`input`は文字列以外ならJSONで表示されます。`output`は文字列なら`pre`に、要素ならそのまま表示されます。`Reasoning`は思考の過程を折りたたみで表示します。`isStreaming`のあいだは、ラベルが「思考中…」になります。',
              en: '`input` is shown as JSON unless it is a string. A string `output` goes in a `pre`, and an element renders as it is. `Reasoning` shows the model’s reasoning in a collapsible panel. While `isStreaming`, its label says it is thinking.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'ツールの承認', en: 'Tool approval' })}</Rich>
        </Heading>
        <CodeBlock
          code={APPROVAL}
          lang="tsx"
          marks={{ 5: 'highlight', 12: 'highlight', 13: 'highlight' }}
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`state`が`approval-requested`のときは、`approval`と`onApprovalResponse`を渡します。折りたたみの外に、問いと「拒否」「許可」のボタンが出ます。問いは`approval.requestReason`で、無ければ既定の文言です。押すと`onApprovalResponse({ id, approved })`が呼ばれます。',
              en: 'When `state` is `approval-requested`, pass `approval` and `onApprovalResponse`. A question with Deny and Allow buttons appears outside the folded panel. The question is `approval.requestReason`, or the default wording without one. Pressing a button calls `onApprovalResponse({ id, approved })`.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'この形はAI SDKの`addToolApprovalResponse`の引数と同じなので、そのまま渡せます。答えを自動で送り返すには、`useChat`に`sendAutomaticallyWhen`を渡します。無ければ、答えたあとに何も起きません。',
              en: 'That is what the AI SDK’s `addToolApprovalResponse` takes, so pass it as it is. To send the answer back automatically, give `useChat` a `sendAutomaticallyWhen`; without it nothing happens after the user answers.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`approval.isAutomatic`のときは問いもボタンも出ません。`onApprovalResponse`が無ければ、問いだけが出ます。`output-denied`では`approval.reason`が理由として表示されます。',
              en: 'With `approval.isAutomatic` neither the question nor the buttons appear. Without `onApprovalResponse` only the question appears. In `output-denied`, `approval.reason` is shown as the reason.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({ ja: '添付ファイルと出典', en: 'Attachments and sources' })}
          </Rich>
        </Heading>
        <CodeBlock code={PARTS} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Attachment.Item`は、メッセージに添えられたファイルです。画像は`filename`を代替テキストにしたサムネイルに、それ以外は名前と種類のチップになります。画像の`url`は描画と同時に読み込まれるので、自分のサーバーが作ったURLかdata URLを渡します。',
              en: '`Attachment.Item` is a file attached to a message. An image shows as a thumbnail with `filename` as its alt text, and anything else as a chip with the name and media type. An image `url` is loaded as soon as it renders, so pass a URL your own server produced or a data URL.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Source.Item`は回答の出典です。`href`がhttp(s)のURLなら、新しいタブで開くリンクになります。表示する文字列は`title`で、無ければホスト名です。それ以外は文字だけで表示されます。',
              en: '`Source.Item` is a source the answer cites. With an http(s) `href` it is a link that opens in a new tab. Its text is `title`, or the host name without one. Anything else is plain text.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: 'メッセージの操作', en: 'Message actions' })}</Rich>
        </Heading>
        <CodeBlock code={ACTIONS} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Message.Actions`は、メッセージの下に置くアイコンボタンの列です。`Copy`と`Regenerate`と`Feedback`は、アイコンと文言を持っています。ほかの操作は、`Action`に`label`とアイコンを渡して足します。`label`はツールチップにも出ます。',
              en: '`Message.Actions` is the row of icon buttons under a message. `Copy`, `Regenerate` and `Feedback` bring their own icons and labels. Any other action is an `Action` with a `label` and an icon. The `label` is also the tooltip.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`action`がPromiseを返すと、終わるまでボタンは押せなくなります。`Feedback`は2つのトグルです。押したものをもう一度押すと解除され、`changeAction`に`null`が渡ります。',
              en: 'When `action` returns a promise, the button stays busy until it settles. `Feedback` is a pair of toggles. Pressing the pressed one again clears it, and `changeAction` receives `null`.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({ ja: 'AI SDKとの連携', en: 'AI SDK integration' })}
          </Rich>
        </Heading>
        <CodeBlock
          code={AI_SDK}
          lang="tsx"
          marks={{ 6: 'highlight', 7: 'highlight', 8: 'highlight' }}
        />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`@k8ordo/ui/ai`の型は、AI SDKの値と同じ形です。そのためAI SDKの値をそのまま部品に渡せ、`@k8ordo/ui`はAI SDKに依存しません。',
              en: 'The types of `@k8ordo/ui/ai` take the AI SDK’s own shapes. The SDK’s values pass to the components as they are, and `@k8ordo/ui` does not depend on the SDK.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`mapMessageParts`は、`UIMessage.parts`を表示しやすい1次元の配列に変えます。リポジトリの`examples/ui-integrations`にあるので、アプリに写して使います。',
              en: '`mapMessageParts` turns `UIMessage.parts` into a single array that is easy to render. It lives in `examples/ui-integrations` in the repository; copy it into your app.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'ツールのパートは`approval`も含むので、`ToolInvocation`にそのまま渡せます。ファイルと出典は`filter`で先に取り出し、それぞれ1つの一覧にまとめます。',
              en: 'A tool part carries its `approval`, so it can be handed to `ToolInvocation` as it is. Pull the files and sources out with `filter` first and show each as one list.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({
              ja: 'チャットの中の生成UI',
              en: 'Generative UI in a chat',
            })}
          </Rich>
        </Heading>
        <CodeBlock code={GENERATIVE_UI} lang="tsx" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'AI SDKでは、モデルが画面の中身を入力にしてツールを呼び、チャットがそのツールのパートを描きます。描くのは、使う形式のつなぎです。パートの`input`は呼び出しが流れてくる間にも増えるので、届いた分から描けます。`output-error`のパートは、サーバーが退けた呼び出しです。',
              en: 'With the AI SDK, the model calls a tool with the screen as its input, and the chat draws the tool part with the glue of the format you use. The part’s `input` grows while the call streams in, so the screen can appear as it arrives. A part in `output-error` is a call the server refused.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '画面で押した操作は、利用者の次の発言として送ります。`data`のパートにすると、チャットには短い文を出し、モデルには操作と画面の状態を渡せます。',
              en: 'What the user presses on the screen goes back as their next message. As a `data` part, it shows a short line in the chat, and the model reads the action and the state of the screen.',
            })}
          </Rich>
        </p>
        <CodeBlock code={CONVERT_DATA_PART} lang="ts" />
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'サーバーでは、`convertToModelMessages`の`convertDataPart`で、パートをモデルが読む文に変えます。',
              en: 'On the server, `convertDataPart` of `convertToModelMessages` turns the part into text for the model.',
            })}
          </Rich>
        </p>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'リポジトリの`examples/ui-integrations`に、この形のチャットがあります。ClaudeがA2UIで書いた画面を描き、押された画面をその場で書き換えて答えます。',
              en: '`examples/ui-integrations` in the repository keeps a chat built this way: Claude writes screens in A2UI and answers a press by changing the screen in place. ',
            })}
          </Rich>
          <Rich>
            {text({
              ja: 'つなぎの作り方は',
              en: 'For how to connect a format, see ',
            })}
          </Rich>
          <LocaleAnchor path="/:locale/ui/ai/generative-ui">
            Generative UI
          </LocaleAnchor>
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: 'コンポーネントの型から作ったpropsの一覧です。`label`や`sendLabel`を省くと、`@k8ordo/i18n`の現在のロケールの辞書の文言になります。`Reasoning`と`ToolInvocation`の開閉、`Message.Feedback`の値は、制御と非制御のどちらでも使えます。',
              en: 'The props, derived from the component types. Leave out `label` or `sendLabel` and the text comes from the current `@k8ordo/i18n` locale’s dictionary. The open state of `Reasoning` and `ToolInvocation` and the value of `Message.Feedback` work controlled or uncontrolled.',
            })}
          </Rich>
        </p>
        {(
          [
            'Conversation.Root',
            'Conversation.Messages',
            'Conversation.ScrollButton',
            'Message.Root',
            'Message.Content',
            'Message.Actions',
            'Message.Action',
            'Message.Copy',
            'Message.Regenerate',
            'Message.Feedback',
            'PromptInput.Root',
            'PromptInput.Attachments',
            'PromptInput.Attach',
            'PromptInput.Textarea',
            'PromptInput.Submit',
            'Suggestion.List',
            'Suggestion.Item',
            'Response',
            'Reasoning',
            'ToolInvocation',
            'Attachment.List',
            'Attachment.Item',
            'Source.List',
            'Source.Item',
          ] as const
        ).map((name) => (
          <div className={page.stack} key={name}>
            <Heading level="h3">{name}</Heading>
            <PropsTable inherits={inheritsOf(name)} items={propsOf(name)} />
          </div>
        ))}
      </section>
    </div>
  );
}
